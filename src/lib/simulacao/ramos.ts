import { normalizar } from "./atendente/texto";
import type { AvisoPronto } from "./falas/gestor";

/**
 * O QUE CADA RAMO FAZ NO PRÓPRIO SITE (aba "Site" do painel). Fica ao lado de
 * ./nichos.ts e segue a mesma regra: a chave é o nicho da skin, skin nova de
 * ramo listado nasce pronta, e ramo que não está aqui usa RAMO_PADRAO. Só
 * dados: o texto de cada chave mora em ./falas/gestor.ts, nas sete línguas.
 */

/** O que o botão "Novo…" cria. */
export type TipoDeNovo = "corte" | "trabalho" | "item" | "foto" | "carro" | "estoque" | "imovel" | "comunicado";

/** Por que um item não pode ser escolhido agora. Todas seguem o caminho do "vendido". */
export const MARCAS = ["vendido", "alugado", "indisponivel", "acabou"] as const;
export type Marca = (typeof MARCAS)[number];

/** Preço novo com o antigo riscado: muda o nome, a regra é uma só. */
export type Oferta = "promocao" | "condicao" | "baixou";

export type FuncaoDoRamo =
  /** Um profissional não atende hoje. Só onde a demo tem profissionais. */
  | "folga"
  /** A agenda do mês fechada: só se marca a partir do mês que vem. */
  | "agendaDoMes"
  /** Desenho pronto, à espera de dono. */
  | "disponivel"
  /** "Pedidos saindo em 40 min". */
  | "espera"
  /** A foto do pet, ou do carro, chega na conversa do cliente. */
  | "pronto"
  /** Duas fotos lado a lado, no lugar de uma. */
  | "antesDepois"
  /** Um assunto e uma data, no alto do site. */
  | "prazo"
  /** Hoje o horário é outro. */
  | "horario";

export interface Ramo {
  novo: TipoDeNovo;
  /** `sempre`: o item não entra sem preço. Ausente: nem se pergunta. */
  preco?: "sempre" | "opcional";
  /** O item novo se marca, se pede, se negocia? `comPreco`: só se tiver preço. */
  escolhe: "sempre" | "comPreco" | "nunca";
  marcas: readonly Marca[];
  oferta?: Oferta;
  /** Três avisos prontos: chaves de `falas.gestor.avisos`. */
  avisos: readonly [AvisoPronto, AvisoPronto, AvisoPronto];
  funcoes: readonly FuncaoDoRamo[];
}

export const RAMO_PADRAO: Ramo = {
  novo: "trabalho",
  preco: "opcional",
  escolhe: "sempre",
  marcas: ["indisponivel"],
  oferta: "condicao",
  avisos: ["fecha16", "abriuHoje", "feriado"],
  funcoes: [],
};

const BELEZA: Ramo = { ...RAMO_PADRAO, avisos: ["abriuHoje", "fimDeSemana", "fecha16"] };

/** Atende por assunto: nada aqui pode falar de preço, promoção ou desconto. */
const POR_ASSUNTO: Ramo = {
  novo: "comunicado",
  escolhe: "nunca",
  marcas: [],
  avisos: ["soVideo", "voltaSegunda", "recesso"],
  funcoes: ["prazo", "horario"],
};

const POR_RAMO: Record<string, Ramo> = {
  barbearia: {
    novo: "corte",
    preco: "sempre",
    escolhe: "sempre",
    marcas: ["indisponivel"],
    avisos: ["abriuHoje", "semHora", "fecha16"],
    funcoes: ["folga"],
  },
  tatuagem: {
    novo: "trabalho",
    preco: "opcional",
    escolhe: "sempre",
    marcas: ["indisponivel"],
    avisos: ["abriuSemana", "desenhoPronto", "fecha16"],
    funcoes: ["disponivel", "agendaDoMes"],
  },
  lancheria: {
    novo: "item",
    preco: "sempre",
    escolhe: "sempre",
    marcas: ["acabou"],
    oferta: "promocao",
    avisos: ["lancheNovo", "meiaNoite", "cozinha23"],
    funcoes: ["espera"],
  },
  petshop: {
    novo: "foto",
    escolhe: "nunca",
    marcas: ["indisponivel"],
    avisos: ["banhoTarde", "levaTraz", "fecha16"],
    funcoes: ["pronto"],
  },
  estetica: BELEZA,
  salao: BELEZA,
  "estetica automotiva": {
    novo: "carro",
    preco: "opcional",
    // O carro da foto não é um serviço: com preço, é o que foi feito nele.
    escolhe: "comPreco",
    marcas: ["indisponivel"],
    avisos: ["vagaLavagem", "chuva", "fecha16"],
    funcoes: ["antesDepois", "pronto"],
  },
  multimarcas: {
    novo: "estoque",
    preco: "sempre",
    escolhe: "sempre",
    marcas: ["vendido"],
    oferta: "baixou",
    avisos: ["chegouCarro", "testDrive", "ate19"],
    funcoes: [],
  },
  imobiliaria: {
    novo: "imovel",
    preco: "sempre",
    escolhe: "sempre",
    marcas: ["vendido", "alugado"],
    oferta: "baixou",
    avisos: ["entrouImovel", "plantao", "visitas"],
    funcoes: [],
  },
  advocacia: POR_ASSUNTO,
  contabilidade: POR_ASSUNTO,
  psicologia: { ...POR_ASSUNTO, funcoes: ["horario"] },
};

export function ramoDoNicho(nicho: string): Ramo {
  const chave = normalizar(nicho);
  return Object.hasOwn(POR_RAMO, chave) ? POR_RAMO[chave] : RAMO_PADRAO;
}

export const RAMOS_LISTADOS = Object.keys(POR_RAMO);
