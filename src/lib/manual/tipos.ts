/**
 * O manual (`/manual`) como dados: a página desenha estes blocos, e o texto
 * puro do botão "Copiar manual inteiro" sai dos mesmos. Nada existe só em um
 * dos dois.
 */

/** O que um botão causa além da tela. */
export const EFEITOS_DA_ACAO = {
  cota: "gasta cota",
  publica: "publica",
  status: "muda o status do lead",
  fila: "põe na fila de envio",
  semVolta: "não tem volta",
} as const;

export type EfeitoDaAcao = keyof typeof EFEITOS_DA_ACAO;

export interface Acao {
  /** O nome como está escrito na tela. O teste confere no código. */
  nome: string;
  faz: string;
  efeitos?: readonly EfeitoDaAcao[];
}

/** Uma tela, ou uma aba do editor. */
export interface Verbete {
  paraQue: string;
  acoes: readonly Acao[];
  /** Coisas que a pessoa precisa saber e que não são de um botão. */
  notas?: readonly string[];
  /** Arquivos onde os nomes de `acoes` aparecem. Só o teste usa. */
  fontes: readonly string[];
}

export interface Personalidade {
  nome: string;
  descricao?: string;
  fundo?: "claro" | "escuro";
  miniatura?: string;
}

export type Bloco =
  | { tipo: "texto"; texto: string }
  /** A publicação no ar (lib/versao.ts): linha discreta. */
  | { tipo: "versao"; texto: string }
  | { tipo: "titulo"; id: string; texto: string; nota?: string }
  | { tipo: "lista"; itens: string[]; numerada?: boolean }
  | { tipo: "acoes"; itens: readonly Acao[] }
  | { tipo: "personalidades"; itens: Personalidade[] }
  | {
      tipo: "mudancas";
      itens: { data: string; titulo: string; texto: string; href: string; capitulo: string; nova: boolean }[];
    };

export interface Capitulo {
  /** Também é a âncora: `/manual#telas`. */
  id: string;
  titulo: string;
  blocos: Bloco[];
}
