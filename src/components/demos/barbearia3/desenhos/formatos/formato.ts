/** Classe de cada seção na marcação da skin. */
const CLASSE: Record<string, string> = { agendamentoRapido: "rapido", agendamento: "passos" };

/**
 * Um formato é a mesma marcação com outra folha. `&` é a seção com o formato
 * em uso: a regra só existe em página com composição (`data-cp`) e pesa mais
 * do que qualquer regra das folhas de ../.
 */
export const formato = (secao: string, id: string, css: string) =>
  css.replaceAll("&", `.bb[data-cp] .bb-${CLASSE[secao] ?? secao}[data-bb-f="${id}"]`);

/** A mesma regra em mais de um formato. */
export const formatos = (secao: string, ids: readonly string[], css: string) => ids.map((id) => formato(secao, id, css)).join("\n");

/** Corpo do nome deitado, na régua da casa (ver `BASE_CSS`). */
export const CORPO =
  "min(calc(var(--base) * var(--d-hero-escala)), calc(var(--largura, 100cqi) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga))))";

/**
 * O que toda abertura nova tem em comum no celular: os botões um embaixo do
 * outro, à esquerda e mais estreitos do que a distância até o botão de
 * WhatsApp; o texto corrido depois deles, porque cabe em qualquer lugar.
 */
export const abertura = (ids: readonly string[]) => `
.bb[data-cp] { --pe: 4.9rem; --zap: 10.6rem; }
.bb[data-cp][data-bb-sem-zap] { --pe: 1.75rem; --zap: 0rem; }
@media (max-width: 63.99rem) {
${formatos(
  "hero",
  ids,
  `
& .bb-acoes { flex-direction: column; flex-wrap: nowrap; align-items: flex-start; gap: .3rem; margin: 0; }
& .bb-acoes > * { max-width: calc(100vw - var(--goteira) - var(--zap)); }
& .bb-hero-p { order: 1; }`,
)}
}
@media (min-width: 64rem) { .bb[data-cp] { --pe: 3rem; } }
/* O fio da moldura fica dentro da foto: por cima da tira ou da etiqueta, ele riscaria o nome. */
.bb[data-cp] .bb-quadro { isolation: isolate; }
`;

/** Menu e cidade por cima de foto: precisam de fundo próprio. */
export const TOPO_NA_FOTO = `
& .bb-topo { inset-inline: 0; }
& .bb-topo :is(.bb-topo-cidade, .bb-menu > summary) { padding-inline: 1.1rem; background: var(--d-bg); color: var(--d-text); }
& .bb-topo .bb-topo-cidade { display: flex; align-items: center; min-height: 2.75rem; }
`;
