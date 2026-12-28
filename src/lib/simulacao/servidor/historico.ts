import type { Composicao } from "@/lib/demos/composicao/types";
import type { AppDb } from "@/lib/firestore-like";

import { RECURSOS } from "../uso";
import {
  DURACAO_SESSAO_MS,
  LIMITE_EVENTOS,
  type EstadoApresentacao,
  type RegistroDeApresentacao,
  type UsoDaSessao,
} from "../tipos";
import { composicaoDaCara } from "../versoes";
import { idDaApresentacao } from "./segredo";

/**
 * `/apresentacoesHistorico/{hash da demo}`: o que fica depois que a sessão
 * some. Quando foi, por quem e quantos toques cada recurso levou. Nada do que
 * foi escrito, marcado ou fotografado, e nada no documento do lead: uma
 * apresentação não muda status, não é visita e não é contato.
 *
 * Ao lado da lista, a última versão do site que o dono escolheu ("A cara do
 * seu site"): é o que o editor oferece depois. Vale também para a avulsa.
 */
export const HISTORICO_COLLECTION = "apresentacoesHistorico";
/** As mais novas. O documento não cresce para sempre. */
export const MAX_HISTORICO = 20;

interface ComUso {
  demoId: string;
  avulsa: boolean;
  criadoEm: string;
  criadoPor?: string;
  estado: Pick<EstadoApresentacao, "uso"> & Partial<Pick<EstadoApresentacao, "config" | "modulos">>;
  usoLocal?: UsoDaSessao;
  /** O modo de um celular contou qual versão ficou no ar. */
  caraLocal?: number;
}

/** A versão que o dono deixou no ar, para o editor usar com um toque. */
export interface EscolhaDoDono {
  skinId: string;
  themeId: string;
  composicao: Composicao;
  /** Epoch em ms. */
  em: number;
}

/** Nada, se ele não trocou ou voltou à versão da demo. */
export function escolhaDe({ criadoEm, estado, usoLocal, caraLocal }: ComUso): EscolhaDoDono | undefined {
  const cara = estado.config?.site?.cara;
  const composicao = composicaoDaCara(cara, { cara: estado.modulos?.site?.cara ?? caraLocal });
  if (!cara || !composicao) return undefined;
  const em = Math.max(estado.uso?.ate ?? 0, usoLocal?.ate ?? 0) || Date.parse(criadoEm);
  return { skinId: cara.skinId, themeId: cara.themeId, composicao, em };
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
  if (!sessao) return;
  // A avulsa não tem ficha de lead onde a lista apareceria.
  const registro = sessao.avulsa ? undefined : registroDe(sessao);
  const nova = escolhaDe(sessao);
  if (!registro && !nova) return;
  const ref = refDe(db, sessao.demoId, sessao.avulsa);
  await db.runTransaction(async (tx) => {
    const antes = (await tx.get(ref)).data();
    const lista = listaDe(antes);
    const escolha = nova ?? (antes?.escolha as EscolhaDoDono | undefined);
    tx.set(ref, {
      demoId: sessao.demoId,
      lista: registro ? comRegistro(lista, registro) : lista,
      ...(escolha && { escolha: JSON.parse(JSON.stringify(escolha)) as EscolhaDoDono }),
    });
  });
}

/** A escolha mais nova: a da sessão em curso, ou a que ficou da última. */
export async function escolhaDoDono(
  db: AppDb,
  { demoId, avulsa }: { demoId: string; avulsa: boolean },
  atual: ComUso | undefined,
): Promise<EscolhaDoDono | undefined> {
  return (
    (atual && escolhaDe(atual)) ??
    ((await refDe(db, demoId, avulsa).get()).data()?.escolha as EscolhaDoDono | undefined)
  );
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

export async function apagarHistorico(db: AppDb, demoId: string, avulsa = false): Promise<void> {
  await refDe(db, demoId, avulsa).delete();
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
