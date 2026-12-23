import { ValidationError } from "@/lib/errors";
import type { AppDb } from "@/lib/firestore-like";

import type { RecursoId, RotuloRecurso, RotulosRecursos } from "../tipos";
import { RECURSOS } from "../uso";

/**
 * `/config/apresentacao`: o que quem vende promete sobre cada recurso que a
 * apresentação mostra. Vira o rótulo de "O que você viu" no resumo final.
 * Recurso sem definição aparece como "a combinar", nunca como incluído.
 */
const DOC = { colecao: "config", id: "apresentacao" };
export const ROTULOS: readonly RotuloRecurso[] = ["incluido", "proxima"];

const ehObjeto = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export async function carregarRotulos(db: AppDb): Promise<RotulosRecursos> {
  const dados = (await db.collection(DOC.colecao).doc(DOC.id).get()).data()?.rotulos;
  if (!ehObjeto(dados)) return {};
  return Object.fromEntries(
    RECURSOS.flatMap((id) => {
      const rotulo = ROTULOS.find((r) => r === dados[id]);
      return rotulo ? [[id, rotulo]] : [];
    }),
  );
}

/** Patch por recurso; `null` volta para "a combinar". */
export async function salvarRotulos(db: AppDb, patch: unknown): Promise<RotulosRecursos> {
  const problemas: string[] = [];
  if (!ehObjeto(patch) || !ehObjeto(patch.rotulos) || Object.keys(patch).length !== 1) {
    throw new ValidationError(["corpo deve ser { rotulos: { recurso: rótulo } }"]);
  }
  for (const [id, valor] of Object.entries(patch.rotulos)) {
    if (!RECURSOS.includes(id as RecursoId)) problemas.push(`recurso desconhecido: ${id}`);
    else if (valor !== null && !ROTULOS.includes(valor as RotuloRecurso)) problemas.push(`${id}: rótulo inválido`);
  }
  if (problemas.length > 0) throw new ValidationError(problemas);
  const juntos = { ...(await carregarRotulos(db)), ...patch.rotulos };
  const rotulos = Object.fromEntries(Object.entries(juntos).filter(([, v]) => v !== null)) as RotulosRecursos;
  await db.collection(DOC.colecao).doc(DOC.id).set({ rotulos, atualizadoEm: new Date().toISOString() });
  return rotulos;
}
