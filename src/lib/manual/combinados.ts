import { EntradaInvalidaError } from "@/lib/errors";
import type { AppDb } from "@/lib/firestore-like";

/**
 * "Combinados da equipe": texto livre do admin, em `/config/combinados`. É o
 * lugar do que é particular, porque o resto do manual está num repositório
 * público.
 */
const COLECAO = "config";
const DOC = "combinados";

export const COMBINADOS_MAX = 10_000;

export async function lerCombinados(db: AppDb): Promise<string> {
  const snap = await db.collection(COLECAO).doc(DOC).get();
  const texto = snap.exists ? snap.data()?.texto : undefined;
  return typeof texto === "string" ? texto : "";
}

export async function salvarCombinados(
  db: AppDb,
  texto: string,
  porUserId: string,
  now: Date = new Date(),
): Promise<string> {
  const limpo = texto.trim();
  if (limpo.length > COMBINADOS_MAX) {
    throw new EntradaInvalidaError(
      `O texto tem ${limpo.length} caracteres, e o limite é ${COMBINADOS_MAX}.`,
    );
  }
  await db
    .collection(COLECAO)
    .doc(DOC)
    .set({ texto: limpo, atualizadoEm: now.toISOString(), atualizadoPor: porUserId });
  return limpo;
}
