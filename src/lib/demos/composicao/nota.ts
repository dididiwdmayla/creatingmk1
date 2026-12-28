import { encaixeDoFormato } from "./atende";
import { ABERTURA, FECHO, formatoDe } from "./declaracao";
import { pagina, type Candidata } from "./regras";
import type { ComposicaoDaSkin, Direcao, Fatos } from "./types";

/** Nota de uma composição que passou nas regras: metade encaixe, metade ritmo e novidade. */

const PESO_ENCAIXE = 0.5;
const PESO_RITMO = 0.25;
const PESO_NOVIDADE = 0.25;

/** Peso visual médio que cada direção procura. */
export const PESO_DA_DIRECAO: Record<Direcao, number> = {
  sobria: 1.4,
  equilibrada: 1.8,
  marcante: 2.2,
};

export function encaixe(decl: ComposicaoDaSkin, candidata: Candidata, fatos: Fatos): number {
  let soma = 0;
  let pesos = 0;
  for (const id of pagina(candidata.ordem, fatos)) {
    const formato = formatoDe(decl, id, candidata.formatos[id]);
    if (!formato) continue;
    const peso = id === ABERTURA ? 2 : 1;
    soma += peso * encaixeDoFormato(id, decl.secoes[id], formato, fatos);
    pesos += peso;
  }
  return pesos ? soma / pesos : 0;
}

export function ritmo(
  decl: ComposicaoDaSkin,
  candidata: Candidata,
  fatos: Fatos,
  direcao: Direcao,
): number {
  const secoes = pagina(candidata.ordem, fatos);
  const formatos = secoes.map((id) => formatoDe(decl, id, candidata.formatos[id]));
  const presentes = formatos.filter((f) => f !== undefined);
  if (presentes.length < 2) return 0;

  const tipos = new Set(presentes.map((f) => f.tipo)).size / Math.min(5, presentes.length);
  const troca =
    presentes.filter((f, i) => i > 0 && f.peso !== presentes[i - 1].peso).length /
    (presentes.length - 1);
  // O ponto alto rende mais um pouco depois do meio da página.
  const alto = formatos.findIndex(
    (f, i) => f?.peso === 3 && secoes[i] !== ABERTURA && secoes[i] !== FECHO,
  );
  const lugar = alto < 0 ? 0 : 1 - Math.min(1, Math.abs(alto / (secoes.length - 1) - 0.55) * 2);
  const media = presentes.reduce((s, f) => s + f.peso, 0) / presentes.length;
  const tom = 1 - Math.min(1, Math.abs(media - PESO_DA_DIRECAO[direcao]));
  return (Math.min(1, tipos) + troca + lugar + tom) / 4;
}

export function nota(
  decl: ComposicaoDaSkin,
  candidata: Candidata,
  fatos: Fatos,
  direcao: Direcao,
  novidade: number,
): number {
  return (
    PESO_ENCAIXE * encaixe(decl, candidata, fatos) +
    PESO_RITMO * ritmo(decl, candidata, fatos, direcao) +
    PESO_NOVIDADE * Math.min(1, novidade)
  );
}
