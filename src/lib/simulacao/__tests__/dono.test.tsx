import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getTheme, SKINS } from "@/lib/demos/registry";
import type { DemoData, SkinDefinition } from "@/lib/demos/types";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { horariosLivres, diaDe, minutoLocal } from "../agenda";
import { montarConfigSessao } from "../config";
import { FALAS_POR_RAIZ, falasDe } from "../falas";
import { itensNaOrdem } from "../itens";
import { fraseDoDono, mudancasDoDono } from "../mudancas";
import { comSite, itensDoSite, MAX_NOVOS, mudouAlgo } from "../modulos/site";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { ramoDoNicho, RAMOS_LISTADOS } from "../ramos";
import { assinaturaDaPagina, dadosComEdicoes, lerAssinatura } from "../site";
import { TRABALHOS } from "../trabalhos";
import type { ConfigSessao, EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, CONVERSA, evento } from "./apoio";

/** A área do dono: o que ele cria, marca, avisa e desfaz, ramo a ramo. */

function configDa(skin: SkinDefinition, variante = skin.themeDefault.id, profissionais?: string[]): { config: ConfigSessao; data: DemoData } {
  const data = exemploDaSkin(skin, variante);
  const config = montarConfigSessao({
    nicho: skin.nicho,
    skinId: skin.id,
    variante,
    data,
    ...(profissionais && { simulacao: { profissionais } }),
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
const skinDe = (id: string) => SKINS.find((x) => x.id === id)!;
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
const ARQUIVO = (n: number) => `arquivo${String(n).padStart(13, "0")}`;
/** O que o formulário desta skin mandaria. */
function novoDe({ site }: ConfigSessao, n = 1, nome = "Trabalho Novinho") {
  const { novo } = site!;
  return s("novo", { nome, ...(novo!.preco && { valorCent: 6_500 }), ...(novo!.foto && { arquivo: ARQUIVO(n) }) });
}

async function montar(skin: SkinDefinition, themeId: string, data: DemoData): Promise<Document> {
  const Componente = await skin.componente();
  return new JSDOM(renderToStaticMarkup(<Componente data={data} theme={getTheme(skin, themeId)} />)).window.document;
}
const srcDe = (doc: Document, slot: string) => doc.querySelector(`img[data-demo-slot="imagens.${slot}"]`)?.getAttribute("src") ?? undefined;

describe.each(SKINS.map((x) => [x.id, x] as const))("item novo em %s", (id, skin) => {
  it("aparece no começo, e os outros andam uma casa com foto e texto juntos", async () => {
    for (const { id: variante } of skin.themePresets) {
      const { config, data } = configDa(skin, variante);
      const { site } = config;
      const e = ok(abrir(config), novoDe(config));
      const antes = await montar(skin, variante, data);
      const nova = dadosComEdicoes(data, site!, e.modulos.site!);
      const depois = await montar(skin, variante, nova);
      expect(antes.body.textContent, variante).not.toContain("Trabalho Novinho");
      // O cartão da lancheria-2 nasce no navegador; aqui bastam os dados.
      if (id === "lancheria-2") expect(nova.lancheria!.extras[0].nome).toBe("Trabalho Novinho");
      else expect(depois.body.textContent, variante).toContain("Trabalho Novinho");

      for (const { em, fotos } of site!.novo!.listas) {
        if (!fotos) continue;
        const visiveis = (doc: Document) => fotos.filter((slot) => srcDe(doc, slot)).length;
        expect(visiveis(depois), `${variante}: nenhuma foto some`).toBeGreaterThanOrEqual(visiveis(antes));
        fotos.slice(1).forEach((slot, i) => {
          expect(nova.imagens[slot], slot).toBe(data.imagens[fotos[i]]);
        });
        const nomes = (d: DemoData) =>
          em === "servicos" ? d.servicos.map((x) => x.nome) : (d.secoes[em.slice(7)]?.itens ?? []).map((x) => x.titulo);
        const [era, ficou] = [nomes(data), nomes(nova)];
        ficou.slice(1).forEach((nome, i) => expect(nome).toBe(era[i] ?? ""));
        expect(ficou.length, "a lista com foto não cresce").toBeLessThanOrEqual(Math.max(era.length, fotos.length));
      }
    }
  });

  it("vale na agenda como o ramo manda, some ao remover, e desfazer devolve tudo", () => {
    const { config, data } = configDa(skin);
    const inicio = abrir(config);
    const e = ok(inicio, novoDe(config));
    const ramo = ramoDoNicho(skin.nicho);
    const itens = comSite(e).config.agendamento?.itens;
    if (itens) {
      const primeiro = itensNaOrdem(itens)[0].item.nome;
      const entra = ramo.escolhe === "sempre" || (ramo.escolhe === "comPreco" && !!config.site!.novo!.preco);
      expect(primeiro === "Trabalho Novinho").toBe(entra);
    }
    const total = config.site!.itens.length;
    for (const volta of [ok(e, s("remover", { item: total })), ok(e, s("desfazer"))]) {
      expect(mudouAlgo(volta.modulos.site!)).toBe(false);
      expect(volta.modulos.site!.fotos).toBeUndefined();
      expect(dadosComEdicoes(data, config.site!, volta.modulos.site!)).toEqual(data);
      const naLista = comSite(volta).config.agendamento?.itens;
      if (naLista) expect(itensNaOrdem(naLista).map(({ item }) => item.nome)).not.toContain("Trabalho Novinho");
    }
    expect(motivo(inicio, { ...novoDe(config), autor: "cliente" })).not.toBe("ok");
  });

  it("dois seguidos: o mais recente na frente, e a assinatura vai e volta", () => {
    const { config, data } = configDa(skin);
    const e = ok(abrir(config), novoDe(config, 1, "Primeiro"), novoDe(config, 2, "Segundo"));
    const { em } = config.site!.novo!.listas[0];
    const nomes = (d: DemoData) =>
      em === "servicos"
        ? d.servicos.map((x) => x.nome)
        : em === "extras"
          ? d.lancheria!.extras.map((x) => x.nome)
          : d.secoes[em.slice(7)]!.itens!.map((x) => x.titulo);
    const lida = lerAssinatura(assinaturaDaPagina(e.modulos.site), config.site!);
    expect(nomes(dadosComEdicoes(data, config.site!, e.modulos.site!)).slice(0, 2)).toEqual(["Segundo", "Primeiro"]);
    expect(dadosComEdicoes(data, config.site!, lida)).toEqual(dadosComEdicoes(data, config.site!, e.modulos.site!));
  });
});

describe("limites do item novo", () => {
  const { config } = configDa(skinDe("lancheria-chapa-burger"));

  it("oito no ar; tirar um abre lugar", () => {
    let e = abrir(config);
    for (let i = 0; i < MAX_NOVOS; i += 1) e = ok(e, novoDe(config, i));
    expect(motivo(e, novoDe(config, 9))).toBe("limite");
    expect(motivo(ok(e, s("remover", { item: config.site!.itens.length })), novoDe(config, 9))).toBe("ok");
  });

  it("sem foto onde ela é o cartão, sem preço onde ele é obrigatório, ou com campo a mais: recusado", () => {
    const e = abrir(config);
    for (const dados of [
      { nome: "X", valorCent: 500 },
      { nome: "X", arquivo: ARQUIVO(1) },
      { nome: " ", valorCent: 500, arquivo: ARQUIVO(1) },
      { nome: "X", valorCent: 500, arquivo: "../../x" },
      { nome: "X", valorCent: 500, arquivo: ARQUIVO(1), texto: "não é comunicado" },
      { nome: "X", valorCent: 500, arquivo: ARQUIVO(1), url: "https://x" },
    ]) {
      expect(motivo(e, s("novo", dados)), JSON.stringify(dados)).toBe("invalido");
    }
  });
});

describe("o que cada ramo faz", () => {
  it("acabou hoje: continua na lista com a marca, e o pedido é recusado até voltar", () => {
    const { config } = configDa(skinDe("lancheria-chapa-burger"));
    const pedir = () =>
      evento("cliente", "pedir", { itens: [{ item: 0, qtd: 1 }], entrega: "retirada", metodo: "dinheiro" }, { modulo: "pedido" });
    const livre = motivo(abrir(config), pedir());
    const e = ok(abrir(config), s("vender", { item: 0, vendido: true, marca: "acabou" }));
    expect(comSite(e).config.agendamento!.itens[0]).toMatchObject({ vendido: true, marca: "acabou" });
    expect(motivo(e, pedir())).not.toBe("ok");
    expect(motivo(ok(e, s("vender", { item: 0, vendido: false, marca: "acabou" })), pedir())).toBe(livre);
    // Marca de outro ramo não entra.
    expect(motivo(abrir(config), s("vender", { item: 0, vendido: true, marca: "alugado" }))).toBe("invalido");
  });

  it("promoção: guarda o preço de antes, nunca aceita um maior, e voltar limpa", () => {
    const { config } = configDa(skinDe("lancheria-chapa-burger"));
    const { valorCent } = config.site!.itens[0];
    const e = ok(abrir(config), s("editar", { item: 0, valorCent: 900, promo: true }));
    expect(itensDoSite(config.site!, e.modulos.site!)[0]).toMatchObject({ preco: "R$\u00a09,00", precoAntes: expect.stringContaining("R$") });
    expect(motivo(abrir(config), s("editar", { item: 0, valorCent: valorCent! + 1, promo: true }))).toBe("invalido");
    // Segunda promoção em cima da primeira: o riscado continua sendo o original.
    expect(ok(e, s("editar", { item: 0, valorCent: 800, promo: true })).modulos.site!.itens[0].antesCent).toBe(valorCent);
    expect(mudouAlgo(ok(e, s("editar", { item: 0, valorCent })).modulos.site!)).toBe(false);
  });

  it("folga: só com equipe cadastrada, e a agenda dele esvazia só hoje", () => {
    const barbearia = skinDe("barbearia-editorial");
    expect(configDa(barbearia).config.site!.ramo!.funcoes).not.toContain("folga");
    const { config } = configDa(barbearia, undefined, ["Marina", "Rafael"]);
    expect(config.site!.ramo!.funcoes).toContain("folga");
    const e = ok(abrir(config), s("folga", { quem: 1, valor: true }));
    const agenda = comSite(e).config.agendamento!;
    const hoje = diaDe(minutoLocal(AGORA, agenda.offsetMin));
    const vagas = (dia: number, profissional: number) => horariosLivres(agenda, [], dia, AGORA, { pedido: profissional }).length;
    expect(vagas(hoje, 1)).toBe(0);
    expect(vagas(hoje, 0)).toBeGreaterThan(0);
    expect(vagas(hoje + 1, 1)).toBeGreaterThan(0);
    expect(motivo(e, s("folga", { quem: 2, valor: true }))).toBe("invalido");
  });

  it("agenda do mês fechada: só se marca a partir do dia 1º", () => {
    const { config } = configDa(skinDe("tatuagem-editorial"));
    const e = ok(abrir(config), s("agendaDoMes", { aberta: false }));
    expect(e.modulos.site!.agendaDesde).toBe(Date.UTC(2026, 1, 1) / 60_000);
    expect(mudouAlgo(ok(e, s("agendaDoMes", { aberta: true })).modulos.site!)).toBe(false);
  });

  it("função de outro ramo é recusada", () => {
    const { config } = configDa(skinDe("tatuagem-editorial"));
    expect(motivo(abrir(config), s("espera", { min: 40 }))).toBe("invalido");
    expect(motivo(abrir(config), s("horario", { de: 600, ate: 900 }))).toBe("invalido");
    expect(motivo(abrir(configDa(skinDe("lancheria-chapa-burger")).config), s("espera", { min: 41 }))).toBe("invalido");
  });
});

describe("ramo por assunto", () => {
  const PRECO = /pre[cç]o|price|prix|preis|prezz|prijs|precio|promo|descont|desconto|discount|r[ée]duc|remise|rabatt|sconto|korting|oferta|offer|angebot/i;

  it.each(["advocacia", "contabilidade", "psicologia"])("%s não tem preço, oferta nem marca", (nicho) => {
    const ramo = ramoDoNicho(nicho);
    expect(ramo.preco).toBeUndefined();
    expect(ramo.oferta).toBeUndefined();
    expect(ramo.marcas).toEqual([]);
    for (const [raiz, { gestor: g }] of Object.entries(FALAS_POR_RAIZ)) {
      const ditos = [g.novos[ramo.novo], ...ramo.avisos.map((a) => g.avisos[a]), g.prazo, g.prazoTexto, g.horarioFaixa, g.tituloDoComunicado, g.textoDoComunicado];
      for (const dito of ditos) expect(dito, `${raiz}: ${dito}`).not.toMatch(PRECO);
    }
  });

  it("o comunicado entra com texto, sem preço, e não vira serviço", () => {
    const { config, data } = configDa(skinDe("advocacia-acervo"));
    const e = ok(abrir(config), s("novo", { nome: "Prazo do inventário", texto: "Venceu a prorrogação." }));
    expect(dadosComEdicoes(data, config.site!, e.modulos.site!).secoes.artigos!.itens![0]).toEqual({ titulo: "Prazo do inventário", texto: "Venceu a prorrogação." });
    expect(motivo(abrir(config), s("novo", { nome: "X", valorCent: 500 }))).toBe("invalido");
    expect(motivo(abrir(config), s("editar", { item: 0, valorCent: 500, promo: true }))).toBe("invalido");
    const itens = comSite(e).config.agendamento?.itens ?? [];
    expect(itensNaOrdem(itens).map(({ item }) => item.nome)).not.toContain("Prazo do inventário");
  });

  it("horário de hoje: a agenda obedece, e amanhã volta ao normal", () => {
    const { config } = configDa(skinDe("advocacia-acervo"));
    const e = ok(abrir(config), s("horario", { de: 14 * 60, ate: 16 * 60 }));
    const agenda = comSite(e).config.agendamento!;
    const hoje = diaDe(minutoLocal(AGORA, agenda.offsetMin));
    const horas = (dia: number) => horariosLivres(agenda, [], dia, AGORA, {}).map((m) => m % 1_440);
    expect(horas(hoje).every((m) => m >= 14 * 60 && m < 16 * 60)).toBe(true);
    expect(horas(hoje + 1).some((m) => m < 14 * 60)).toBe(true);
  });
});

it("três avisos por ramo, diferentes, e que cabem no campo, nas sete línguas", () => {
  expect(Object.keys(FALAS_POR_RAIZ)).toHaveLength(7);
  for (const nicho of RAMOS_LISTADOS) {
    for (const { gestor } of Object.values(FALAS_POR_RAIZ)) {
      const textos = ramoDoNicho(nicho).avisos.map((a) => gestor.avisos[a]);
      expect(new Set(textos).size).toBe(3);
      for (const texto of textos) expect(texto.length).toBeLessThanOrEqual(80);
    }
  }
});

describe("o que você mudou", () => {
  const { config } = configDa(skinDe("lancheria-chapa-burger"));
  const mexido = () =>
    ok(
      abrir(config),
      novoDe(config, 1),
      s("foto", { slot: "hero", arquivo: ARQUIVO(2) }),
      s("editar", { item: 0, nome: "Outro nome", valorCent: 900, promo: true }),
      s("vender", { item: 1, vendido: true, marca: "acabou" }),
      s("aviso", { texto: "Tem novidade" }),
      s("aberto", { valor: false }),
      s("espera", { min: 40 }),
    );

  it("cada linha volta sozinha, e voltando todas não sobra nada", () => {
    let e = mexido();
    const inicio = mudancasDoDono(e);
    expect(inicio).toHaveLength(8);
    expect(new Set(inicio.map((m) => m.chave)).size).toBe(8);
    for (const { texto } of inicio) expect(texto).not.toMatch(/[{}]|undefined/);
    for (let faltam = inicio.length; faltam > 0; faltam -= 1) {
      const [{ chave, voltar }] = mudancasDoDono(e);
      e = ok(e, s(voltar.tipo, voltar.dados));
      expect(mudancasDoDono(e).map((m) => m.chave)).not.toContain(chave);
      expect(mudancasDoDono(e)).toHaveLength(faltam - 1);
    }
    expect(mudouAlgo(e.modulos.site!)).toBe(false);
  });

  it("voltar o preço não mexe no nome", () => {
    const preco = mudancasDoDono(mexido()).find((m) => m.chave === "preco:0")!;
    expect(ok(mexido(), s(preco.voltar.tipo, preco.voltar.dados)).modulos.site!.itens[0]).toEqual({ nome: "Outro nome" });
  });

  it("a capa que veio com o item novo não aparece duas vezes", () => {
    const { config: barbearia } = configDa(skinDe("barbearia-editorial"));
    expect(mudancasDoDono(ok(abrir(barbearia), novoDe(barbearia))).map((m) => m.chave)).toEqual(["novo:0"]);
  });

  it("o resumo conta cada coisa uma vez, e desfazer não apaga o que ele fez", () => {
    const e = ok(
      abrir(config),
      s("foto", { slot: "hero", arquivo: ARQUIVO(1) }),
      s("foto", { slot: "hero", arquivo: ARQUIVO(2) }),
      s("foto", { slot: "lanche-1", arquivo: ARQUIVO(3) }),
      s("editar", { item: 0, valorCent: 900 }),
      s("editar", { item: 0, valorCent: 1_000 }),
      s("desfazer"),
    );
    expect(fraseDoDono(e.uso?.dono, "pt-BR")).toBe("Você trocou 2 fotos e 1 preço, direto do celular.");
    expect(fraseDoDono(ok(e, novoDe(config, 4)).uso?.dono, "pt-BR")).toBe(
      "Você trocou 2 fotos e 1 preço e colocou 1 item novo no site, direto do celular.",
    );
  });

  it("nada feito, nada dito; e a frase existe nas sete línguas", () => {
    expect(fraseDoDono(ok(abrir(config), s("aviso", { texto: "Oi" })).uso?.dono, "pt-BR")).toBeUndefined();
    const feito = { fotos: ["a", "b"], precos: [0], nomes: [1], novos: 2 };
    const frases = Object.keys(FALAS_POR_RAIZ).map((raiz) => fraseDoDono(feito, raiz)!);
    expect(new Set(frases).size).toBe(7);
    for (const frase of frases) expect(frase).not.toMatch(/[{}]/);
    expect(falasDe("pt-BR").gestor.mudou).toBeTruthy();
  });
});

it("toda skin tem onde pôr o item novo", () => {
  for (const skin of SKINS) {
    expect(TRABALHOS[skin.id].novo.length, skin.id).toBeGreaterThan(0);
    expect(configDa(skin).config.site!.novo, skin.id).toBeDefined();
  }
});
