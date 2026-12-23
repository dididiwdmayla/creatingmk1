import { describe, expect, it } from "vitest";

import { FALAS_POR_RAIZ } from "../falas";
import { aplicarEvento, visaoPublica } from "../nucleo";
import { duracaoEmTexto, resumoDaSessao } from "../resumo";
import type { EstadoApresentacao } from "../tipos";
import { contarToque, recursosPorAtencao, RECURSOS } from "../uso";
import { AGORA, evento, sessaoCompleta, TERCA } from "./apoio";

const DEZ = TERCA + 1_440 + 10 * 60;

function ok(estado: EstadoApresentacao, ...eventos: ReturnType<typeof evento>[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`${e.tipo}: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const agendar = (id: string, item = 0, inicio = DEZ, em = AGORA) =>
  evento("cliente", "agendar", { item, inicio }, { id, em });

describe("o uso", () => {
  it("conta o que entrou: recusado e repetido não contam", () => {
    const um = agendar("agendado0001");
    const depois = ok(sessaoCompleta(), um);
    expect(depois.uso).toEqual({ de: AGORA, ate: AGORA, toques: { agendamento: 1 } });
    const repetido = aplicarEvento(depois, um);
    expect(repetido.ok && repetido.estado.uso).toEqual(depois.uso);
    expect(aplicarEvento(depois, agendar("agendado0002", 0, TERCA - 60)).ok).toBe(false);
    expect(visaoPublica(depois).uso).toEqual(depois.uso);
  });

  it("o tempo é o do relógio de verdade, mesmo com a sessão adiantada", () => {
    const e = ok(
      sessaoCompleta(),
      agendar("agendado0001"),
      evento("painel", "confirmar", { id: "agendado0001" }, { em: AGORA + 60_000 }),
      evento("painel", "avancar", {}, { modulo: "tempo", em: AGORA + 120_000 }),
      agendar("agendado0002", 1, DEZ + 1_440, AGORA + 480_000),
    );
    expect(e.modulos.tempo!.avancoMs).toBeGreaterThan(0);
    expect(resumoDaSessao(e).duracaoMs).toBe(480_000);
  });

  it("o que a tela faz sozinha não é toque; o que vem do WhatsApp conta como WhatsApp", () => {
    const base = { em: AGORA, modulo: "pagamento", tipo: "concluir" };
    expect(contarToque(undefined, base)).toBeUndefined();
    expect(contarToque(undefined, { em: AGORA, modulo: "conversa", tipo: "texto", via: "zap" })!.toques).toEqual({ zap: 1 });
    expect(recursosPorAtencao({ toques: { site: 2, conversa: 5, tempo: 2 } }).map((r) => r.id)).toEqual(["conversa", "tempo", "site"]);
  });
});

describe("o resumo", () => {
  it("soma o que ficou de pé e ignora exemplo e recusado", () => {
    const e = ok(
      sessaoCompleta(),
      agendar("agendado0001", 0),
      agendar("agendado0002", 1, DEZ + 60),
      evento("painel", "recusar", { id: "agendado0002" }),
    );
    e.modulos.agendamento!.lista.push({ ...e.modulos.agendamento!.lista[0], id: "ex", exemplo: true });
    expect(resumoDaSessao(e)).toMatchObject({ agendamentos: 1, valorCent: 4_500, pedidos: 0, vistos: ["agendamento"] });
  });

  it("conversa resolvida sozinha conta; com alguém digitando, não", () => {
    const perguntou = ok(sessaoCompleta(), evento("cliente", "texto", { texto: "quanto custa o corte?" }, { modulo: "conversa" }));
    expect(resumoDaSessao(perguntou)).toMatchObject({ semDigitar: 1, vistos: ["conversa"] });
    const digitou = ok(perguntou, evento("painel", "texto", { texto: "oi!" }, { modulo: "conversa" }));
    expect(resumoDaSessao(digitou).semDigitar).toBe(0);
  });

  it("no catálogo a visita não vale o preço do imóvel, e a proposta aceita vale", () => {
    const base = sessaoCompleta();
    base.config = { ...base.config, site: { idioma: "pt-BR", moeda: "BRL", itens: [], catalogo: true } };
    const lista = [{ id: "a", item: 0, inicio: DEZ, status: "confirmado" as const, em: AGORA }];
    const negociacoes = [
      { id: "n", item: 0, status: "aceita" as const, lances: [{ de: "cliente" as const, valorCent: 4_000, em: AGORA }] },
      { id: "m", item: 1, status: "aberta" as const, lances: [{ de: "cliente" as const, valorCent: 9_000, em: AGORA }] },
    ];
    expect(resumoDaSessao({ ...base, modulos: { agendamento: { lista }, proposta: { negociacoes } } })).toMatchObject({
      agendamentos: 1,
      propostas: 2,
      valorCent: 4_000,
    });
  });

  it("sem nenhum toque não há o que contar", () => {
    expect(resumoDaSessao(sessaoCompleta())).toMatchObject({ vistos: [], valorCent: 0, duracaoMs: 0 });
  });

  it("todo recurso tem frase em toda língua, sem prometer preço", () => {
    for (const { frases, res } of Object.values(FALAS_POR_RAIZ)) {
      for (const id of RECURSOS) expect(frases[id].length).toBeGreaterThan(10);
      expect(new Set([res.incluido, res.proxima, res.combinar]).size).toBe(3);
    }
  });

  it("duração por extenso", () => {
    expect([0, 29_000, 8 * 60_000, 65 * 60_000].map(duracaoEmTexto)).toEqual(["1 min", "1 min", "8 min", "1 h 05 min"]);
  });
});
