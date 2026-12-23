import type { AppDb } from "@/lib/firestore-like";

import { RECURSOS } from "../uso";
import {
  DURACAO_SESSAO_MS,
  LIMITE_EVENTOS,
  type EstadoApresentacao,
  type RegistroDeApresentacao,
  type UsoDaSessao,
} from "../tipos";
import { idDaApresentacao } from "./segredo";

/**
 * `/apresentacoesHistorico/{hash da demo}`: o que fica depois que a sessão
 * some. Quando foi, por quem e quantos toques cada recurso levou. Nada do que
 * foi escrito, marcado ou fotografado, e nada no documento do lead: uma
 * apresentação não muda status, não é visita e não é contato.
 */
export const HISTORICO_COLLECTION = "apresentacoesHistorico";
/** As mais novas. O documento não cresce para sempre. */
export const MAX_HISTORICO = 20;

interface ComUso {
  demoId: string;
  avulsa: boolean;
  criadoEm: string;
  criadoPor?: string;
  estado: Pick<EstadoApresentacao, "uso">;
  usoLocal?: UsoDaSessao;
}

/** Aberta e nunca tocada não é apresentação: ninguém viu nada. */
export function registroDe({ criadoEm, criadoPor, estado, usoLocal }: ComUso): RegistroDeApresentacao | undefined {
  const usos = [estado.uso, usoLocal].filter((u) => u !== undefined);
  if (usos.length === 0) return undefined;
  const toques: UsoDaSessao["toques"] = {};
  for (const id of RECURSOS) {
    const total = usos.reduce((soma, u) => soma + (u.toques[id] ?? 0), 0);
    if (total > 0) toques[id] = total;
  }
  return {
    sessao: criadoEm,
    de: Math.min(...usos.map((u) => u.de)),
    ate: Math.max(...usos.map((u) => u.ate)),
    ...(criadoPor && { por: criadoPor }),
    toques,
  };
}

function comRegistro(lista: RegistroDeApresentacao[], novo: RegistroDeApresentacao): RegistroDeApresentacao[] {
  return [novo, ...lista.filter((r) => r.sessao !== novo.sessao)].sort((a, b) => b.de - a.de).slice(0, MAX_HISTORICO);
}

const refDe = (db: AppDb, demoId: string, avulsa: boolean) =>
  db.collection(HISTORICO_COLLECTION).doc(idDaApresentacao(demoId, avulsa));

const listaDe = (dados: Record<string, unknown> | undefined) =>
  Array.isArray(dados?.lista) ? (dados.lista as RegistroDeApresentacao[]) : [];

/** Guarda o que sobra de uma sessão que acabou. Repetir não duplica. */
export async function guardarNoHistorico(db: AppDb, sessao: ComUso | undefined): Promise<void> {
  const registro = sessao && registroDe(sessao);
  // A avulsa não tem ficha de lead onde isto apareceria.
  if (!registro || sessao.avulsa) return;
  const ref = refDe(db, sessao.demoId, sessao.avulsa);
  await db.runTransaction(async (tx) => {
    const lista = listaDe((await tx.get(ref)).data());
    tx.set(ref, { demoId: sessao.demoId, lista: comRegistro(lista, registro) });
  });
}

/** O histórico com a sessão atual por cima: a ficha não espera encerrar. */
export async function historicoDaDemo(
  db: AppDb,
  demoId: string,
  atual: ComUso | undefined,
): Promise<RegistroDeApresentacao[]> {
  const lista = listaDe((await refDe(db, demoId, false).get()).data());
  const registro = atual && registroDe(atual);
  return registro ? comRegistro(lista, registro) : lista;
}

export async function apagarHistorico(db: AppDb, demoId: string): Promise<void> {
  await refDe(db, demoId, false).delete();
}

/**
 * O uso que um celular só conta de si, conferido. A hora é a do servidor: do
 * aparelho vem só a duração.
 */
export function lerUsoLocal(valor: unknown, agora: number): UsoDaSessao | undefined {
  if (typeof valor !== "object" || valor === null) return undefined;
  const { duracaoMs, toques } = valor as Record<string, unknown>;
  if (typeof duracaoMs !== "number" || !(duracaoMs >= 0 && duracaoMs <= DURACAO_SESSAO_MS)) return undefined;
  if (typeof toques !== "object" || toques === null) return undefined;
  const limpos: UsoDaSessao["toques"] = {};
  for (const id of RECURSOS) {
    const n = (toques as Record<string, unknown>)[id];
    if (Number.isInteger(n) && (n as number) > 0 && (n as number) <= LIMITE_EVENTOS) limpos[id] = n as number;
  }
  if (Object.keys(limpos).length === 0) return undefined;
  return { de: agora - Math.round(duracaoMs), ate: agora, toques: limpos };
}
