import { describe, expect, it } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { horariosLivres, diaDe } from "../agenda";
import { atalhoPedido, contextoDaSessao } from "../atendente/atalhos";
import { responderTexto } from "../atendente/responder";
import { montarConfigSessao, type FonteSimulacao } from "../config";
import { FALAS_POR_RAIZ } from "../falas";
import { valorSugerido } from "../modulos/orcamento";
import { alvoDaCobranca, valorDoSinal } from "../modulos/pagamento";
import { limitesDaProposta, MAX_LANCES, vezDe } from "../modulos/proposta";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { NICHOS_MAPEADOS, PADRAO, padraoDoNicho } from "../nichos";
import type { ConfigSessao, EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, config, CONVERSA, evento, ITENS, TERCA } from "./apoio";

const PAGAMENTO = { percentual: 30, metodos: ["pix" as const], idioma: "pt-BR", moeda: "BRL", negocio: "Teste" };
const MOEDA = { idioma: "pt-BR", moeda: "BRL" };

function abrir(extra: Partial<ConfigSessao>): EstadoApresentacao {
  const base: ConfigSessao = { ...config({ itens: ITENS }), ...extra };
  const estado = iniciarEstado(base, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" });
  return estado.modulos.agendamento ? { ...estado, modulos: { ...estado.modulos, agendamento: { lista: [] } } } : estado;
}
function ok(estado: EstadoApresentacao, ...eventos: ReturnType<typeof evento>[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`${e.modulo}.${e.tipo} recusado: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const motivo = (estado: EstadoApresentacao, e: ReturnType<typeof evento>) => {
  const r = aplicarEvento(estado, e);
  return r.ok ? "ok" : r.motivo;
};
const de = (modulo: string) => (autor: PapelApresentacao, tipo: string, dados: Record<string, unknown>, id?: string) =>
  evento(autor, tipo, dados, { modulo, ...(id && { id }) });

describe("proposta", () => {
  const p = de("proposta");
  const ID = "proposta0001";
  const nova = () => abrir({ modulos: ["proposta", "agendamento"], proposta: MOEDA });
  const aberta = () => ok(nova(), p("cliente", "propor", { item: 0, valorCent: 4_000 }, ID));
  const mesa = (e: EstadoApresentacao) => e.modulos.proposta!.negociacoes[0];

  it("vai e volta até alguém aceitar, um lance de cada vez", () => {
    let e = aberta();
    expect(vezDe(mesa(e))).toBe("painel");
    e = ok(e, p("painel", "contrapor", { id: ID, lance: 1, valorCent: 4_300 }));
    expect(vezDe(mesa(e))).toBe("cliente");
    e = ok(e, p("cliente", "contrapor", { id: ID, lance: 2, valorCent: 4_200 }));
    e = ok(e, p("painel", "aceitar", { id: ID, lance: 3 }));
    expect(mesa(e)).toMatchObject({ status: "aceita", lances: [{ valorCent: 4_000 }, { valorCent: 4_300 }, { valorCent: 4_200 }] });
    expect(vezDe(mesa(e))).toBeUndefined();
  });

  it("ninguém responde a si mesmo, nem depois de fechada", () => {
    expect(motivo(aberta(), p("cliente", "aceitar", { id: ID, lance: 1 }))).toBe("mudou");
    const recusada = ok(aberta(), p("painel", "recusar", { id: ID, lance: 1 }));
    expect(motivo(recusada, p("painel", "aceitar", { id: ID, lance: 1 }))).toBe("mudou");
    // Recusada, dá para propor de novo pelo mesmo item.
    expect(motivo(recusada, p("cliente", "propor", { item: 0, valorCent: 4_100 }))).toBe("ok");
  });

  it("os dois agindo juntos: só vale o que a pessoa leu na tela", () => {
    const e = ok(aberta(), p("painel", "contrapor", { id: ID, lance: 1, valorCent: 4_400 }));
    // Outro painel aceitou no mesmo instante, ainda vendo o lance 1.
    expect(motivo(e, p("painel", "aceitar", { id: ID, lance: 1 }))).toBe("mudou");
    expect(motivo(e, p("cliente", "aceitar", { id: ID, lance: 1 }))).toBe("mudou");
    expect(motivo(e, p("cliente", "aceitar", { id: ID, lance: 2 }))).toBe("ok");
    expect(motivo(e, p("cliente", "propor", { item: 0, valorCent: 4_000 }))).toBe("mudou");
  });

  it("repetido conta uma vez; fora do limite, sem preço ou vendido não entra", () => {
    const e = p("cliente", "propor", { item: 0, valorCent: 4_000 }, ID);
    const r = aplicarEvento(ok(nova(), e), e);
    expect(r).toMatchObject({ ok: true, repetido: true });
    const { min, max } = limitesDaProposta(4_500);
    for (const valorCent of [min - 1, max + 1, 4_000.5, "4000"]) {
      expect(motivo(nova(), p("cliente", "propor", { item: 0, valorCent }))).toBe("invalido");
    }
    expect(motivo(nova(), p("cliente", "propor", { item: 4, valorCent: 4_000 }))).toBe("invalido");
    expect(motivo(nova(), p("painel", "propor", { item: 0, valorCent: 4_000 }))).toBe("proibido");
    const vendido = abrir({
      ...config({ itens: [{ ...ITENS[0], vendido: true }] }),
      modulos: ["proposta"],
      proposta: MOEDA,
    });
    expect(motivo(vendido, p("cliente", "propor", { item: 0, valorCent: 4_000 }))).toBe("invalido");
  });

  it("a conversa de valores tem fim", () => {
    let e = aberta();
    for (let i = 1; i < MAX_LANCES; i += 1) {
      e = ok(e, p(i % 2 ? "painel" : "cliente", "contrapor", { id: ID, lance: i, valorCent: 4_000 + i }));
    }
    expect(motivo(e, p("cliente", "contrapor", { id: ID, lance: MAX_LANCES, valorCent: 4_100 }))).toBe("limite");
    expect(motivo(e, p("cliente", "aceitar", { id: ID, lance: MAX_LANCES }))).toBe("ok");
  });
});

describe("triagem", () => {
  const t = de("triagem");
  const nova = () => abrir({ modulos: ["triagem", "agendamento"], triagem: { idioma: "pt-BR", cidade: "Maringá" } });
  const enviar = (dados: Record<string, unknown> = {}, id?: string) =>
    t("cliente", "enviar", { assunto: 1, cidade: "aqui", urgencia: "hoje", ...dados }, id);

  it("três respostas viram uma ficha, e o painel marca como lida uma vez", () => {
    const e = ok(nova(), enviar({}, "ficha0000001"));
    expect(e.modulos.triagem!.fichas).toEqual([
      { id: "ficha0000001", assunto: 1, cidade: "aqui", urgencia: "hoje", em: AGORA },
    ]);
    const lida = ok(e, t("painel", "ler", { id: "ficha0000001" }));
    expect(lida.modulos.triagem!.fichas[0].lida).toBe(true);
    expect(motivo(lida, t("painel", "ler", { id: "ficha0000001" }))).toBe("mudou");
  });

  it("recusa o que não é escolha, e nada escrito entra", () => {
    for (const dados of [{ assunto: 9 }, { cidade: "marte" }, { urgencia: undefined }, { relato: "meu caso é..." }]) {
      expect(motivo(nova(), enviar(dados))).toBe("invalido");
    }
    expect(motivo(nova(), t("painel", "enviar", {}))).toBe("proibido");
    expect(motivo(nova(), t("cliente", "ler", {}))).toBe("proibido");
  });

  it("repetida conta uma; dois celulares, duas fichas", () => {
    const e = enviar({}, "ficha0000001");
    const r = aplicarEvento(ok(nova(), e), e);
    expect(r.ok && r.estado.modulos.triagem!.fichas).toHaveLength(1);
    expect(ok(nova(), e, enviar({ assunto: undefined })).modulos.triagem!.fichas).toHaveLength(2);
  });
});

describe("orçamento", () => {
  const o = de("orcamento");
  const ID = "orcamento001";
  const NOVE = TERCA + 1_440 + 9 * 60;
  const nova = () =>
    abrir({
      modulos: ["orcamento", "agendamento", "pagamento"],
      orcamento: { ...MOEDA, medida: "carro" },
      pagamento: PAGAMENTO,
    });
  const pedido = () => ok(nova(), o("cliente", "pedir", { servicos: [0, 1], porte: 2, foto: "foto00000001" }, ID));
  const respondido = () => ok(pedido(), o("painel", "responder", { id: ID, valorCent: 12_000, inicio: NOVE }));
  const aceitar = (extra = {}, id?: string) => o("cliente", "aceitar", { id: ID, valorCent: 12_000, inicio: NOVE, ...extra }, id);

  it("aceito, vira horário confirmado com o valor combinado", () => {
    const e = ok(respondido(), aceitar({}, "aceite000001"));
    const [horario] = e.modulos.agendamento!.lista;
    expect(horario).toMatchObject({ id: "aceite000001", item: 0, tambem: [1], valorCent: 12_000, inicio: NOVE, status: "confirmado" });
    expect(e.modulos.orcamento!.orcamentos[0]).toMatchObject({ status: "aceito", agendamento: "aceite000001" });
    expect(alvoDaCobranca(e, "aceite000001")).toMatchObject({ nome: "Corte + Barba", valorCent: 12_000 });
    expect(valorDoSinal(e, horario)).toBe(3_600);
  });

  it("dois celulares: o horário oferecido foi tomado antes do aceite", () => {
    const tomado = ok(respondido(), evento("cliente", "agendar", { item: 0, inicio: NOVE }));
    expect(motivo(tomado, aceitar())).toBe("ocupado");
    // O painel oferece outro, e o que estava na tela antiga não vale mais.
    const outro = ok(tomado, o("painel", "responder", { id: ID, valorCent: 12_000, inicio: NOVE + 60 }));
    expect(motivo(outro, aceitar())).toBe("mudou");
    expect(motivo(outro, aceitar({ inicio: NOVE + 60 }))).toBe("ok");
  });

  it("repetido não agenda duas vezes, e fechado não se mexe mais", () => {
    const e = aceitar({}, "aceite000001");
    const depois = ok(respondido(), e);
    const r = aplicarEvento(depois, e);
    expect(r.ok && r.estado.modulos.agendamento!.lista).toHaveLength(1);
    expect(motivo(depois, o("painel", "recusar", { id: ID }))).toBe("mudou");
    expect(motivo(depois, aceitar())).toBe("mudou");
  });

  it("recusa pedido torto e resposta fora da agenda", () => {
    for (const dados of [
      { servicos: [], porte: 0 },
      { servicos: [0, 0], porte: 0 },
      { servicos: [0], porte: 3 },
      { servicos: [0], porte: 0, foto: "../x" },
      { servicos: [0], porte: 0, valorCent: 1 },
    ]) {
      expect(motivo(nova(), o("cliente", "pedir", dados))).toBe("invalido");
    }
    expect(motivo(pedido(), o("cliente", "responder", { id: ID, valorCent: 1, inicio: NOVE }))).toBe("proibido");
    expect(motivo(pedido(), o("painel", "responder", { id: ID, valorCent: 1, inicio: NOVE + 1 }))).toBe("invalido");
    expect(motivo(pedido(), aceitar())).toBe("mudou");
  });

  it("o painel parte de um valor redondo, que cresce com o porte", () => {
    const valores = ([0, 1, 2] as const).map((porte) => valorSugerido({ servicos: [0, 1], porte }, ITENS));
    expect(valores).toEqual([...valores].sort((a, b) => a - b));
    expect(valores.every((v) => v % 1_000 === 0)).toBe(true);
    expect(valorSugerido({ servicos: [4], porte: 0 }, ITENS)).toBeGreaterThan(0);
  });
});

function fonte(nicho: string, extra: Partial<FonteSimulacao> = {}): FonteSimulacao {
  return {
    nicho,
    data: { nome: "Casa", servicos: [{ nome: "Primeiro atendimento", preco: "R$ 150,00" }, { nome: "Outro", preco: "R$ 90,00" }], depoimentos: [], secoes: {}, imagens: {} },
    idioma: "pt-BR",
    moeda: "BRL",
    offsetMin: -180,
    generico: "Atendimento",
    cliente: "Cliente teste",
    palavras: CONVERSA.palavras,
    negocio: "Casa",
    ...extra,
  };
}

describe("o mapa por nicho", () => {
  it("toda skin registrada tem um módulo principal com o que mostrar", () => {
    const principais = Object.fromEntries(
      SKINS.map((s) => {
        const c = montarConfigSessao(
          fonte(s.nicho, { data: exemploDaSkin(s, s.themeDefault.id), semPreco: s.semPreco, restrito: !!s.regrasTexto?.length }),
        );
        expect(NICHOS_MAPEADOS).toContain(s.nicho);
        expect(c[c.modulos[0]]).toBeDefined();
        return [s.nicho, c.modulos[0]];
      }),
    );
    expect(principais).toEqual({
      barbearia: "conversa",
      tatuagem: "conversa",
      petshop: "conversa",
      estetica: "conversa",
      lancheria: "pedido",
      imobiliaria: "proposta",
      multimarcas: "proposta",
      advocacia: "triagem",
      "estetica automotiva": "orcamento",
    });
  });

  it.each([
    ["contabilidade", "triagem"],
    ["Psicologia", "triagem"],
    ["construção", "orcamento"],
    ["Eletricista", "orcamento"],
    ["academia", "conversa"],
    ["salão", "conversa"],
    ["personal", "conversa"],
    ["Estética Automotiva", "orcamento"],
  ])("%s ainda não tem skin, e já abre %s", (nicho, principal) => {
    const c = montarConfigSessao(fonte(nicho));
    expect(c.modulos[0]).toBe(principal);
    expect(c.modulos).toContain("agendamento");
  });

  it("nicho desconhecido cai no padrão", () => {
    for (const nicho of ["borracharia", "", "constructor", "__proto__"]) expect(padraoDoNicho(nicho)).toEqual(PADRAO);
  });

  it.each(["advocacia", "psicologia", "contabilidade"])(
    "%s: nenhum preço e nenhum pagamento, nem ligando tudo no editor",
    (nicho) => {
      const c = montarConfigSessao(
        fonte(nicho, { simulacao: { modulos: ["conversa", "agendamento", "pedido", "proposta", "triagem", "orcamento", "pagamento", "tempo"] } }),
      );
      expect(c.modulos).toEqual(["conversa", "agendamento", "triagem", "tempo", "site"]);
      expect(JSON.stringify(c)).not.toMatch(/R\$|valorCent|"preco"|percentual/);
      const estado = iniciarEstado(c, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" });
      for (const pergunta of ["quanto custa?", "aceita pix?", "quero um orçamento", "tem desconto?", "oi"]) {
        const { falas } = responderTexto(
          { ...contextoDaSessao(estado), agora: AGORA, naAgenda: () => ({ ok: false, motivo: "invalido" }) },
          pergunta,
        );
        expect(JSON.stringify(falas)).not.toMatch(/\d+,\d\d|R\$|"pagar"|garant|resultado certo/i);
      }
    },
  );

  it("nenhum texto da triagem fala de dinheiro ou promete, em língua nenhuma", () => {
    for (const { tri } of Object.values(FALAS_POR_RAIZ)) {
      expect(JSON.stringify(tri)).not.toMatch(/€|\$|pre[cç]o|price|prix|preis|prezzo|prijs|garant|guarant|ganh/i);
    }
  });
});

describe("pedir com todas as letras", () => {
  it.each([
    ["Olá! Quero um orçamento", "orcamento"],
    ["I'd like a quote", "orcamento"],
    ["dá para negociar?", "proposta"],
    ["quero agendar", undefined],
  ] as const)("%s", (texto, modulo) => {
    expect(atalhoPedido(texto, ["conversa", "agendamento", "proposta", "orcamento"])).toBe(modulo);
  });
  it("só entre os módulos ligados", () => {
    expect(atalhoPedido("quero um orçamento", ["conversa"])).toBeUndefined();
  });
});

it("a grade da agenda serve para oferecer horário no orçamento", () => {
  const c = config({ itens: ITENS }).agendamento!;
  expect(horariosLivres(c, [], diaDe(TERCA) + 1, AGORA).length).toBeGreaterThan(3);
});
