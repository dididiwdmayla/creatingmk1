import { contrasteWcag, HEX_RE, inkPara } from "@/lib/demos/contraste";
import type { Alinhamento, Animacao, Densidade, Theme } from "@/lib/demos/types";

/**
 * A APARÊNCIA DA FOLHA E DO PAINEL, tirada do tema ativo do site: o plano, a
 * superfície, o destaque, as três famílias e o raio são os da página, para a
 * camada parecer parte dela em qualquer skin — inclusive as que ainda não
 * existem.
 *
 * As paletas foram calibradas para as composições de cada skin, não para
 * uma lista de botões: há texto suave que só passa em cima do fundo certo,
 * destaque quase da cor do plano (tatuagem, vinho sobre preto) e plano de
 * cor forte (mostarda, rosa, verde-água). Por isso toda cor que carrega
 * texto passa por `ajustar`: anda em direção ao texto só o necessário para
 * bater AA. Quando a cor do tema já passa, sai intacta.
 */

/** AA para texto comum; o mesmo número que o resto da Forja usa. */
const AA = 4.5;
/** Mínimo para enxergar o contorno de um controle. */
const CONTORNO = 3;

export interface AparenciaSimulacao {
  cores: {
    fundo: string;
    texto: string;
    suave: string;
    borda: string;
    /** Destaque legível como TEXTO sobre `fundo`. */
    acento: string;
    cartao: string;
    textoCartao: string;
    suaveCartao: string;
    bordaCartao: string;
    acentoCartao: string;
    /** Preenchimento do botão principal, e a tinta sobre ele. */
    destaque: string;
    tinta: string;
    /** Contorno do botão principal: some quando o preenchimento já se destaca. */
    contorno: string;
    /** As três cores de assinatura do tema, para a tarja do topo. */
    tarja: [string, string, string];
  };
  fontes: { titulo: string; corpo: string; medida: string };
  /** Entre-letras do título, do próprio tema (`em`). */
  espacamento: number;
  /**
   * Peso do título. O tema não o declara (cada skin o fixa no próprio CSS),
   * mas a família diz: letra sem serifa só vira título em peso alto; serifada
   * de corte único já nasce pronta. O navegador nunca inventa o negrito.
   */
  pesoTitulo: 400 | 700;
  raio: string;
  escuro: boolean;
  animacao: Animacao;
  /**
   * O DESENHO, não só a cor: canto vivo vira lista de fios, canto redondo
   * vira cartão e pílula; tema marcante ganha o topo em bloco de cor.
   */
  forma: "reta" | "suave" | "redonda";
  topo: "bloco" | "plano";
  alinhamento: Alinhamento;
  densidade: Densidade;
}

type Rgb = [number, number, number];

function rgbDe(hex: string): Rgb {
  const puro = hex.slice(1);
  const cheio = puro.length === 3 ? puro.replace(/./g, "$&$&") : puro;
  return [0, 2, 4].map((i) => parseInt(cheio.slice(i, i + 2), 16)) as Rgb;
}

/** `quanto` de `b` por cima de `a` (0 a 1), em #rrggbb. */
export function misturar(a: string, b: string, quanto: number): string {
  const [ca, cb] = [rgbDe(a), rgbDe(b)];
  return `#${ca
    .map((v, i) => Math.round(v + (cb[i] - v) * quanto).toString(16).padStart(2, "0"))
    .join("")}`;
}

const RGBA_RE = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+))?\s*\)$/;

/** Cor do tema como ela aparece DE FATO sobre um plano (a transparência resolvida). */
export function opaca(cor: string, sobre: string, reserva: string): string {
  if (HEX_RE.test(cor)) return misturar(cor, cor, 0);
  const m = RGBA_RE.exec(cor);
  if (!m) return reserva;
  const hex = `#${[m[1], m[2], m[3]].map((v) => Number(v).toString(16).padStart(2, "0")).join("")}`;
  return misturar(sobre, hex, m[4] === undefined ? 1 : Number(m[4]));
}

/** A menor mudança em direção a `rumo` que faz `cor` bater `minimo` sobre `plano`. */
function ajustar(cor: string, plano: string, rumo: string, minimo: number): string {
  for (let passo = 0; passo <= 20; passo += 1) {
    const candidata = misturar(cor, rumo, passo / 20);
    if (contrasteWcag(candidata, plano) >= minimo) return candidata;
  }
  return inkPara(plano);
}

/**
 * O botão principal: o destaque com a tinta do tema. Há destaque de meio-tom
 * (terracota, vermelho-tomate) em que a tinta do site fica pouco abaixo de
 * AA — grande no botão da skin, pequena demais aqui. Nesses, quem cede é o
 * preenchimento, um passo para longe da tinta: a cor continua a mesma marca.
 */
function botao(cor: string, tintaDoTema: string): { destaque: string; tinta: string } {
  const daMarca = opaca(tintaDoTema, cor, inkPara(cor));
  const tinta = contrasteWcag(daMarca, cor) >= CONTORNO ? daMarca : inkPara(cor);
  return { destaque: ajustar(cor, tinta, inkPara(tinta), AA), tinta };
}

export function aparenciaDoTema(theme: Theme): AparenciaSimulacao {
  const { paleta } = theme;
  const fundo = opaca(paleta.fundo, "#ffffff", "#ffffff");
  const cartao = opaca(paleta.fundoElevado, fundo, fundo);
  const { destaque, tinta } = botao(opaca(paleta.destaque, fundo, inkPara(fundo)), paleta.destaqueInk);

  const planos = (plano: string) => {
    const texto = ajustar(opaca(paleta.texto, plano, inkPara(plano)), plano, inkPara(plano), AA);
    return {
      texto,
      suave: ajustar(opaca(paleta.textoSuave, plano, texto), plano, texto, AA),
      borda: ajustar(opaca(paleta.borda, plano, texto), plano, texto, 1.35),
      acento: ajustar(destaque, plano, texto, AA),
    };
  };
  const titulo = theme.heroTitulo.fonte || theme.fontes.display;
  const base = planos(fundo);
  const elevado = planos(cartao);

  return {
    cores: {
      fundo,
      ...base,
      cartao,
      textoCartao: elevado.texto,
      suaveCartao: elevado.suave,
      bordaCartao: elevado.borda,
      acentoCartao: elevado.acento,
      destaque,
      tinta,
      contorno:
        contrasteWcag(destaque, fundo) >= CONTORNO && contrasteWcag(destaque, cartao) >= CONTORNO
          ? destaque
          : ajustar(destaque, fundo, base.texto, CONTORNO),
      tarja: [
        destaque,
        opaca(paleta.acentoSecundario, fundo, destaque),
        opaca(paleta.acentoTerciario, fundo, destaque),
      ],
    },
    fontes: {
      titulo,
      corpo: theme.fontes.corpo,
      medida: theme.fontes.mono,
    },
    espacamento: theme.heroTitulo.espacamento ?? 0,
    pesoTitulo: theme.lancheria || titulo.trim().endsWith("sans-serif") ? 700 : 400,
    raio: theme.raio,
    escuro: contrasteWcag(fundo, "#ffffff") > contrasteWcag(fundo, "#000000"),
    animacao: theme.animacao,
    forma: forma(theme.raio),
    topo: theme.animacao === "marcante" ? "bloco" : "plano",
    alinhamento: theme.heroTitulo.alinhamento,
    densidade: theme.densidade,
  };
}

function forma(raio: string): AparenciaSimulacao["forma"] {
  const px = (Number.parseFloat(raio) || 0) * (raio.trim().endsWith("rem") ? 16 : 1);
  return px <= 2 ? "reta" : px < 14 ? "suave" : "redonda";
}
