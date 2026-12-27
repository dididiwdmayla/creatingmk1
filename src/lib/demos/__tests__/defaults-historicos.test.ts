import { describe, expect, it } from "vitest";

import { clienteDaDemo, type RegistroDemo } from "@/app/leads/[id]/demo/editar/cliente";
import type { Lead } from "@/lib/leads/types";
import { dadosEfetivos } from "../fonte";
import { DEFAULTS_HISTORICOS } from "../legado";
import { montarPatch } from "../patch";
import { getSkin } from "../registry";
import type { DemoDataPatch, LeadDemo } from "../types";

/**
 * Cada valor do snapshot histórico, digitado hoje, é dado real: "Maringá -
 * PR" é uma cidade. Só demo DE LEAD criada antes de 31/07/2026 pode trazer
 * o texto de exemplo congelado como se fosse edição.
 */
const nome = "Casa Teste";
const CASOS = Object.entries(DEFAULTS_HISTORICOS).flatMap(([skinId, defaults]) =>
  Object.entries(defaults).map(([campo, valor]) => ({ skinId, campo, valor: valor as string })),
);

const patchDe = (campo: string, valor: string): DemoDataPatch =>
  campo === "heroTitulo" ? { secoes: { hero: { titulo: valor } } } : { [campo]: valor };
const ler = (campo: string, dados: DemoDataPatch) =>
  campo === "heroTitulo"
    ? dados.secoes?.hero?.titulo
    : dados[campo as keyof DemoDataPatch];

/** Sem endereço nem contato: o que aparecer veio do patch, não do lead. */
function leadCom(dados: DemoDataPatch, skinId: string, criadoEm: string | undefined): Lead {
  const themeId = getSkin(skinId)!.themeDefault.id;
  return {
    placeId: "l1",
    nome,
    status: "novo",
    enriquecido: false,
    criadoEm: "2026-07-01T00:00:00.000Z",
    atualizadoEm: "2026-07-01T00:00:00.000Z",
    demo: { skinId, themeId, dados, criadoEm, atualizadoEm: "2026-07-01T00:00:00.000Z" } as LeadDemo,
  };
}

/** Abrir no editor, salvar sem tocar em nada, e ler a página pública. */
function abrirESalvar(tipo: "lead" | "avulsa", skinId: string, demo: LeadDemo, lead?: Lead) {
  const skin = getSkin(skinId)!;
  const cliente = clienteDaDemo(tipo);
  const registro = { id: "x", nome, idiomaPadrao: "pt-BR", moeda: "BRL", demo, lead } as RegistroDemo;
  const noEditor = cliente.montar(registro, skin, demo.dados, demo.themeId);
  const salvo = montarPatch(cliente.base(registro, skin, demo.themeId), noEditor, skin);
  const leadSalvo = lead && { ...lead, demo: { ...demo, dados: salvo } };
  const naPagina = dadosEfetivos(skin, { ...demo, dados: salvo }, leadSalvo);
  return { noEditor, salvo, naPagina };
}

describe.each(CASOS)("$skinId · $campo = $valor", ({ skinId, campo, valor }) => {
  const dados: DemoDataPatch = { nome, ...patchDe(campo, valor) };

  it("avulsa: aparece no editor, fica no banco e na página", () => {
    const { demo } = leadCom(dados, skinId, "2026-09-01T00:00:00.000Z");
    const { noEditor, salvo, naPagina } = abrirESalvar("avulsa", skinId, demo!);
    expect(ler(campo, noEditor)).toBe(valor);
    expect(ler(campo, salvo)).toBe(valor);
    expect(ler(campo, naPagina)).toBe(valor);
  });

  it.each(["2026-07-31T00:00:00.000Z", "2026-08-15T10:00:00.000Z"])(
    "lead com demo de %s: idem",
    (criadoEm) => {
      const lead = leadCom(dados, skinId, criadoEm);
      const { noEditor, salvo, naPagina } = abrirESalvar("lead", skinId, lead.demo!, lead);
      expect(ler(campo, noEditor)).toBe(valor);
      expect(ler(campo, salvo)).toBe(valor);
      expect(ler(campo, naPagina)).toBe(valor);
    },
  );

  it.each(["2026-07-30T23:59:59.999Z", undefined])(
    "lead com demo antiga (%s) continua filtrando",
    (criadoEm) => {
      const lead = leadCom(dados, skinId, criadoEm);
      const { noEditor, naPagina } = abrirESalvar("lead", skinId, lead.demo!, lead);
      expect(ler(campo, noEditor)).not.toBe(valor);
      expect(ler(campo, naPagina)).not.toBe(valor);
      expect(ler(campo, dadosEfetivos(getSkin(skinId)!, lead.demo!, lead))).not.toBe(valor);
    },
  );

  it("lead sem demo salva não passa pelo filtro", () => {
    const lead: Lead = { ...leadCom(dados, skinId, undefined), demo: undefined };
    const skin = getSkin(skinId)!;
    const registro = { id: "x", nome, lead } as unknown as RegistroDemo;
    expect(ler(campo, clienteDaDemo("lead").montar(registro, skin, dados))).toBe(valor);
  });
});
