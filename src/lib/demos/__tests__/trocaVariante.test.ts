import { describe, expect, it } from "vitest";

import { clienteDaDemo, type RegistroDemo } from "@/app/leads/[id]/demo/editar/cliente";
import type { SugestaoDemo } from "@/lib/ai/sugestao";
import type { Lead } from "@/lib/leads/types";
import { patchIdentidadeAvulsa } from "../avulsas/identidade";
import { montarPatch } from "../patch";
import { SKINS } from "../registry";
import { aplicarSugestaoTexto } from "../sugestaoTexto";
import { semTextoDeTemplate, temTextoDeOutraVariante, trocarVariante } from "../trocaVariante";
import type { DemoData, DemoDataPatch, SkinDefinition } from "../types";

/**
 * Trocar de variante com a demo aberta, em TODAS as skins e todos os pares,
 * nas duas famílias de demo. Skin nova entra sozinha.
 */
const EM = "2026-09-10T12:00:00.000Z";
const nome = "Casa Teste do Contrato";

const lead: Lead = {
  placeId: "l1",
  nome,
  endereco: "Av. Brasil, 2785, Maringá, PR",
  telefone: "(44) 3222-1111",
  telefoneIntl: "+55 44 3222-1111",
  siteUrl: "https://instagram.com/casa.teste",
  status: "novo",
  enriquecido: false,
  criadoEm: EM,
  atualizadoEm: EM,
};

const comum = { nome, idiomaPadrao: "pt-BR", moeda: "BRL" };
const FAMILIAS = [
  {
    tipo: "lead" as const,
    registro: { ...comum, id: "l1", lead } as RegistroDemo,
    // A demo de lead nasce sem patch: a identidade vem do lead.
    nascida: {} as DemoDataPatch,
  },
  {
    tipo: "avulsa" as const,
    registro: { ...comum, id: "a1" } as RegistroDemo,
    nascida: patchIdentidadeAvulsa({
      nome,
      // Cidade real, e a mesma do exemplo antigo da Tatuagem Editorial.
      cidade: "Maringá - PR",
      whatsapp: "+55 44 98888-1111",
      instagram: "@casa.teste",
    }),
  },
];

const CASOS = FAMILIAS.flatMap((familia) =>
  SKINS.filter((skin) => (skin.variantes?.length ?? 0) > 1).map((skin) => {
    const ids = skin.variantes!.map((v) => v.id);
    return {
      ...familia,
      skin,
      rotulo: `${familia.tipo} · ${skin.id}`,
      pares: ids.flatMap((a) => ids.filter((b) => b !== a).map((b) => [a, b] as const)),
    };
  }),
);

/** Qualquer seção fora a abertura, cujo título é o nome do negócio. */
function secaoEditada(skin: SkinDefinition): string {
  return skin.secoes.find((s) => s.id !== "hero")!.id;
}

function editar(dados: DemoData, skin: SkinDefinition): DemoData {
  const id = secaoEditada(skin);
  const slot = Object.keys(dados.imagens)[0];
  return {
    ...dados,
    slogan: "Escrito à mão.",
    secoes: { ...dados.secoes, [id]: { ...dados.secoes[id], titulo: "Título à mão" } },
    imagens: { ...dados.imagens, [slot]: "https://storage.example/demos/x/foto.jpg" },
  };
}

/** O que o Firestore devolve: o mesmo conteúdo, com as chaves em ordem alfabética. */
function doBanco<T>(valor: T): T {
  if (Array.isArray(valor)) return valor.map(doBanco) as T;
  if (valor === null || typeof valor !== "object") return valor;
  return Object.fromEntries(
    Object.entries(valor)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => [k, doBanco(v)]),
  ) as T;
}

/**
 * Demo misturada só foi gravada pelo editor antigo, que nunca escrevia
 * `oculta: false`. Hoje esse valor é sempre um "Exibir" do operador, e o
 * botão do aviso o respeita.
 */
function comoOEditorAntigoGravava(patch: DemoDataPatch): DemoDataPatch {
  const secoes = Object.entries(patch.secoes ?? {}).map(([id, secao]) => {
    const { oculta, ...resto } = secao;
    return [id, oculta === true ? secao : resto] as const;
  });
  return { ...patch, secoes: Object.fromEntries(secoes) };
}

it("cobre todos os pares do registro", () => {
  const total = CASOS.reduce((n, c) => n + c.pares.length, 0);
  const esperado = SKINS.reduce((n, s) => {
    const v = s.variantes?.length ?? 0;
    return n + v * (v - 1);
  }, 0);
  expect(total).toBe(esperado * FAMILIAS.length);
  expect(esperado).toBeGreaterThanOrEqual(156);
});

describe.each(CASOS)("$rotulo", ({ tipo, registro, nascida, skin, pares }) => {
  const cliente = clienteDaDemo(tipo);
  const nascerEm = (id: string, patch = nascida) => cliente.montar(registro, skin, patch, id);
  const trocar = (dados: DemoData, de: string, para: string) =>
    trocarVariante({ montagem: cliente, registro, skin, dados, de, para });
  const salvarEm = (id: string, dados: DemoData) =>
    montarPatch(cliente.base(registro, skin, id), dados, skin);

  it.each(pares)("%s > %s sem edição é a demo que nasceria lá", (a, b) => {
    const trocada = trocar(nascerEm(a), a, b);
    expect(trocada).toEqual(nascerEm(b));
    // E salvar não grava nada além do que a demo já tinha ao nascer.
    expect(salvarEm(b, trocada)).toEqual(salvarEm(b, nascerEm(b)));
  });

  it.each(pares)("%s > %s: o que foi escrito fica, o resto é da nova", (a, b) => {
    const trocada = trocar(editar(nascerEm(a), skin), a, b);
    expect(trocada).toEqual(editar(nascerEm(b), skin));
    for (const campo of ["nome", "cidade", "whatsapp", "instagram"] as const) {
      expect(trocada[campo], campo).toBeTruthy();
      expect(trocada[campo], campo).toBe(nascerEm(a)[campo]);
    }
  });

  it.each(pares)("%s > %s > volta devolve o que havia", (a, b) => {
    for (const antes of [nascerEm(a), editar(nascerEm(a), skin)]) {
      expect(trocar(trocar(antes, a, b), b, a)).toEqual(antes);
    }
  });

  it.each(pares)("%s > %s por sugestão de IA não deixa texto da anterior", (a, b) => {
    const sugestao = { themeId: b, slogan: "Slogan da IA." } as SugestaoDemo;
    expect(aplicarSugestaoTexto(sugestao, trocar(nascerEm(a), a, b))).toEqual({
      ...nascerEm(b),
      slogan: "Slogan da IA.",
    });
  });

  const temAviso = (id: string, dados: DemoData) =>
    temTextoDeOutraVariante({ montagem: cliente, registro, skin, dados, themeId: id });

  it.each(pares)("textos de %s salvos em %s: avisa, e o botão conserta", (a, b) => {
    const gravado = comoOEditorAntigoGravava(salvarEm(b, nascerEm(a)));
    const aberta = nascerEm(b, doBanco(gravado));
    expect(aberta).not.toEqual(nascerEm(b));
    expect(temAviso(b, aberta)).toBe(true);

    const consertada = trocar(aberta, b, b);
    expect(consertada).toEqual(nascerEm(b));
    expect(temAviso(b, consertada)).toBe(false);
  });

  it.each(skin.variantes!.map((v) => v.id))("%s sem mistura não avisa", (id) => {
    expect(temAviso(id, nascerEm(id))).toBe(false);
    const editada = nascerEm(id, doBanco(salvarEm(id, editar(nascerEm(id), skin))));
    expect(temAviso(id, editada)).toBe(false);
    // Ocultar uma seção é arranjo, não texto: sozinho não acusa mistura.
    for (const { id: secao } of skin.secoes.filter((s) => !s.fixa)) {
      const oculta = { ...editada.secoes, [secao]: { ...editada.secoes[secao], oculta: true } };
      expect(temAviso(id, { ...editada, secoes: oculta }), secao).toBe(false);
    }
  });
});

describe.each(FAMILIAS)('"Na prensa" exibida no Prático ($tipo)', ({ tipo, registro, nascida }) => {
  const cliente = clienteDaDemo(tipo);
  const skin = SKINS.find((s) => s.id === "lancheria-2")!;
  const PRATICO = "lancheria-pratico";
  const DINER = "lancheria-diner";
  const trocar = (dados: DemoData, de: string, para: string) =>
    trocarVariante({ montagem: cliente, registro, skin, dados, de, para });
  const reabrir = (id: string, dados: DemoData) =>
    cliente.montar(
      registro,
      skin,
      doBanco(montarPatch(cliente.base(registro, skin, id), dados, skin)),
      id,
    );
  const nascido = cliente.montar(registro, skin, nascida, PRATICO);
  const exibida: DemoData = {
    ...nascido,
    secoes: { ...nascido.secoes, sugestoes: { ...nascido.secoes.sugestoes, oculta: undefined } },
  };
  const oculta = (dados: DemoData) => dados.secoes.sugestoes?.oculta === true;

  it("continua exibida ao salvar e reabrir", () => {
    expect(oculta(nascido)).toBe(true);
    expect(oculta(reabrir(PRATICO, exibida))).toBe(false);
  });

  it("vai a Diner e volta exibida, e volta oculta se ninguém exibiu", () => {
    const noDiner = trocar(exibida, PRATICO, DINER);
    expect(oculta(noDiner)).toBe(false);
    expect(oculta(trocar(noDiner, DINER, PRATICO))).toBe(false);
    expect(oculta(trocar(trocar(nascido, PRATICO, DINER), DINER, PRATICO))).toBe(true);
  });

  it("no Diner a escolha não vira patch", () => {
    const noDiner = trocar(exibida, PRATICO, DINER);
    const base = cliente.base(registro, skin, DINER);
    expect(montarPatch(base, noDiner, skin).secoes?.sugestoes).toBeUndefined();
  });
});

describe("o que nunca sai do patch", () => {
  it("identidade, imagem e vídeo ficam, mesmo iguais aos do exemplo", () => {
    for (const skin of SKINS) {
      const { nome: nomeExemplo, endereco, imagens } = skin.demoDataExemplo;
      const patch: DemoDataPatch = {
        nome: nomeExemplo,
        endereco,
        cidade: "",
        imagens,
        videos: { titulo: "https://storage.example/v.mp4" },
        imagensModo: "grafico",
      };
      expect(semTextoDeTemplate(skin, patch), skin.id).toEqual(patch);
    }
  });

  it("não altera o patch recebido", () => {
    const skin = SKINS[0];
    const patch = doBanco({ slogan: skin.variantes![1].exemplo.slogan });
    semTextoDeTemplate(skin, patch);
    expect(patch.slogan).toBe(skin.variantes![1].exemplo.slogan);
  });
});
