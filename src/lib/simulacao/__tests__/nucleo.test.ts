import { describe, expect, it } from "vitest";

import { aplicarEvento, eventoValido, novoIdEvento, visaoPublica } from "../nucleo";
import { LIMITE_EVENTOS, type EstadoApresentacao, type EventoSimulacao } from "../tipos";
import { AGORA, DIA, H, TERCA, evento, sessao } from "./apoio";

const AS_15 = TERCA + 15 * H;
const AS_16 = TERCA + 16 * H;

function aplicar(estado: EstadoApresentacao, ...eventos: EventoSimulacao[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`recusado: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const lista = (e: EstadoApresentacao) => e.modulos.agendamento!.lista;

describe("aplicarEvento", () => {
  it("agenda: entra na lista aguardando, com o id do evento", () => {
    const antes = sessao();
    const pedido = evento("cliente", "agendar", { item: 2, inicio: AS_15 });
    const depois = aplicar(antes, pedido);

    expect(lista(depois)).toEqual([
      { id: pedido.id, item: 2, inicio: AS_15, status: "aguardando", em: AGORA },
    ]);
    expect(depois.seq).toBe(1);
    // Pura: o estado que entrou não mudou.
    expect(lista(antes)).toEqual([]);
    expect(antes.seq).toBe(0);
  });

  it("conflito: o segundo no mesmo horário é recusado e nada muda", () => {
    const estado = aplicar(sessao(), evento("cliente", "agendar", { item: 0, inicio: AS_15 }));
    const r = aplicarEvento(estado, evento("cliente", "agendar", { item: 1, inicio: AS_15 }));
    expect(r).toEqual({ ok: false, motivo: "ocupado" });
  });

  it("confirmar, remarcar e recusar mudam o status; recusar devolve o horário", () => {
    const pedido = evento("cliente", "agendar", { item: 0, inicio: AS_15 });
    const base = aplicar(sessao(), pedido);

    const confirmado = aplicar(base, evento("painel", "confirmar", { id: pedido.id }));
    expect(lista(confirmado)[0].status).toBe("confirmado");

    const remarcado = aplicar(base, evento("painel", "remarcar", { id: pedido.id, inicio: AS_16 }));
    expect(lista(remarcado)[0]).toMatchObject({ status: "remarcado", inicio: AS_16, antes: AS_15 });
    // O horário antigo voltou para a prateleira; o novo está tomado.
    expect(aplicarEvento(remarcado, evento("cliente", "agendar", { item: 0, inicio: AS_15 })).ok).toBe(true);
    expect(aplicarEvento(remarcado, evento("cliente", "agendar", { item: 0, inicio: AS_16 }))).toEqual({
      ok: false,
      motivo: "ocupado",
    });

    const recusado = aplicar(base, evento("painel", "recusar", { id: pedido.id }));
    expect(lista(recusado)[0].status).toBe("recusado");
    expect(aplicarEvento(recusado, evento("cliente", "agendar", { item: 1, inicio: AS_15 })).ok).toBe(true);
    // E não ressuscita: o horário já pode ser de outra pessoa.
    expect(aplicarEvento(recusado, evento("painel", "confirmar", { id: pedido.id }))).toEqual({
      ok: false,
      motivo: "invalido",
    });
  });

  it("remarcar para um horário tomado é recusado, e o agendamento fica como estava", () => {
    const a = evento("cliente", "agendar", { item: 0, inicio: AS_15 });
    const b = evento("cliente", "agendar", { item: 0, inicio: AS_16 });
    const estado = aplicar(sessao(), a, b);
    expect(aplicarEvento(estado, evento("painel", "remarcar", { id: a.id, inicio: AS_16 }))).toEqual({
      ok: false,
      motivo: "ocupado",
    });
  });

  it("evento repetido conta uma vez, mesmo com outros no meio", () => {
    const pedido = evento("cliente", "agendar", { item: 0, inicio: AS_15 });
    const estado = aplicar(sessao(), pedido, evento("painel", "confirmar", { id: pedido.id }));
    const r = aplicarEvento(estado, pedido);
    expect(r).toEqual({ ok: true, estado, repetido: true });
    // Reaplicar o pedido não desfez a confirmação.
    expect(lista(estado)).toHaveLength(1);
    expect(lista(estado)[0].status).toBe("confirmado");
  });

  it("sessão vencida não aceita nada", () => {
    const estado = sessao();
    const r = aplicarEvento(
      estado,
      evento("cliente", "agendar", { item: 0, inicio: AS_15 }, { em: estado.expiraEm }),
    );
    expect(r).toEqual({ ok: false, motivo: "encerrada" });
  });

  it("limite de eventos: o 401º é recusado, mas reenviar o 400º ainda é sucesso", () => {
    const cheio = { ...sessao(), seq: LIMITE_EVENTOS, vistos: ["ultimoevento1"] };
    expect(aplicarEvento(cheio, evento("cliente", "agendar", { item: 0, inicio: AS_15 }))).toEqual({
      ok: false,
      motivo: "limite",
    });
    expect(
      aplicarEvento(cheio, evento("cliente", "agendar", {}, { id: "ultimoevento1" })),
    ).toMatchObject({ ok: true, repetido: true });
  });

  it("cada papel só manda o que é dele", () => {
    const pedido = evento("cliente", "agendar", { item: 0, inicio: AS_15 });
    const estado = aplicar(sessao(), pedido);
    for (const tipo of ["confirmar", "recusar"]) {
      expect(aplicarEvento(estado, evento("cliente", tipo, { id: pedido.id }))).toEqual({
        ok: false,
        motivo: "proibido",
      });
    }
    expect(aplicarEvento(estado, evento("painel", "agendar", { item: 0, inicio: AS_16 }))).toEqual({
      ok: false,
      motivo: "proibido",
    });
  });

  it.each([
    ["campo a mais", { item: 0, inicio: AS_15, telefone: "11999990000" }],
    ["nome que não é nome", { item: 0, inicio: AS_15, nome: "11 99999-0000" }],
    ["item fora da lista", { item: 9, inicio: AS_15 }],
    ["item quebrado", { item: 0.5, inicio: AS_15 }],
    ["horário em texto", { item: 0, inicio: "15:00" }],
    ["horário fora da grade", { item: 0, inicio: AS_15 + 7 }],
    ["horário com o negócio fechado", { item: 0, inicio: TERCA + 22 * H }],
    ["longe demais", { item: 0, inicio: AS_15 + 60 * DIA }],
    ["profissional que não existe", { item: 0, inicio: AS_15, profissional: 0 }],
  ])("recusa %s", (_nome, dados) => {
    expect(aplicarEvento(sessao(), evento("cliente", "agendar", dados))).toEqual({
      ok: false,
      motivo: "invalido",
    });
  });

  it("horário que já passou: recusa, com folga para o pedido que ficou sem sinal", () => {
    const as9 = TERCA + 9 * H;
    expect(aplicarEvento(sessao(), evento("cliente", "agendar", { item: 0, inicio: as9 }))).toEqual({
      ok: false,
      motivo: "passou",
    });
    const poucoDepois = Date.UTC(2026, 0, 6, 12, 10);
    expect(
      aplicarEvento(sessao(), evento("cliente", "agendar", { item: 0, inicio: as9 }, { em: poucoDepois })).ok,
    ).toBe(true);
  });

  it("módulo ou tipo desconhecido é inválido — inclusive os nomes herdados do objeto", () => {
    for (const extra of [{ modulo: "pagamento" }, { modulo: "constructor" }, { tipo: "constructor" }]) {
      expect(aplicarEvento(sessao(), evento("cliente", "agendar", {}, extra))).toEqual({
        ok: false,
        motivo: "invalido",
      });
    }
  });

  it("exemplo da agenda não é acionável", () => {
    const estado = sessao();
    estado.modulos.agendamento!.lista = [
      { id: "exemplo0", item: 0, inicio: AS_15, status: "confirmado", em: AGORA, exemplo: true },
    ];
    expect(aplicarEvento(estado, evento("painel", "recusar", { id: "exemplo0" }))).toEqual({
      ok: false,
      motivo: "invalido",
    });
  });
});

describe("com profissionais", () => {
  const dois = { profissionais: ["Ana", "Beto"] };

  it("sem preferência, cabe um em cada cadeira — o terceiro é recusado", () => {
    const pedir = () => evento("cliente", "agendar", { item: 0, inicio: AS_15 });
    const estado = aplicar(sessao(dois), pedir(), pedir());
    expect(lista(estado).map((a) => a.profissional)).toEqual([0, 1]);
    expect(aplicarEvento(estado, pedir())).toEqual({ ok: false, motivo: "ocupado" });
  });

  it("quem escolheu a pessoa disputa a pessoa, não a casa", () => {
    const comAna = () => evento("cliente", "agendar", { item: 0, inicio: AS_15, profissional: 0 });
    const estado = aplicar(sessao(dois), comAna());
    expect(aplicarEvento(estado, comAna())).toEqual({ ok: false, motivo: "ocupado" });
    expect(
      aplicarEvento(estado, evento("cliente", "agendar", { item: 0, inicio: AS_15, profissional: 1 })).ok,
    ).toBe(true);
  });

  it("remarcar mantém a pessoa quando ela está livre no horário novo", () => {
    const pedido = evento("cliente", "agendar", { item: 0, inicio: AS_15, profissional: 1 });
    const estado = aplicar(
      sessao(dois),
      pedido,
      evento("painel", "remarcar", { id: pedido.id, inicio: AS_16 }),
    );
    expect(lista(estado)[0]).toMatchObject({ profissional: 1, inicio: AS_16 });
  });
});

describe("forma do evento e visão pública", () => {
  it("eventoValido recusa chave a mais, id curto e dados que não são objeto", () => {
    const bom = { id: "abcdef123456", modulo: "agendamento", tipo: "agendar", dados: {} };
    expect(eventoValido(bom)).toBe(true);
    expect(eventoValido({ ...bom, autor: "painel" })).toBe(false);
    expect(eventoValido({ ...bom, id: "curto" })).toBe(false);
    expect(eventoValido({ ...bom, id: "<script>alert(1)" })).toBe(false);
    expect(eventoValido({ ...bom, dados: [] })).toBe(false);
    expect(eventoValido(null)).toBe(false);
  });

  it("o id gerado no aparelho tem a forma aceita", () => {
    expect(eventoValido({ id: novoIdEvento(), modulo: "a", tipo: "b", dados: {} })).toBe(true);
    expect(novoIdEvento()).not.toBe(novoIdEvento());
  });

  it("a visão pública não leva a config nem os ids dos eventos", () => {
    expect(Object.keys(visaoPublica(sessao())).sort()).toEqual(["modulos", "seq"]);
  });
});
