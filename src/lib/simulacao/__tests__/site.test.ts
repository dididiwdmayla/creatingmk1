import { describe, expect, it } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import type { DemoData } from "@/lib/demos/types";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { contextoDaSessao } from "../atendente/atalhos";
import { responderTexto } from "../atendente/responder";
import { montarConfigSessao } from "../config";
import { comSite, itensDoSite, MAX_AVISO, mudouAlgo } from "../modulos/site";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { assinaturaDaPagina, dadosComEdicoes, lerAssinatura } from "../site";
import { criarCanalLocal } from "../sincronia";
import type { ConfigSessao, EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, CONVERSA, evento, TERCA } from "./apoio";

/** "Meu site": o que muda, onde muda, e que desfazer devolve tudo. */

const NOVE = TERCA + 1_440 + 9 * 60;

function configDa(skinId: string): { config: ConfigSessao; data: DemoData } {
  const skin = SKINS.find((s) => s.id === skinId)!;
  const data = exemploDaSkin(skin, skin.themeDefault.id);
  const config = montarConfigSessao({
    nicho: skin.nicho,
    data,
    idioma: "pt-BR",
    moeda: "BRL",
    offsetMin: -180,
    generico: "Atendimento",
    cliente: "Cliente teste",
    palavras: CONVERSA.palavras,
    negocio: "Casa",
    semPreco: skin.semPreco,
    restrito: !!skin.regrasTexto?.length,
  });
  return { config, data };
}
const abrir = (config: ConfigSessao): EstadoApresentacao => {
  const e = iniciarEstado(config, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" });
  return { ...e, modulos: { ...e.modulos, ...(e.modulos.agendamento && { agendamento: { lista: [] } }) } };
};
const s = (tipo: string, dados: Record<string, unknown> = {}, autor: PapelApresentacao = "painel") =>
  evento(autor, tipo, dados, { modulo: "site" });
function ok(estado: EstadoApresentacao, ...eventos: ReturnType<typeof evento>[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`${e.tipo}: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const motivo = (estado: EstadoApresentacao, e: ReturnType<typeof evento>) => {
  const r = aplicarEvento(estado, e);
  return r.ok ? "ok" : r.motivo;
};

const BARBEARIA = "barbearia-editorial";
const CARROS = "multimarcas-vortice";

describe("as regras", () => {
  const { config } = configDa(BARBEARIA);

  it("muda preço e nome para a sessão inteira, e guarda só o que mudou", () => {
    const e = ok(abrir(config), s("editar", { item: 0, nome: "Corte premium", valorCent: 12_000 }), s("editar", { item: 0, valorCent: 13_000 }));
    expect(e.modulos.site).toEqual({ itens: { 0: { nome: "Corte premium", valorCent: 13_000 } } });
    // O original congelado na abertura nunca muda.
    expect(e.config).toEqual(config);
    expect(comSite(e).config.agendamento!.itens[0]).toEqual({ nome: "Corte premium", preco: "R$\u00a0130,00", valorCent: 13_000 });
    expect(comSite(comSite(e))).toEqual(comSite(e));
  });

  it("a cobrança, a agenda e o atendente usam o valor novo", () => {
    const e = ok(
      abrir(config),
      s("editar", { item: 0, nome: "Corte premium", valorCent: 20_000 }),
      evento("cliente", "agendar", { item: 0, inicio: NOVE }, { id: "agendado0001" }),
      evento("cliente", "cobrar", { agendamento: "agendado0001", tipo: "total", metodo: "pix" }, { modulo: "pagamento" }),
    );
    expect(e.modulos.pagamento!.cobrancas[0].valorCent).toBe(20_000);
    const { falas } = responderTexto(
      { ...contextoDaSessao(comSite(e)), agora: AGORA, naAgenda: () => ({ ok: false, motivo: "invalido" }) },
      "quanto custa o corte premium?",
    );
    expect(falas[0].texto).toContain("R$\u00a0200,00");
  });

  it("desfazer tudo volta exatamente ao original", () => {
    const e = ok(abrir(config), s("editar", { item: 1, nome: "Outro" }), s("aviso", { texto: "Hoje fechamos às 16h" }), s("aberto", { valor: false }));
    expect(mudouAlgo(e.modulos.site!)).toBe(true);
    const volta = ok(e, s("desfazer"));
    expect(mudouAlgo(volta.modulos.site!)).toBe(false);
    expect(comSite(volta).config).toEqual(config);
  });

  it("voltar à mão ao valor original também deixa de ser mudança", () => {
    const { nome, valorCent } = config.site!.itens[0];
    const e = ok(abrir(config), s("editar", { item: 0, nome: "X", valorCent: 999 }), s("editar", { item: 0, nome, valorCent }));
    expect(e.modulos.site!.itens).toEqual({});
  });

  it("recusa o que não cabe, e só o painel mexe", () => {
    const e = abrir(config);
    expect(motivo(e, s("editar", { item: 0, nome: "X" }, "cliente"))).toBe("proibido");
    for (const dados of [{ item: 99, nome: "X" }, { item: 0, nome: "  " }, { item: 0, valorCent: 0 }, { item: 0, valorCent: 1.5 }, { item: 0, preco: "R$ 1" }]) {
      expect(motivo(e, s("editar", dados))).toBe("invalido");
    }
    // Barbearia não é catálogo.
    expect(motivo(e, s("vender", { item: 0, vendido: true }))).toBe("invalido");
    expect(motivo(e, s("aberto", { valor: "sim" }))).toBe("invalido");
    expect(ok(e, s("aviso", { texto: `<b>${"a".repeat(300)}` })).modulos.site!.aviso).toHaveLength(MAX_AVISO);
  });

  it("repetido conta uma vez; dois painéis mexendo juntos, valem os dois", () => {
    const um = s("editar", { item: 0, nome: "Um" });
    const r = aplicarEvento(ok(abrir(config), um), um);
    expect(r).toMatchObject({ ok: true, repetido: true });
    const e = ok(abrir(config), um, s("editar", { item: 0, valorCent: 8_800 }), s("editar", { item: 1, nome: "Dois" }));
    expect(e.modulos.site!.itens).toEqual({ 0: { nome: "Um", valorCent: 8_800 }, 1: { nome: "Dois" } });
  });

  it("sem preço na demo, não se inventa um", () => {
    const { config: advocacia } = configDa("advocacia-acervo");
    expect(motivo(abrir(advocacia), s("editar", { item: 0, valorCent: 10_000 }))).toBe("invalido");
    expect(motivo(abrir(advocacia), s("editar", { item: 0, nome: "Direito Digital" }))).toBe("ok");
  });
});

describe("vendido e fechado", () => {
  it("carro vendido não recebe proposta nem test-drive, até voltar a ser anunciado", () => {
    const { config } = configDa(CARROS);
    const e = ok(abrir(config), s("vender", { item: 0, vendido: true }));
    const propor = () => evento("cliente", "propor", { item: 0, valorCent: config.agendamento!.itens[0].valorCent }, { modulo: "proposta" });
    expect(motivo(e, propor())).toBe("invalido");
    expect(motivo(e, evento("cliente", "agendar", { item: 0, inicio: NOVE }))).toBe("mudou");
    expect(motivo(ok(e, s("vender", { item: 0, vendido: false })), propor())).toBe("ok");
  });

  it("cozinha fechada não recebe pedido, e reabrir resolve", () => {
    const { config } = configDa("lancheria-2");
    const pedir = () => evento("cliente", "pedir", { linhas: [{ item: 0, qtd: 1 }], modo: "retirada" }, { modulo: "pedido" });
    const fechada = ok(abrir(config), s("aberto", { valor: false }));
    expect(motivo(fechada, pedir())).toBe("fechado");
    expect(motivo(ok(fechada, s("aberto", { valor: true })), pedir())).toBe("ok");
    expect(motivo(ok(fechada, s("aberto", {})), pedir())).toBe("ok");
  });
});

describe("na página", () => {
  it.each(SKINS.map((k) => [k.id] as const))("%s: cada item editável muda no lugar certo, e a demo fica intacta", (id) => {
    const { config, data } = configDa(id);
    const antes = structuredClone(data);
    const site = config.site!;
    expect(site.itens.every((i) => i.origem)).toBe(true);
    site.itens.forEach((item, i) => {
      const estado = { itens: { [i]: { nome: "Nome Novo", ...(item.valorCent && { valorCent: 12_345 }) } } };
      const nova = dadosComEdicoes(data, site, estado);
      // Ler de novo a página editada dá o que a sessão mostra.
      const relida = montarConfigSessao({
        nicho: SKINS.find((k) => k.id === id)!.nicho,
        data: nova,
        idioma: "pt-BR",
        moeda: "BRL",
        offsetMin: -180,
        generico: "Atendimento",
        cliente: "Cliente teste",
        palavras: CONVERSA.palavras,
        negocio: "Casa",
        semPreco: SKINS.find((k) => k.id === id)!.semPreco,
      });
      expect(relida.agendamento!.itens).toEqual(itensDoSite(site, estado));
    });
    expect(data).toEqual(antes);
  });

  it("sem mudança, os mesmos dados, sem cópia", () => {
    const { config, data } = configDa(BARBEARIA);
    expect(dadosComEdicoes(data, config.site!, { itens: {} })).toBe(data);
  });

  it("a assinatura vai e volta, e lixo no cookie é ignorado", () => {
    const { config } = configDa(BARBEARIA);
    const itens = { 0: { nome: "Corte “novo”; 100%", valorCent: 5_000 }, 2: { valorCent: 700 } };
    const texto = assinaturaDaPagina({ itens });
    expect(lerAssinatura(texto, config.site)).toEqual({ itens });
    expect(assinaturaDaPagina({ itens: { 1: { vendido: true } } })).toBe("");
    for (const lixo of [undefined, "", "{", "[]", "3", '[[99,"x",1]]', '[["__proto__","x",1]]', '[[0,{"a":1},-5]]', "[null]"]) {
      expect(lerAssinatura(lixo, config.site)).toEqual({ itens: {} });
    }
    expect(lerAssinatura('[[0,"<img src=x>",0]]', config.site).itens[0].nome).not.toContain("<");
  });
});

it("um celular só: o painel muda, o lado do site vê, e recarregar mantém", async () => {
  const { config } = configDa(BARBEARIA);
  const guardado = new Map<string, string>();
  const guarda = {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => void guardado.set(k, v),
    removeItem: (k: string) => void guardado.delete(k),
  };
  const canal = () => criarCanalLocal({ inicial: abrir(config), chave: "x", ambiente: { agora: () => AGORA, guarda } });
  const { painel, cliente } = canal();
  await painel.enviar("site", "editar", { item: 0, nome: "Corte premium" });
  expect(cliente.ler().estado.config.agendamento!.itens[0].nome).toBe("Corte premium");
  expect(canal().cliente.ler().estado.config.agendamento!.itens[0].nome).toBe("Corte premium");
  await painel.enviar("site", "desfazer", {});
  expect(cliente.ler().estado.config.agendamento).toEqual(config.agendamento);
});
