/**
 * Alvos dos laços colapso, barra e avulsa: skin × preset/variante.
 * PRESETS_SEM_VARIANTES está vazio desde a última migração; skin nova sem
 * variantes entra ali, e com variantes em VARIANTES_POR_SKIN. O teste exige equivalência exata com o registro.
 */
import { VARIANTES_POR_SKIN } from "./variantes.mjs";

export const PRESETS_SEM_VARIANTES = {};

export const TEMAS_POR_SKIN = { ...PRESETS_SEM_VARIANTES, ...VARIANTES_POR_SKIN };
export const ALVOS_QA = Object.entries(TEMAS_POR_SKIN).flatMap(([skinId, temas]) =>
  temas.map(preset => ({ skinId, preset, id: `${skinId}--${preset}` })),
);
