import { contrasteWcag, HEX_RE, inkPara, luminancia } from "./contraste";
import type { CorSiteDoTema, Theme, ThemePaleta } from "./types";

/**
 * COR DO SITE: leva o mundo inteiro de uma personalidade (fundo, cartões,
 * bordas, texto, botões e desenhos) para a família de UMA cor escolhida, a do
 * letreiro do comércio. Ver "Cor do site" em ARCHITECTURE.md.
 *
 * Existe uma cor que MANDA em cada personalidade, a `dona`: o fundo, quando é
 * colorido; senão, o destaque. A diferença de matiz entre ela e a escolhida é
 * aplicada em todas as outras, e por isso a combinação continua funcionando:
 * a relação entre as cores não muda, claro continua claro e escuro, escuro.
 *
 * As contas são em OKLCH (claridade percebida, croma, matiz). Módulo puro:
 * entra em componente de cliente sem arrastar registro nenhum.
 */

/** [claridade 0 a 1, croma, matiz em radianos]. */
export type Lch = [number, number, number];

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gama = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function paraLch(hex: string): Lch {
  const puro = hex.slice(1);
  const h = puro.length === 3 ? puro.replace(/./g, "$&$&") : puro;
  const [r, g, b] = [0, 2, 4].map((i) => linear(parseInt(h.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}

function paraRgbLinear([L, C, H]: Lch): number[] {
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** Cor fora da tela perde croma até caber: matiz e claridade não mudam. */
export function paraHex([claridade, croma, H]: Lch): string {
  const L = Math.min(1, Math.max(0, claridade));
  let c = croma;
  for (let i = 0; i < 40 && paraRgbLinear([L, c, H]).some((v) => v < -0.0005 || v > 1.0005); i++) c *= 0.93;
  return `#${paraRgbLinear([L, c, H])
    .map((v) => Math.round(255 * gama(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * A mesma cor com outro croma e matiz, na LUMINÂNCIA pedida. É o que mantém o
 * contraste WCAG de qualquer par de cores igual ao do desenho original, também
 * nas cores escritas na folha, que teste nenhum de paleta alcança: na mesma
 * claridade percebida, um azul e um amarelo diferem até 30% em luminância.
 */
function naLuminancia(luz: number, croma: number, H: number): string {
  let [de, ate] = [0, 1];
  for (let i = 0; i < 14; i++) {
    const meio = (de + ate) / 2;
    if (luminancia(paraHex([meio, croma, H])) < luz) de = meio;
    else ate = meio;
  }
  return paraHex([(de + ate) / 2, croma, H]);
}

/** Abaixo deste croma a cor é lida como branco, cinza ou preto. */
const NEUTRO = 0.03;
/** Croma a partir do qual uma cor já pode mandar na personalidade. */
const COLORIDO = 0.035;
/** Fundo com croma e claridade acima disto é VIVO (lona mostarda, verde-limão). */
const VIVO = { croma: 0.09, claridade: 0.5 };

/** Quanto do croma perde a cor que caiu no lado oposto da escolhida. */
const AMANSA = 0.6;
/** Distância entre dois matizes pelo lado mais curto, de 0 a π. */
const voltaCurta = (arco: number) => Math.abs(Math.atan2(Math.sin(arco), Math.cos(arco)));

const AA = 4.5;
/** Mínimo para o botão se destacar do fundo. */
const CONTORNO = 3;

const planosDe = (p: ThemePaleta) => [p.fundo, p.fundoAlt, p.fundoElevado];

type Pintor = (hex: string) => string;

/** A mesma tradução para todas as cores daquela personalidade. */
function criarPintor(p: ThemePaleta, cor: string): Pintor {
  const alvo = paraLch(cor);
  const fundo = paraLch(p.fundo);
  // Página preta e branca: manda o primeiro acento que tiver cor.
  const dona = [p.fundo, p.destaque, p.acentoSecundario, p.acentoTerciario]
    .map(paraLch)
    .find((c) => c[1] > COLORIDO);
  const mandaOFundo = fundo[1] > COLORIDO;
  const cinza = alvo[1] < NEUTRO;
  const giro = dona && !cinza ? alvo[2] - dona[2] : 0;
  // Branco, cinza e preto dão site neutro: força zero, nenhum matiz sobra.
  const forca = !dona || cinza ? 0 : Math.min(1.7, Math.max(0.35, alvo[1] / Math.max(0.05, dona[1])));
  // Fundo neutro: os outros planos da página acompanham ele, mesmo o cartão que
  // tem um resto de cor. Girado sozinho, viraria um verde-oliva na página vermelha.
  const planosNeutros = new Set(mandaOFundo ? [] : planosDe(p).map(cheia));
  const vivo = mandaOFundo && fundo[1] > VIVO.croma && fundo[0] > VIVO.claridade;

  const comClaridade = (passo: number): Pintor => (hex) => {
    const [L, C, H] = paraLch(hex);
    if (L > 0.998) return hex;
    // Branco, preto e cinza do desenho ganham só um sopro da cor escolhida.
    if (C < NEUTRO || (C < 2 * NEUTRO && planosNeutros.has(cheia(hex))))
      return naLuminancia(luminancia(hex), cinza ? 0 : Math.min(0.022, alvo[1] * (L > 0.93 ? 0.12 : 0.16)), alvo[2]);
    const longe = dona ? voltaCurta(H - dona[2]) : 0;
    // A segunda cor da personalidade gira junto e pode cair no lado oposto da
    // roda: roxo com amarelo, em vermelho, dava um ciano de neon. Quanto mais
    // longe da escolhida, mais calma ela fica.
    const calma = 1 - AMANSA * (longe / Math.PI) * Math.min(1, voltaCurta(giro));
    const croma = C * calma * (mandaOFundo && !vivo ? Math.min(forca, 1.25) : forca);
    const matiz = H + giro;
    if (passo && dona) {
      if (longe < 0.6 && Math.abs(L - fundo[0]) < 0.22) return paraHex([L + passo, croma, matiz]);
    }
    return naLuminancia(luminancia(hex), croma, matiz);
  };
  if (!vivo) return comClaridade(0);

  // Fundo vivo: a escolhida aparece o mais perto possível da exata, e as
  // vizinhas andam o mesmo tanto, enquanto o texto da página continuar lido.
  const exigido = Math.min(AA, contrasteWcag(p.texto, p.fundo));
  for (let t = 1; t > 0; t -= 0.05) {
    const pintar = comClaridade((alvo[0] - fundo[0]) * t);
    const planos = planosDe(p).map(pintar);
    const tintas = [p.texto, p.textoSuave].map(pintar);
    if (tintas.every((tinta) => planos.every((plano) => contrasteWcag(tinta, plano) >= exigido))) return pintar;
  }
  return comClaridade(0);
}

/** `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` (também `%23`, dentro de `url()`) e `rgb()`/`rgba()`. */
const COR_CSS_RE =
  /(#|%23)([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(\s*[,/]\s*[\d.]+%?)?\s*\)/g;

const canais = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const deCanais = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
const cheia = (hex: string) => (hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex).toLowerCase();

/**
 * Troca toda cor de um texto CSS (uma folha ou um valor só), preservando a
 * transparência. `fixas`: cores do OBJETO (metal, madeira, papel, vidro), que
 * não mudam com o letreiro.
 */
function pintarTexto(css: string, pintar: Pintor, fixas: readonly string[] = []): string {
  const prontas = new Map(fixas.map((hex) => [cheia(hex), cheia(hex)]));
  const trocar = (hex: string) => {
    const chave = cheia(hex);
    if (!prontas.has(chave)) prontas.set(chave, pintar(chave));
    return prontas.get(chave)!;
  };
  return css.replace(COR_CSS_RE, (tudo, cerca: string | undefined, digitos: string, r, g, b, alfa = "") => {
    if (cerca) {
      const corte = digitos.length < 5 ? 3 : 6;
      const transparencia = digitos.slice(corte);
      // `#0000` é "nada": não tem cor para mudar.
      if (/^0+$/.test(transparencia)) return tudo;
      const nova = trocar(`#${digitos.slice(0, corte)}`).slice(1);
      return cerca + nova + (corte === 3 ? transparencia + transparencia : transparencia);
    }
    const nova = canais(trocar(deCanais([r, g, b].map(Number))));
    return tudo.includes(",") ? `${tudo.slice(0, tudo.indexOf("("))}(${nova.join(", ")}${alfa})` : `rgb(${nova.join(" ")}${alfa})`;
  });
}

/** A cor como ela aparece sobre o plano, com a transparência resolvida. */
function sobre(cor: string, plano: string): string {
  if (HEX_RE.test(cor)) return cor;
  const [r, g, b, alfa = 1] = (cor.match(/[\d.]+/g) ?? []).map(Number);
  return deCanais(canais(cheia(plano)).map((v, i) => v + ([r, g, b][i] - v) * alfa));
}
const contraste = (tinta: string, plano: string) => contrasteWcag(sobre(tinta, plano), plano);

/** Um plano e o contraste que a tinta precisa ter com ele. */
type Exigencia = readonly [plano: string, minimo: number];

/** Clareia ou escurece até passar em todos os planos, para o lado que rende mais. */
function legivel(cor: string, exigencias: readonly Exigencia[], perdaDeCroma = 0.98): string {
  // Arredondar para 8 bits por canal já mexe na segunda casa do contraste.
  const folga = (c: string) => Math.min(...exigencias.map(([plano, minimo]) => (contraste(c, plano) + 0.02) / minimo));
  if (folga(cor) >= 1) return cor;
  const passo = folga("#ffffff") >= folga("#000000") ? 0.015 : -0.015;
  const [L, C, H] = paraLch(sobre(cor, exigencias[0][0]));
  let atual = cor;
  for (let i = 1; i <= 70 && folga(atual) < 1; i++)
    atual = paraHex([Math.min(1, Math.max(0, L + passo * i)), C * perdaDeCroma ** i, H]);
  return atual;
}

/** O que a tinta já conseguia naqueles planos, até o teto de AA. */
function exigenciasDe(tinta: string, antes: readonly string[], depois: readonly string[], teto = AA): Exigencia[] {
  return antes.map((plano, i) => [depois[i], Math.min(teto, contraste(tinta, plano))] as const);
}

/** A tinta da personalidade enquanto ela serve; senão preto ou branco. */
function tintaPara(destaque: string, preferida: string): string {
  return [preferida, inkPara(destaque)].find((t) => contrasteWcag(t, destaque) >= AA) ?? "#000000";
}

/**
 * Quem mostra a escolhida é o BOTÃO onde o fundo não pode: em fundo escuro ela
 * só aparece fechada (amarelo vira oliva) e em página branca, só como um
 * sopro. Em fundo colorido e claro quem a mostra é o fundo.
 */
function botaoMostra(p: ThemePaleta): boolean {
  const fundo = paraLch(p.fundo);
  return fundo[0] < VIVO.claridade || (fundo[1] <= COLORIDO && paraLch(p.destaque)[1] > COLORIDO);
}

/** O botão: a escolhida EXATA, andando só o que falta para se destacar, ou o giro. */
function destaqueNaCor(p: ThemePaleta, n: ThemePaleta, cor: string): string {
  const antes = planosDe(p);
  const planos = planosDe(n);
  const escuro = paraLch(p.fundo)[0] < VIVO.claridade;
  // Na lancheria calibrada o destaque também é a LETRA do preço.
  const minimo = p.quente ? AA : CONTORNO;
  const exigencias = escuro
    ? antes.map((plano, i) => [planos[i], Math.min(minimo, contraste(p.destaque, plano))] as const)
    : exigenciasDe(p.destaque, antes.slice(0, 1), planos);
  const girado = legivel(n.destaque, exigencias);
  // Preto, branco e cinza: a exata só quando ela já serve; clareá-la daria outro cinza.
  if (paraLch(cor)[1] < NEUTRO) return legivel(cor, exigencias) === cor ? cor : girado;
  return botaoMostra(p) ? legivel(cor, exigencias, 1) : girado;
}

/** A paleta da personalidade na família de `cor`. Claro segue claro, escuro segue escuro. */
export function pintarPaleta(p: ThemePaleta, cor: string): ThemePaleta {
  const pintar = criarPintor(p, cor);
  const n = Object.fromEntries(
    Object.entries(p).map(([papel, v]) => [papel, pintarTexto(v, pintar)]),
  ) as unknown as ThemePaleta;
  const [antes, planos] = [planosDe(p), planosDe(n)];

  n.texto = legivel(n.texto, exigenciasDe(p.texto, antes, planos));
  n.textoSuave = legivel(n.textoSuave, exigenciasDe(p.textoSuave, antes, planos));

  n.destaque = destaqueNaCor(p, n, cor);
  n.destaqueInk = tintaPara(n.destaque, n.destaqueInk);

  // Papéis da lancheria calibrada: `frio` é o texto suave e o segundo acento dela, `quente` o destaque.
  if (p.quente) n.quente = n.destaque;
  if (p.frio) n.frio = n.acentoSecundario = n.textoSuave;
  return n;
}

/**
 * O quanto a escolhida precisou andar para caber na personalidade, onde ela
 * mais aparece. `undefined`: saiu igual ou quase.
 */
export function ajusteDaCor(p: ThemePaleta, cor: string): "clara" | "fechada" | undefined {
  const n = pintarPaleta(p, cor);
  const [L, C] = paraLch(cor);
  const onde = C < NEUTRO ? [n.fundo, n.destaque] : [botaoMostra(p) ? n.destaque : n.fundo];
  const andou = onde.map((c) => paraLch(c)[0] - L).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  if (Math.abs(andou) < 0.1) return undefined;
  return andou > 0 ? "clara" : "fechada";
}

/**
 * O destaque quando ele é LETRA pequena. O botão só precisa de contorno (3:1),
 * mas algumas skins escrevem com a mesma cor: ali ela anda até 4,5:1, ou até o
 * que a personalidade já tinha. Sem cor do site, `undefined`: a folha usa o destaque.
 * `teto` maior é para a letra que fica sobre um plano ainda tingido por cima.
 */
export function destaqueDeTexto({ corSite, paleta }: Theme, teto = AA): string | undefined {
  if (!corSite) return undefined;
  const { origem } = corSite;
  return legivel(paleta.destaque, exigenciasDe(origem.destaque, planosDe(origem), planosDe(paleta), teto));
}

/** Abaixo disto o botão e o bloco em que ele está são lidos como uma cor só. */
const SEPARADOS = 1.5;

/**
 * Botão dentro de um bloco pintado com a cor do TEXTO (ou o contrário). Letreiro
 * preto ou azul-marinho deixa os dois quase iguais: aí o botão troca de lugar com
 * a tinta dele. Vai espalhado nas variáveis da skin; sem o caso, não emite nada.
 */
export function botaoNoBloco({ corSite, paleta }: Theme): Record<string, string> {
  if (!corSite || contrasteWcag(paleta.destaque, paleta.texto) >= SEPARADOS) return {};
  return { "--d-bloco-botao": paleta.destaqueInk, "--d-bloco-botao-ink": paleta.destaque };
}

const SEM_FIXAS: readonly string[] = [];
/** Folhas já pintadas. A chave leva a folha inteira; o teto segura a memória do servidor. */
const prontas = new Map<string, string>();
const TETO = 48;

/** A folha da skin na cor do site; sem cor escolhida, a mesma referência de sempre. */
export function folhaNaCor(
  css: string,
  corSite: CorSiteDoTema | undefined,
  fixas: readonly string[] = SEM_FIXAS,
): string {
  if (!corSite) return css;
  const chave = `${corSite.cor}|${Object.values(corSite.origem).join()}|${fixas.join()}|${css}`;
  const pronta = prontas.get(chave);
  if (pronta !== undefined) return pronta;
  const nova = pintarTexto(css, criarPintor(corSite.origem, corSite.cor), fixas);
  if (prontas.size >= TETO) prontas.delete(prontas.keys().next().value!);
  prontas.set(chave, nova);
  return nova;
}
