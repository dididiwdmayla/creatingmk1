/**
 * O LUGAR NA PÁGINA quando a composição troca: o arranjo novo muda a altura e a
 * ordem do que está acima, e a seção que estava no meio da tela continua no
 * meio da tela. Usado na prévia do editor e na página da apresentação.
 */
export interface Ancora {
  secao: string;
  /** Em fração da seção: o formato novo tem outra altura. */
  fracao: number;
}

const secoesNaPagina = () => [...document.querySelectorAll<HTMLElement>("[data-d-secao]")];

/** A seção no meio da tela. */
export function secaoAVista(): HTMLElement | undefined {
  const meio = innerHeight / 2;
  return secoesNaPagina().find((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.top <= meio && r.bottom > meio;
  });
}

export function lerAncora(): Ancora | undefined {
  const el = secaoAVista();
  return el && { secao: el.dataset.dSecao!, fracao: (innerHeight / 2 - el.getBoundingClientRect().top) / el.offsetHeight };
}

/** No topo da página não há lugar a guardar: a abertura nova aparece do começo. */
export function voltarAncora(ancora: Ancora | undefined): void {
  const el = ancora && secoesNaPagina().find((s) => s.dataset.dSecao === ancora.secao);
  if (!ancora || !el || scrollY === 0) return;
  const { top } = el.getBoundingClientRect();
  scrollBy({ top: top + el.offsetHeight * ancora.fracao - innerHeight / 2, behavior: "instant" });
}
