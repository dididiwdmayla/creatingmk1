import { describe, expect, it } from "vitest";

import type { DemoData } from "@/lib/demos/types";

import { diaDe } from "../agenda";
import type { AparenciaSimulacao } from "../aparencia";
import { RAIZES } from "../falas/colunas";
import {
  mensagemDeHorario,
  mensagemDeOrcamento,
  mensagemDePedido,
  mensagemDeProposta,
  mensagemDeTriagem,
  quandoNaMensagem,
} from "../mensagemPublica";
import { dadosPublicos, fusoDoNegocio } from "../publico";

const minuto = (iso: string) => Date.parse(`${iso}Z`) / 60_000;
/** 8 de janeiro de 2026 é uma quinta. */
const QUINTA_14H = minuto("2026-01-08T14:00:00");

describe("a mensagem que a pessoa manda", () => {
  it("diz o serviço, o dia por extenso, a hora e o nome", () => {
    expect(
      mensagemDeHorario("pt-BR", { vocabulario: "horario", item: "Corte", quando: { minuto: QUINTA_14H }, nome: "Ana" }),
    ).toBe("Olá! Quero marcar Corte na quinta, 8 de janeiro, 14h. Meu nome é Ana.");
  });

  it("sábado e domingo são no, meia hora se diz, e o profissional entra", () => {
    expect(quandoNaMensagem({ minuto: minuto("2026-01-10T09:30:00") }, "pt-BR")).toBe("no sábado, 10 de janeiro, 9h30");
    expect(
      mensagemDeHorario("pt-BR", { vocabulario: "horario", quem: "Rafael", quando: { minuto: minuto("2026-01-11T00:00:00") } }),
    ).toBe("Olá! Quero marcar um horário com Rafael no domingo, 11 de janeiro, 0h.");
  });

  it("sem horário conhecido, vai o dia e o período", () => {
    expect(quandoNaMensagem({ dia: diaDe(QUINTA_14H), periodo: "manha" }, "pt-BR")).toBe("na quinta, 8 de janeiro, de manhã");
  });

  it("nas sete línguas, nada fica por preencher", () => {
    for (const idioma of RAIZES) {
      const todas = [
        ...(["horario", "visita", "testdrive", "retirada", "consulta"] as const).flatMap((vocabulario) => [
          mensagemDeHorario(idioma, { vocabulario, item: "X1", quem: "Q1", quando: { minuto: QUINTA_14H }, nome: "N1" }),
          mensagemDeHorario(idioma, { vocabulario, quando: { dia: diaDe(QUINTA_14H), periodo: "tarde" } }),
        ]),
        mensagemDePedido(idioma, { linhas: [{ nome: "X1", qtd: 2, obs: "sem sal" }], total: "10", modo: "Entrega", nome: "N1" }),
        mensagemDeTriagem(idioma, { assunto: "X1", lugar: "L1", prazo: "P1", nome: "N1" }),
        mensagemDeOrcamento(idioma, { servicos: ["X1"], medida: "M1", porte: "P1", nome: "N1" }),
        mensagemDeProposta(idioma, { item: "X1", preco: "10", valor: "9", nome: "N1" }),
      ];
      for (const texto of todas) {
        expect(texto, idioma).not.toMatch(/[{}]|undefined/);
        // Nada diz que já ficou marcado.
        expect(texto).not.toMatch(/agendado|booked/i);
      }
      expect(todas.filter((t) => t.includes("X1")).every((t) => t.includes("N1"))).toBe(true);
    }
  });
});

const data = (extra: Partial<DemoData> = {}) =>
  ({
    nome: "Barbearia",
    telefone: "(44) 3222-1111",
    whatsapp: "+55 44 99999-0000",
    servicos: [{ nome: "Corte", precoValor: 50 }],
    secoes: {},
    imagens: {},
    ...extra,
  }) as unknown as DemoData;

const publicos = (fonte: Partial<Parameters<typeof dadosPublicos>[0]> = {}) =>
  dadosPublicos(
    { nicho: "barbearia", data: data(), idioma: "pt-BR", moeda: "BRL", generico: "Atendimento", negocio: "Barbearia", ...fonte },
    {} as AparenciaSimulacao,
  );

describe("o que a página pública entrega à folha", () => {
  it("sem conversa, pagamento, lembrete nem painel, e sem horário de exemplo", () => {
    const { config } = publicos()!;
    expect(config.modulos).toEqual(["agendamento"]);
    expect(config).not.toHaveProperty("conversa");
    expect(config).not.toHaveProperty("pagamento");
    expect(config).not.toHaveProperty("site");
    expect(config.agendamento).not.toHaveProperty("exemplos");
    expect(config.agendamento?.vazia).toBe(true);
  });

  it("horário suposto do ramo não vira vaga: só o do lead ou o digitado", () => {
    expect(publicos()!.saida.horas).toBe(false);
    expect(publicos()!.config.agendamento?.faixas).toEqual([]);
    const digitado = publicos({ simulacao: { funcionamento: { dias: [1], abre: "09:00", fecha: "18:00" } } })!;
    expect(digitado.saida.horas).toBe(true);
    expect(digitado.config.agendamento?.faixas).toHaveLength(1);
    const doLead = publicos({
      faixasReais: [{ diaAbre: 1, horaAbre: 9, minAbre: 0, diaFecha: 1, horaFecha: 18, minFecha: 0 }],
      fusoDoLead: -240,
    })!;
    expect(doLead.saida.horas).toBe(true);
    expect(doLead.config.agendamento?.offsetMin).toBe(-240);
  });

  it("sem WhatsApp liga; sem contato nenhum não há folha", () => {
    expect(publicos()!.saida).toMatchObject({ por: "whatsapp", numero: "5544999990000" });
    expect(publicos({ data: data({ whatsapp: "" }) })!.saida).toMatchObject({
      por: "telefone",
      numero: "4432221111",
      mostrar: "(44) 3222-1111",
    });
    expect(publicos({ data: data({ whatsapp: "", telefone: "" }) })).toBeUndefined();
  });

  it("só a conversa ligada: não há ferramenta do site a abrir", () => {
    expect(publicos({ simulacao: { modulos: ["conversa"] } })).toBeUndefined();
  });

  it("o fuso é o do lead; sem ele, o de Brasília onde se cobra em real", () => {
    expect(fusoDoNegocio(-240, "BRL")).toBe(-240);
    expect(fusoDoNegocio(undefined, "BRL")).toBe(-180);
    expect(fusoDoNegocio(undefined, "USD")).toBeUndefined();
  });
});
