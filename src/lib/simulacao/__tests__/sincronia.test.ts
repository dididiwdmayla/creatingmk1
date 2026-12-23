import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "@/app/api/demo-apresentacao/route";
import { FakeFirestore } from "@/lib/testing/fake-firestore";

import { horariosLivres } from "../agenda";
import { visaoPublica } from "../nucleo";
import { abrirApresentacao, encerrarApresentacao, type Apresentacao } from "../servidor/repo";
import { criarCanalLocal, criarCanalRemoto, type Ambiente, type CanalSimulacao } from "../sincronia";
import type { PapelApresentacao } from "../tipos";
import { AGORA, DIA, TERCA, config, sessao } from "./apoio";

/**
 * O canal contra as ROTAS de verdade (banco falso, relógio de mentira): dois
 * aparelhos, cada um com a própria rede, tela e memória.
 */

let db: FakeFirestore;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

let ap: Apresentacao;
const desligar: Array<() => void> = [];

beforeEach(async () => {
  vi.useFakeTimers({ now: AGORA });
  db = new FakeFirestore();
  ({ apresentacao: ap } = await abrirApresentacao(db, { demoId: "A", avulsa: false, config: config() }, AGORA));
});

afterEach(() => {
  for (const parar of desligar.splice(0)) parar();
  vi.useRealTimers();
});

function memoria(): Storage {
  const dados = new Map<string, string>();
  return {
    getItem: (k: string) => dados.get(k) ?? null,
    setItem: (k: string, v: string) => void dados.set(k, v),
    removeItem: (k: string) => void dados.delete(k),
  } as unknown as Storage;
}

function aparelho(papel: PapelApresentacao, guarda = memoria()) {
  const avisos = new Set<() => void>();
  const chamadas: string[] = [];
  const estado = { rede: true, oculta: false, perderResposta: false };
  const ambiente: Ambiente = {
    agora: () => Date.now(),
    guarda,
    oculta: () => estado.oculta,
    semRede: () => !estado.rede,
    aoMudar: (aviso) => {
      avisos.add(aviso);
      return () => void avisos.delete(aviso);
    },
    buscar: (async (url: string, init: RequestInit) => {
      chamadas.push(init.method ?? "GET");
      if (!estado.rede) throw new TypeError("Failed to fetch");
      const req = new Request(`http://localhost${url}`, { ...init, signal: undefined });
      const res = await (init.method === "POST" ? POST(req) : GET(req));
      if (estado.perderResposta) throw new TypeError("a resposta se perdeu");
      return res;
    }) as typeof fetch,
  };
  const canal = criarCanalRemoto({
    segredo: papel === "cliente" ? ap.segredoCliente : ap.segredoPainel,
    papel,
    inicial: { ...ap.estado, ...visaoPublica(ap.estado), vistos: [] },
    ambiente,
  });
  desligar.push(canal.iniciar());
  return {
    canal,
    chamadas,
    guarda,
    mudar(novo: Partial<typeof estado>) {
      Object.assign(estado, novo);
      for (const aviso of avisos) aviso();
    },
  };
}

const passar = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const lista = (c: CanalSimulacao) =>
  c.ler().estado.modulos.agendamento!.lista.filter((a) => !a.exemplo);
const livres = (c: CanalSimulacao) => {
  const { config: cfg, modulos } = c.ler().estado;
  return horariosLivres(cfg.agendamento!, modulos.agendamento!.lista, TERCA / DIA + 1, Date.now());
};

describe("dois celulares", () => {
  it("o agendamento chega no painel, e a resposta volta, em até 2 s cada", async () => {
    const cliente = aparelho("cliente");
    const painel = aparelho("painel");
    await passar(700);

    const inicio = livres(cliente.canal)[0];
    const r = await cliente.canal.enviar("agendamento", "agendar", { item: 0, inicio });
    expect(r.tipo).toBe("aplicado");
    await passar(2_000);
    expect(lista(painel.canal)).toMatchObject([{ status: "aguardando", inicio }]);
    expect(painel.canal.ler().outro).toBe(true);
    // Sumiu da prateleira do outro.
    expect(livres(painel.canal)).not.toContain(inicio);

    await painel.canal.enviar("agendamento", "confirmar", { id: lista(painel.canal)[0].id });
    await passar(2_000);
    expect(lista(cliente.canal)[0].status).toBe("confirmado");
  });

  it("disputa: quem chega depois recebe `ocupado`, e a tela dele já vem atualizada", async () => {
    const a = aparelho("cliente");
    const b = aparelho("cliente");
    await passar(100);
    const inicio = livres(a.canal)[0];
    const [ra, rb] = await Promise.all([
      a.canal.enviar("agendamento", "agendar", { item: 0, inicio }),
      b.canal.enviar("agendamento", "agendar", { item: 1, inicio }),
    ]);
    expect([ra.tipo, rb.tipo].sort()).toEqual(["aplicado", "recusado"]);
    const perdeu = ra.tipo === "recusado" ? ra : rb;
    expect(perdeu).toEqual({ tipo: "recusado", motivo: "ocupado" });
    for (const c of [a, b]) {
      expect(lista(c.canal)).toHaveLength(1);
      expect(livres(c.canal)).not.toContain(inicio);
      expect(c.canal.ler().pendentes).toEqual([]);
    }
  });

  it("sem sinal: mostra na hora, guarda, avisa, e manda quando a rede volta", async () => {
    const cliente = aparelho("cliente");
    const painel = aparelho("painel");
    await passar(100);
    const inicio = livres(cliente.canal)[0];
    await cliente.canal.enviar("agendamento", "agendar", { item: 0, inicio });
    await passar(1_600);

    painel.mudar({ rede: false });
    const [{ id }] = lista(painel.canal);
    expect((await painel.canal.enviar("agendamento", "confirmar", { id })).tipo).toBe("guardado");
    expect(painel.canal.ler()).toMatchObject({ situacao: "reconectando", pendentes: [expect.any(String)] });
    expect(lista(painel.canal)[0].status).toBe("confirmado");
    await passar(10_000);
    expect(lista(cliente.canal)[0].status).toBe("aguardando");

    painel.mudar({ rede: true });
    await passar(2_000);
    expect(painel.canal.ler()).toMatchObject({ situacao: "ok", pendentes: [] });
    await passar(2_000);
    expect(lista(cliente.canal)[0].status).toBe("confirmado");
  });

  it("recarregar a página sem sinal não perde a ação guardada", async () => {
    const primeiro = aparelho("cliente");
    primeiro.mudar({ rede: false });
    await primeiro.canal.enviar("agendamento", "agendar", { item: 0, inicio: livres(primeiro.canal)[0] });
    desligar.splice(0).forEach((parar) => parar());

    const recarregado = aparelho("cliente", primeiro.guarda);
    expect(recarregado.canal.ler().pendentes).toHaveLength(1);
    await passar(100);
    expect(recarregado.canal.ler().pendentes).toHaveLength(0);
    expect(lista(recarregado.canal)).toHaveLength(1);
  });

  it("a resposta se perde no caminho: o reenvio não agenda duas vezes", async () => {
    const cliente = aparelho("cliente");
    await passar(100);
    cliente.mudar({ perderResposta: true });
    await cliente.canal.enviar("agendamento", "agendar", { item: 0, inicio: livres(cliente.canal)[0] });
    cliente.mudar({ perderResposta: false });
    await passar(3_000);
    expect(lista(cliente.canal)).toHaveLength(1);
    expect(cliente.canal.ler().pendentes).toEqual([]);
  });

  it("consulta a cada 1,5 s; para com a tela oculta; fica lenta depois de 2 minutos parada", async () => {
    const { canal, chamadas, mudar } = aparelho("cliente");
    const contar = async (ms: number) => {
      const antes = chamadas.length;
      await passar(ms);
      return chamadas.length - antes;
    };
    await passar(50);
    expect(await contar(15_000)).toBe(10);

    mudar({ oculta: true });
    expect(await contar(60_000)).toBe(0);
    mudar({ oculta: false });
    expect(await contar(100)).toBe(1);

    await passar(120_000);
    expect(await contar(30_000)).toBe(6);
    canal.atividade();
    expect(await contar(100)).toBe(1);
    expect(await contar(15_000)).toBe(10);
  });

  it("encerrada no Radar: o celular fica sabendo e para de consultar", async () => {
    const { canal, chamadas } = aparelho("painel");
    await passar(100);
    await encerrarApresentacao(db, "A", false, Date.now());
    await passar(1_600);
    expect(canal.ler().situacao).toBe("encerrada");
    const antes = chamadas.length;
    await passar(30_000);
    expect(chamadas.length).toBe(antes);
    expect(await canal.enviar("agendamento", "confirmar", { id: "x" })).toEqual({
      tipo: "recusado",
      motivo: "encerrada",
    });
  });
});

describe("um celular só", () => {
  const abrirLocal = (guarda: Storage) =>
    criarCanalLocal({ inicial: sessao(), chave: "s1", ambiente: { agora: () => Date.now(), guarda } });

  it("as duas pontas dividem o mesmo estado, sem rede nenhuma, e cada uma só faz o que é dela", async () => {
    const { cliente, painel } = abrirLocal(memoria());
    const avisado = vi.fn();
    painel.assinar(avisado);

    const r = await cliente.enviar("agendamento", "agendar", { item: 0, inicio: livres(cliente)[0] });
    expect(r.tipo).toBe("aplicado");
    expect(avisado).toHaveBeenCalledOnce();
    const [{ id }] = lista(painel);
    expect(await cliente.enviar("agendamento", "confirmar", { id })).toEqual({
      tipo: "recusado",
      motivo: "proibido",
    });
    await painel.enviar("agendamento", "confirmar", { id });
    expect(lista(cliente)[0].status).toBe("confirmado");
  });

  it("recarregar mantém a agenda; memória estragada recomeça do zero", async () => {
    const guarda = memoria();
    const { cliente } = abrirLocal(guarda);
    await cliente.enviar("agendamento", "agendar", { item: 0, inicio: livres(cliente)[0] });
    expect(lista(abrirLocal(guarda).painel)).toHaveLength(1);
    guarda.setItem("radar-ap:um:s1", "{quebrado");
    expect(lista(abrirLocal(guarda).painel)).toHaveLength(0);
  });
});
