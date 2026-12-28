import { ehFotoPropria } from "../composicao/fatos";
import type { DemoData, FocoImagem } from "../types";

/**
 * O PONTO PRINCIPAL da foto enviada: a mesma foto sai em pé, deitada e em
 * círculo, e todo recorte dá a volta no mesmo rosto, farol ou prato.
 *
 * Vale para toda skin sem ela saber: a regra casa pelo endereço da foto. A
 * padrão do template fica com o recorte que a skin calibrou, e foto sem ponto
 * marcado continua no recorte de sempre (nenhuma regra é escrita).
 */

/** A caixa mais larga e a mais estreita que as skins desenham, em largura ÷ altura. */
const CAIXA_LARGA = 6;
const CAIXA_ESTREITA = 0.5;

/**
 * `object-position: p%` põe o ponto p da foto no ponto p da caixa: um rosto a
 * 20% do topo ficaria a 20% do topo do recorte, quase cortado. Passar do ponto
 * traz o assunto para o meio. O quanto depende de quão apertado é o pior
 * recorte: nele, o assunto ainda tem de cair dentro de 80% da caixa.
 */
function eixo(ponto: number, aperto: number): number {
  const borda = 0.5 - Math.min(0.8 / Math.max(aperto, 1), 0.5);
  const amplia = borda > 0.25 ? Math.max(1.2, 0.5 / borda) : 2;
  const p = 50 + (Math.min(100, Math.max(0, ponto)) - 50) * amplia;
  return Math.round(Math.min(100, Math.max(0, p)) * 10) / 10;
}

export function temPonto(foco: FocoImagem | undefined): foco is FocoImagem & { x: number; y: number } {
  return foco?.x !== undefined && foco.y !== undefined;
}

/** O `object-position` da foto com ponto marcado. */
export function posicaoDoFoco(foco: FocoImagem): string | undefined {
  if (!temPonto(foco)) return undefined;
  const razao = foco.largura / foco.altura || 1;
  return `${eixo(foco.x, razao / CAIXA_ESTREITA)}% ${eixo(foco.y, CAIXA_LARGA / razao)}%`;
}

/** Dentro de aspas no CSS, e sem fechar o `<style>`. */
const emAspas = (url: string) => url.replace(/["\\<\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `);

/** As regras das fotos com ponto marcado; vazio quando não há nenhuma. */
export function cssDoFoco(data: Pick<DemoData, "imagens" | "imagensFoco">): string {
  return Object.entries(data.imagensFoco ?? {})
    .flatMap(([espaco, foco]) => {
      const src = data.imagens[espaco];
      const posicao = ehFotoPropria(src) ? posicaoDoFoco(foco) : undefined;
      return posicao ? [`img[src="${emAspas(src)}"]{object-position:${posicao}!important}`] : [];
    })
    .join("\n");
}

/** Os focos com um deles trocado, ou tirado (`undefined`). */
export function comFoco(
  focos: DemoData["imagensFoco"],
  espaco: string,
  foco: FocoImagem | undefined,
): DemoData["imagensFoco"] {
  const novos = Object.fromEntries(Object.entries(focos ?? {}).filter(([e]) => e !== espaco));
  if (foco) novos[espaco] = foco;
  return Object.keys(novos).length > 0 ? novos : undefined;
}
