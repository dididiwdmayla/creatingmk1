import { describe, expect, it } from "vitest";

import { contextoDaSessao } from "../atendente/atalhos";
import { responderTexto } from "../atendente/responder";
import { itemDoToque, linhasDoCarrinho } from "../itens";
import { alvoDaCobranca } from "../modulos/pagamento";
import { etapasDo, MAX_LINHAS, proximaEtapa } from "../modulos/pedido";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import type { ConfigSessao, EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, config, CONVERSA, evento, ITENS } from "./apoio";

const CONFIG: ConfigSessao = {
  ...config({ itens: ITENS }),
  modulos: ["pedido", "conversa", "pagamento"],
  pedido: { idioma: "pt-BR", moeda: "BRL" },
  conversa: CONVERSA,
  pagamento: { percentual: 30, metodos: ["pix", "cartao"], idioma: "pt-BR", moeda: "BRL", negocio: "Teste" },
};
const nova = () => iniciarEstado(CONFIG, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" });

const ev = (autor: PapelApresentacao, tipo: string, dados: Record<string, unknown>, modulo = "pedido", id?: string) =>
  evento(autor, tipo, dados, { modulo, ...(id && { id }) });

function ok(estado: EstadoApresentacao, ...eventos: ReturnType<typeof ev>[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`recusado: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const motivo = (estado: EstadoApresentacao, e: ReturnType<typeof ev>) => {
  const r = aplicarEvento(estado, e);
  return r.ok ? "ok" : r.motivo;
};
const LINHAS = [{ item: 0, qtd: 2 }, { item: 1, qtd: 1 }];
const pedir = (modo = "entrega", id?: string) => ev("cliente", "pedir", { linhas: LINHAS, modo }, "pedido", id);

describe("pedido", () => {
  it("do carrinho à porta: soma com o preço da demo e cada toque anda uma etapa", () => {
    let estado = ok(nova(), pedir("entrega", "pedido000001"));
    expect(estado.modulos.pedido!.pedidos[0]).toMatchObject({ numero: 1, totalCent: 12_500, status: "recebido" });
    for (const para of ["preparo", "saiu", "entregue"]) {
      estado = ok(estado, ev("painel", "andar", { id: "pedido000001", para }));
      expect(estado.modulos.pedido!.pedidos[0].status).toBe(para);
    }
    expect(proximaEtapa(estado.modulos.pedido!.pedidos[0])).toBeUndefined();
    expect(etapasDo({ modo: "retirada" })).toContain("pronto");
  });

  it("o cliente não anda a cozinha, e o painel não faz pedido", () => {
    const estado = ok(nova(), pedir("retirada", "pedido000001"));
    expect(motivo(estado, ev("cliente", "andar", { id: "pedido000001", para: "preparo" }))).toBe("proibido");
    expect(motivo(estado, ev("cliente", "pausar", {}))).toBe("proibido");
    expect(motivo(estado, ev("painel", "pedir", { linhas: LINHAS, modo: "entrega" }))).toBe("proibido");
  });

  it("o mesmo evento duas vezes é um pedido só", () => {
    const e = pedir("entrega", "pedido000001");
    const r = aplicarEvento(ok(nova(), e), e);
    expect(r).toMatchObject({ ok: true, repetido: true });
    expect(r.ok && r.estado.modulos.pedido!.pedidos).toHaveLength(1);
  });

  it("dois celulares na cozinha não pulam etapa, e quem chegou depois fica sabendo", () => {
    const estado = ok(nova(), pedir("entrega", "pedido000001"), ev("painel", "andar", { id: "pedido000001", para: "preparo" }));
    expect(motivo(estado, ev("painel", "andar", { id: "pedido000001", para: "preparo" }))).toBe("mudou");
    expect(motivo(estado, ev("painel", "recusar", { id: "pedido000001" }))).toBe("mudou");
  });

  it("cozinha cheia: nada novo entra, o que já entrou continua, e volta com um toque", () => {
    const pausada = ok(nova(), pedir("entrega", "pedido000001"), ev("painel", "pausar", {}));
    expect(motivo(pausada, pedir())).toBe("pausado");
    expect(motivo(pausada, ev("painel", "andar", { id: "pedido000001", para: "preparo" }))).toBe("ok");
    expect(motivo(ok(pausada, ev("painel", "retomar", {})), pedir())).toBe("ok");
  });

  it.each([
    ["sem linha", { linhas: [], modo: "entrega" }],
    ["linhas demais", { linhas: Array(MAX_LINHAS + 1).fill({ item: 0, qtd: 1 }), modo: "entrega" }],
    ["item que não existe", { linhas: [{ item: 99, qtd: 1 }], modo: "entrega" }],
    ["item sem preço", { linhas: [{ item: 4, qtd: 1 }], modo: "entrega" }],
    ["preço ditado pelo aparelho", { linhas: [{ item: 0, qtd: 1, valorCent: 1 }], modo: "entrega" }],
    ["quantidade quebrada", { linhas: [{ item: 0, qtd: 1.5 }], modo: "entrega" }],
    ["modo desconhecido", { linhas: LINHAS, modo: "drone" }],
    ["endereço digitado", { linhas: LINHAS, modo: "entrega", endereco: "Rua X" }],
  ])("recusa: %s", (_nome, dados) => {
    expect(motivo(nova(), ev("cliente", "pedir", dados))).toBe("invalido");
  });

  it("paga inteiro, nunca sinal; recusado não se paga", () => {
    const estado = ok(nova(), pedir("entrega", "pedido000001"));
    const cobrar = (tipo: string) => ev("cliente", "cobrar", { agendamento: "pedido000001", tipo, metodo: "pix" }, "pagamento");
    expect(motivo(estado, cobrar("sinal"))).toBe("invalido");
    expect(ok(estado, cobrar("total")).modulos.pagamento!.cobrancas[0].valorCent).toBe(12_500);
    const recusado = ok(estado, ev("painel", "recusar", { id: "pedido000001" }));
    expect(motivo(recusado, cobrar("total"))).toBe("invalido");
    expect(alvoDaCobranca(recusado, "pedido000001")).toBeUndefined();
  });
});

describe("carrinho da própria skin", () => {
  const texto = [
    "Conferir itens e alteraçõesPedido — Casa Teste",
    "",
    "2× Corte — R$\u00a090,00",
    "",
    "1× Barba — R$\u00a042,00",
    "   + bacon",
    "   obs: sem sal",
    "",
    "1× Montado aqui — R$\u00a01.034,50",
    "   pão, carne",
    "",
    "Total: R$\u00a01.166,50NomeComo vai receber?",
  ].join("\n");

  it("lê o cardápio pelo índice e o que foi alterado com o valor de lá", () => {
    expect(linhasDoCarrinho(texto, ITENS)).toEqual([
      { item: 0, qtd: 2 },
      { nome: "Barba", valorCent: 4_200, qtd: 1, obs: "+ bacon, obs: sem sal" },
      { nome: "Montado aqui", valorCent: 103_450, qtd: 1, obs: "pão, carne" },
    ]);
  });

  it("o que saiu dali é um pedido válido", () => {
    const linhas = linhasDoCarrinho(texto, ITENS);
    const estado = ok(nova(), ev("cliente", "pedir", { linhas, modo: "retirada" }));
    expect(estado.modulos.pedido!.pedidos[0].totalCent).toBe(9_000 + 4_200 + 103_450);
  });

  it("formulário comum não vira pedido", () => {
    expect(linhasDoCarrinho("Nome Telefone Enviar 2 x", ITENS)).toEqual([]);
    expect(itemDoToque({ mensagem: "", entorno: "" }, ITENS)).toBeUndefined();
  });
});

describe("atendente de quem não marca horário", () => {
  const perguntar = (estado: EstadoApresentacao, texto: string) =>
    responderTexto(
      { ...contextoDaSessao(estado), agora: AGORA, naAgenda: () => ({ ok: false, motivo: "invalido" }) },
      texto,
    );

  it("oferece o pedido no lugar da agenda, com o preço certo", () => {
    const preco = perguntar(nova(), "quanto é o corte infantil?").falas[0];
    expect(preco.texto).toContain("40,00");
    expect(preco.opcoes?.map((o) => o.acao.t)).toEqual(["abrir"]);
    const quero = perguntar(nova(), "quero uma barba").falas[0];
    expect(quero.opcoes?.[0].acao).toEqual({ t: "abrir", modulo: "pedido", item: 1 });
    expect(perguntar(nova(), "oi").falas[0].opcoes?.[0].acao).toMatchObject({ t: "abrir" });
  });

  it("diz em que pé está o pedido, e que a cozinha parou", () => {
    const estado = ok(nova(), pedir());
    expect(perguntar(estado, "cadê meu horário?").falas[0].texto).toBe("Pedido 1: Recebido.");
    const cheia = ok(nova(), ev("painel", "pausar", {}));
    expect(perguntar(cheia, "quero uma barba").falas[0].texto).toMatch(/Pausamos/);
  });
});
