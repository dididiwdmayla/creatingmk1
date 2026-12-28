/**
 * As abas do editor de demo, na ordem da tela. O editor desenha esta lista, e o
 * manual a lê (`lib/manual/textos/editor.ts`).
 *
 * `capturas` só existe na demo AVULSA: a de lead já tem a seção de capturas na
 * ficha, que é de onde o operador trabalha; a avulsa não tem ficha, e o editor
 * é o único lugar dela.
 */
export const ABAS_EDITOR = [
  { id: "conteudo", rotulo: "Conteúdo", soAvulsa: false },
  { id: "imagens", rotulo: "Imagens", soAvulsa: false },
  { id: "tema", rotulo: "Tema", soAvulsa: false },
  { id: "estrutura", rotulo: "Estrutura", soAvulsa: false },
  { id: "simulacao", rotulo: "Simulação", soAvulsa: false },
  { id: "capturas", rotulo: "Capturas", soAvulsa: true },
] as const;

export type AbaEditor = (typeof ABAS_EDITOR)[number]["id"];
