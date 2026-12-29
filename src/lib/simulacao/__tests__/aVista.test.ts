import { describe, expect, it } from "vitest";

import { comAgendaAVista } from "@/app/demo/publica";
import { agendaParaSkin } from "@/lib/demos/agendaNaPagina";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import type { DemoData } from "@/lib/demos/types";

import { foraDaVista, minutosDaVista, montarVista } from "../aVista";
import { horariosLivres } from "../agenda";
import type { AparenciaSimulacao } from "../aparencia";
import { RAIZES } from "../falas/colunas";
import type { Agendamento } from "../modulos/agendamento";
import { dadosPublicos } from "../publico";

/** Quinta, 8 de janeiro de 2026, 10h em Brasília. */
const QUINTA_10H = Date.UTC(2026, 0, 8, 13, 0);

function publica(dias = [0, 1, 2, 3, 4, 5, 6], abre = "09:00", fecha = "19:00", idioma = "pt-BR") {
  return dadosPublicos(
    {
      nicho: "barbearia",
      data: { nome: "B", telefone: "", whatsapp: "+55 44 99999-0000", servicos: [{ nome: "Corte", precoValor: 50 }], secoes: {}, imagens: {} } as unknown as DemoData,
      idioma,
      moeda: "BRL",
      generico: "Atendimento",
      negocio: "B",
      simulacao: { funcionamento: { dias, abre, fecha } } as never,
    },
    {} as AparenciaSimulacao,
  )!;
}
const vista = (p = publica(), extra: Partial<Parameters<typeof montarVista>[0]> = {}) =>
  montarVista({ config: p.config.agendamento!, horas: true, idioma: p.idioma, palavras: microcopiaSimulacao(p.idioma), agora: QUINTA_10H, ...extra });

describe("a agenda à vista", () => {
  it("três dias, até seis horários, todos livres e no futuro", () => {
    const p = publica();
    const v = vista(p);
    expect(v.dias.map((d) => d.nome)).toEqual(["Hoje", "Amanhã", "Sábado"]);
    expect(minutosDaVista(v)).toHaveLength(6);
    expect(foraDaVista(minutosDaVista(v), p.config.agendamento!, [], QUINTA_10H)).toEqual([]);
    expect(v.dias[1].horas[0].frase).toMatch(/9 de janeiro, 9h/);
  });

  it("fechado hoje, começa no próximo dia aberto", () => {
    expect(vista(publica([1, 5])).dias.map((d) => d.nome)).toEqual(["Amanhã", "Segunda", "Sexta"]);
  });

  it("um dia sem vaga sai, e o próximo ocupa o lugar", () => {
    const p = publica();
    const config = p.config.agendamento!;
    const amanha = vista(p).dias[1].horas[0].minuto;
    const cheio = horariosLivres(config, [], Math.floor(amanha / 1440), QUINTA_10H).map(
      (inicio, i) => ({ id: `a${i}`, inicio, duracaoMin: 30, item: 0 }) as unknown as Agendamento,
    );
    expect(vista(p, { lista: cheio }).dias.map((d) => d.nome)).not.toContain("Amanhã");
  });

  it("sem saber quando abre, nenhuma vaga é inventada", () => {
    expect(vista(publica(), { horas: false }).dias).toEqual([]);
  });

  it("horário que passou fica de fora", () => {
    const p = publica();
    const v = vista(p);
    const primeiro = v.dias[0].horas[0].minuto;
    const depois = QUINTA_10H + 9 * 3_600_000;
    expect(foraDaVista(minutosDaVista(v), p.config.agendamento!, [], depois)).toContain(primeiro);
  });

  it("em todas as línguas o dia tem nome e a frase fecha", () => {
    for (const idioma of RAIZES) {
      const v = vista(publica(undefined, undefined, undefined, idioma));
      expect(v.dias).toHaveLength(3);
      for (const texto of [v.titulo, v.outroDia, v.escolher, ...v.dias.flatMap((d) => [d.nome, d.data, ...d.horas.flatMap((h) => [h.texto, h.rotulo, h.frase])])]) {
        expect(texto, idioma).toBeTruthy();
        expect(texto, idioma).not.toMatch(/[{}]|undefined/);
      }
    }
  });
});

describe("onde ela aparece", () => {
  const COM = ["automotiva-reflexo", "barbearia-brasileira", "barbearia-editorial", "barbearia2-sul", "estetica-estudio-nove", "petshop-focinho-feliz", "tatuagem-editorial", "tatuagem-pigmento-vivo"];

  it("nas oito skins combinadas, e em nenhuma outra", () => {
    expect(SKINS.filter((s) => s.agendaAVista).map((s) => s.id).sort()).toEqual(COM);
  });

  it("nas outras a página não ganha horários", () => {
    for (const skin of SKINS) {
      const marcas = agendaParaSkin(skin, undefined, "ambos");
      const { agenda } = comAgendaAVista(skin, marcas, publica(), QUINTA_10H);
      expect(!!agenda?.vista, skin.id).toBe(COM.includes(skin.id) && !!marcas);
    }
  });

  it("sem escolha gravada não há agenda nem horário", () => {
    const skin = SKINS.find((s) => s.id === "barbearia-editorial")!;
    expect(comAgendaAVista(skin, undefined, publica(), QUINTA_10H).agenda).toBeUndefined();
  });
});
