import type { Alinhamento } from "../types";

/**
 * Composição de uma demo: o arranjo próprio dela. Três partes — o FORMATO de
 * cada seção, o ACABAMENTO repetido da abertura ao rodapé e a ORDEM — mais a
 * DIREÇÃO, que é o único ajuste de gosto. Ver "Composição" em ARCHITECTURE.md.
 *
 * Este módulo é puro: sem relógio, sem `Math.random`, sem banco. Quem chama
 * traz a semente, os fatos do comércio e o histórico.
 */

export const DIRECOES = ["sobria", "equilibrada", "marcante"] as const;
export type Direcao = (typeof DIRECOES)[number];
export const DIRECAO_PADRAO: Direcao = "equilibrada";
export const NOME_DIRECAO: Record<Direcao, string> = {
  sobria: "Sóbria",
  equilibrada: "Equilibrada",
  marcante: "Marcante",
};

export const EIXOS_ACABAMENTO = ["canto", "divisoria", "rotulo", "botao", "moldura"] as const;
export type EixoAcabamento = (typeof EIXOS_ACABAMENTO)[number];
export const NOME_EIXO: Record<EixoAcabamento, string> = {
  canto: "Canto",
  divisoria: "Divisória",
  rotulo: "Rótulo de seção",
  botao: "Botão",
  moldura: "Moldura de foto",
};

/** Os vocabulários do acabamento. A skin escolhe quais aceita e escreve cada um na matéria dela. */
export const VALORES_ACABAMENTO = {
  canto: ["reto", "suave", "redondo"],
  divisoria: ["fio", "traco", "faixa", "nenhuma"],
  rotulo: ["numerado", "capsula", "italico", "traco"],
  botao: ["cheio", "contorno", "sublinhado"],
  moldura: ["nenhuma", "arco", "fio", "sangrada"],
} as const satisfies Record<EixoAcabamento, readonly string[]>;
export const NOME_VALOR: Record<EixoAcabamento, Record<string, string>> = {
  canto: { reto: "Reto", suave: "Suave", redondo: "Redondo" },
  divisoria: {
    fio: "Fio",
    traco: "Traço curto e grosso",
    faixa: "Faixa de fundo alternado",
    nenhuma: "Nenhuma",
  },
  rotulo: { numerado: "Numerado", capsula: "Cápsula", italico: "Itálico", traco: "Traço" },
  botao: { cheio: "Cheio", contorno: "Contorno", sublinhado: "Sublinhado" },
  moldura: { nenhuma: "Nenhuma", arco: "Arco", fio: "Fio deslocado", sangrada: "Sangrada" },
};

/** Valor ausente num eixo = o acabamento que a personalidade já tem. */
export type Acabamento = Partial<Record<EixoAcabamento, string>>;

export type TipoFormato = "foto" | "lista" | "tabela" | "grade" | "texto" | "passos" | "citacao";
export type FundoFormato = "pagina" | "alto" | "cor";
export type OrientacaoFoto = "pe" | "deitada" | "quadrada";

/**
 * O que no comércio faz um formato cair bem. Cada sinal vale na nota e vira
 * a segunda metade da frase de "Por que ficou assim".
 */
export type Sinal =
  | "muitos-itens"
  | "poucos-itens"
  | "com-preco"
  | "sem-preco"
  | "nomes-curtos"
  | "nomes-longos"
  | "com-descricao"
  | "foto-propria"
  | "sem-foto";

export interface PedeFormato {
  /** Itens da lista que a seção mostra. */
  itens?: { min?: number; max?: number };
  /** Quantos itens precisam ter preço (a régua não existe sem ele). */
  precos?: number;
  /** Tamanho máximo, em letras, do maior nome (na abertura, o do negócio). */
  nomeMax?: number;
  /**
   * Espaços de foto do formato. `moldura` é a forma do recorte; `exige` diz
   * que o formato não se sustenta sem foto do próprio comércio.
   */
  fotos?: Record<string, { moldura: OrientacaoFoto; exige?: boolean }>;
}

export interface FormatoSecao {
  id: string;
  /** Nome em português de gente: "Lista", "Tabela", "Títulos grandes". */
  nome: string;
  /** Como a frase o descreve, depois do nome da seção: "em lista". */
  como: string;
  tipo: TipoFormato;
  /** 1 discreto, 2 normal, 3 ponto alto. */
  peso: 1 | 2 | 3;
  fundo: FundoFormato;
  eixo: Alinhamento;
  /** Muita coisa por tela: a seção seguinte precisa respirar. */
  densa?: boolean;
  pede?: PedeFormato;
  combina?: readonly Sinal[];
  /** Espaços de imagem que este formato não mostra (ver `SkinVariante.imagensOcultas`). */
  semImagens?: Record<string, "nenhum" | "so-titulo">;
  /** Fonte extra de que o formato precisa (ver `SkinDefinition.fontesVariante`). */
  fonte?: string;
  /** Personalidades em que o formato existe. Ausente = todas. */
  de?: readonly string[];
  /** Personalidade → por que está reprovado nela. */
  reprovado?: Record<string, string>;
  /** Direções em que o motor o usa. Ausente = todas. */
  direcoes?: readonly Direcao[];
  /** Saiu do registro. Fica na lista só para os códigos antigos não mudarem de lugar. */
  aposentado?: true;
}

export interface ValorAcabamento {
  id: string;
  /** O que ele é na matéria desta skin ("cartão de papel com canto de 3 px"). */
  descricao: string;
  /** Fonte extra de que o valor precisa (o itálico verdadeiro da família, por exemplo). */
  fonte?: string;
  reprovado?: Record<string, string>;
  direcoes?: readonly Direcao[];
  /** Personalidade → lado do título na abertura que não é centralizada, neste valor. */
  ladoDaAbertura?: Record<string, "direita">;
}

export interface SecaoComposicao {
  /** De onde saem os itens. Padrão: `secoes[id].itens`. */
  lista?: "servicos" | "depoimentos" | "itens";
  /** Sem item nenhum, a skin não desenha a seção. */
  someVazia?: boolean;
  /** Espaços de foto da seção (para "foto-propria"/"sem-foto"). */
  fotos?: readonly string[];
  /** Nome na frase, quando o do registro não serve ("Áreas de atuação"). */
  nome?: string;
  /** Concordância do número: "são duas". */
  feminino?: boolean;
  formatos: readonly FormatoSecao[];
}

/** Pares que a medição reprovou juntos. Chave: id da seção ou `acabamento.<eixo>`. */
export interface ParReprovado {
  quando: Record<string, string>;
  /** Só nestas personalidades. Ausente = todas. */
  em?: readonly string[];
  motivo: string;
}

/** Tamanho de cada lista quando esta versão do código nasceu. As listas só crescem no fim. */
export interface VersaoCodigo {
  formatos: Record<string, number>;
  acabamento: Partial<Record<EixoAcabamento, number>>;
  ordens: number;
}

/** [altura fixa, altura por item], em px a 390 de largura. */
export type AlturaFormato = readonly [base: number, porItem: number];
/** personalidade → seção → formato. Gerado por `scripts/medir-composicao.mjs`. */
export type TabelaAlturas = Record<string, Record<string, Record<string, AlturaFormato>>>;

/** A declaração de uma skin (`SkinDefinition.composicao`). */
export interface ComposicaoDaSkin {
  direcoes: readonly Direcao[];
  secoes: Record<string, SecaoComposicao>;
  /** Personalidade → seção → formato de hoje. */
  original: Record<string, Record<string, string>>;
  acabamento: Partial<Record<EixoAcabamento, readonly ValorAcabamento[]>>;
  /** Ordens aprovadas, sem a abertura. A primeira de cada personalidade é a dela. */
  ordens: readonly (readonly string[])[];
  /** Personalidade → índice em `ordens` da ordem de hoje. */
  ordemOriginal: Record<string, number>;
  papeis?: { prova?: readonly string[]; preco?: readonly string[] };
  reprovadas?: readonly ParReprovado[];
  alturas?: TabelaAlturas;
  codigo: { prefixo: string; versoes: readonly VersaoCodigo[] };
}

export const VERSAO_COMPOSICAO = 1;

/** O que se grava em `LeadDemo.composicao`: sempre o resultado, nunca só a semente. */
export interface Composicao {
  versao: number;
  semente: string;
  direcao: Direcao;
  formatos: Record<string, string>;
  acabamento: Acabamento;
  /** Ordem das seções, sem a abertura. */
  ordem: string[];
  /** Seções que "Outra combinação" não troca. */
  travas?: string[];
}

/** O que a skin lê: `Theme.composicao`. Só existe quando a demo tem composição. */
export interface ComposicaoNoTema {
  formatos: Record<string, string>;
  acabamento: Acabamento;
}

/** Fatos do comércio que pesam no arranjo. Saem do conteúdo montado (ver `./fatos.ts`). */
export interface Fatos {
  nome: string;
  secoes: Record<string, FatosSecao>;
  fotos: Record<string, { propria: boolean; orientacao?: OrientacaoFoto }>;
  /** Seções que aparecem na página, fora a abertura. */
  visiveis: readonly string[];
  /** Ordem arrumada à mão na aba Estrutura. Vence a do motor. */
  ordemDaPessoa?: readonly string[];
}

export interface FatosSecao {
  itens: number;
  /** Letras do maior nome de item. */
  nomeMax: number;
  comPreco: number;
  comDescricao: number;
}

/** Impressão digital: o que a novidade compara. */
export interface Impressao {
  personalidade: string;
  formatos: Record<string, string>;
  acabamento: Acabamento;
  /** "seção:formato" do ponto alto, ou vazio. */
  alto: string;
  /** As duas seções depois da abertura: com ela, o que se vê primeiro. */
  rosto?: string[];
}
