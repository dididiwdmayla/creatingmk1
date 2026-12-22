import {
  Archivo,
  Bebas_Neue,
  Bodoni_Moda,
  Cormorant_Garamond,
  Crimson_Pro,
  DM_Serif_Display,
  Fraunces,
  Fugaz_One,
  Hanken_Grotesk,
  IBM_Plex_Mono,
  Inter,
  Instrument_Sans,
  Instrument_Serif,
  JetBrains_Mono,
  Limelight,
  Oswald,
  Pirata_One,
  Playfair_Display,
  Source_Sans_3,
} from "next/font/google";

/**
 * Fontes SEMPRE presentes nos presets das skins de barbearia e tatuagem
 * (themes.ts de cada uma) — declaradas estaticamente (sem preload; download só quando usadas)
 * porque toda demo renderiza pelo menos uma delas, não importa o preset
 * escolhido. As demais fontes da lista curada (src/lib/demos/fontes.ts)
 * só existem para override opcional do editor e são carregadas sob
 * demanda (ver ./registry.ts).
 */

const bebas = Bebas_Neue({
  variable: "--font-demo-bebas",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

const inter = Inter({
  variable: "--font-demo-inter",
  subsets: ["latin"],
  preload: false,
});

const mono = JetBrains_Mono({
  variable: "--font-demo-mono",
  subsets: ["latin"],
  preload: false,
});

const crimson = Crimson_Pro({
  variable: "--font-demo-crimson",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-demo-cormorant",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

// Peso 900 itálico only — igual ao material bruto: um display serif bem
// pesado e inclinado, usado só na linha de abertura do hero.
const playfair = Playfair_Display({
  variable: "--font-demo-playfair",
  subsets: ["latin"],
  preload: false,
  weight: "900",
  style: "italic",
});

const limelight = Limelight({
  variable: "--font-demo-limelight",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

// Blackletter gótica da skin de tatuagem — wordmark, logo do header e
// assinatura do footer (única fonte "display" do material bruto).
const pirata = Pirata_One({
  variable: "--font-demo-pirata",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

// Display "poster" arredondada da skin de lancheria — logo do header, hero
// (contorno + drop-shadow) e assinatura do footer, igual ao material bruto
// (só existe peso 400 na família).
const fugaz = Fugaz_One({
  variable: "--font-demo-fugaz",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

// Serif variável (eixo óptico), compartilhada por duas skins: display do
// hero/headlines/logotipo do rodapé da barbearia2 (pesos 400/500, normal
// only) e da imobiliária (pesos 300/400/500/600 + itálico — o material
// bruto dela usa Fraunces variável ital,opsz,wght@0,9..144,300..700;1,
// 9..144,300..700, com itálico de verdade nos destaques do H1/citações e
// peso 300 nos números/preços; aproximamos para os cortes estáticos do
// next/font que cobrem esse intervalo, igual ao critério do peso 340→400
// já usado alhures neste arquivo).
const fraunces = Fraunces({
  variable: "--font-demo-fraunces",
  subsets: ["latin"],
  preload: false,
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

// Pesos 400/900, estilo normal only — igual ao material bruto (que também
// não carrega itálico real: o "font-light italic" do Manifesto usa itálico
// SINTÉTICO sobre a face normal, e peso 300 sem face própria cai no 400
// mais próximo, o mesmo comportamento que replicamos aqui). Var distinta
// da `--font-demo-playfair` da barbearia (essa é 900 itálico só).
const playfairBlack = Playfair_Display({
  variable: "--font-demo-playfair-black",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "900"],
});

// Dupla tipográfica da skin "Tatuagem Pigmento Vivo" (CROMA Tattoo Studio):
// DM Serif Display cobre títulos/citações/wordmark; Archivo cobre corpo,
// rótulos e preços — o material bruto não tem uma família monoespaçada
// separada, então `mono`/`destaque` reaproveitam a mesma Archivo (ver
// components/demos/tatuagem2/themes.ts).
const dmSerif = DM_Serif_Display({
  variable: "--font-demo-dm-serif",
  subsets: ["latin"],
  preload: false,
  weight: "400",
  style: ["normal", "italic"],
});

// Sans neutra compartilhada por duas skins: corpo de texto da barbearia2
// (Archivo 400/500, nunca itálico no material bruto dela) e corpo/rótulos/
// preços da "Tatuagem Pigmento Vivo" (400/500/600/700 + itálico — sem
// família monoespaçada separada lá, `mono`/`destaque` reaproveitam esta
// mesma fonte). Pesos e itálico somados cobrem os dois usos.
const archivo = Archivo({
  variable: "--font-demo-archivo",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// Sans neutra da skin de imobiliária — corpo de texto, nav, botões e
// etiquetas (o material bruto usa só "Hanken Grotesk" pro corpo inteiro,
// Fraunces cobre todo o display). Pesos 400/500/600/700, igual ao
// `@family=Hanken+Grotesk:wght@400;500;600;700` do original.
const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-demo-hanken",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600", "700"],
});

// Display dramática da skin "Multimarcas Vórtice" — títulos, wordmark e
// logo do preloader/rodapé. Pesos 700/800 normal only, igual ao material
// bruto (que não usa itálico nem os pesos 400/500/600/900 da família).
const bodoni = Bodoni_Moda({
  variable: "--font-demo-bodoni",
  subsets: ["latin"],
  preload: false,
  weight: ["700", "800"],
});

// Condensada tabular da mesma skin — preços, contadores e o velocímetro
// do preloader (font-variant-numeric: tabular-nums no material bruto).
// Promovida de dynamic/ pra core: é o papel `mono` FIXO do preset (não
// patchável via TemaPatch), então precisa estar sempre disponível — ver
// ARCHITECTURE.md "Padrão para adicionar uma nova skin". Continua na
// lista curada (fontes.ts) para quem quiser escolhê-la como display.
const oswald = Oswald({
  variable: "--font-demo-oswald",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600"],
});

// Dupla tipográfica da skin de petshop (Focinho Feliz): Instrument Serif
// cobre display/números/citações/flutuantes (o material bruto usa o
// itálico dela em quase todo destaque de marca); Instrument Sans cobre
// corpo, nav e botões — mesmo critério de reaproveitamento de
// mono/serif/decorativa/citacao/destaque já usado em lancheria/tatuagem2
// (não existe família separada pra preço ou logotipo no original).
const instrumentSerif = Instrument_Serif({
  variable: "--font-demo-instrument-serif",
  subsets: ["latin"],
  preload: false,
  weight: "400",
  style: ["normal", "italic"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-demo-instrument-sans",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

// Trio da skin "Advocacia Acervo". A Bodoni é a mesma família da
// multimarcas, no peso de LIVRO: var separada para não trocar a face que a
// multimarcas resolve hoje (mesmo motivo da playfair-black acima).
const bodoniLivro = Bodoni_Moda({
  variable: "--font-demo-bodoni-livro",
  subsets: ["latin"],
  preload: false,
  weight: "400",
});

// Sem `weight`: o corte estático desta família vem do Google numa URL com
// `&` (`/l/font?kit=…&skey=…`), que o Turbopack não resolve. A variável vem
// num .woff2 comum e cobre os dois pesos usados.
const sourceSans = Source_Sans_3({
  variable: "--font-demo-source-sans",
  subsets: ["latin"],
  preload: false,
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-demo-plex-mono",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500"],
});

/** Ids da lista curada (fontes.ts) já cobertos por este pacote estático. */
export const CORE_FONT_IDS: readonly string[] = [
  "bebas",
  "inter",
  "cormorant",
  "playfair",
  "limelight",
  "pirata",
  "fugaz",
  "dm-serif",
  "archivo",
  "fraunces",
  "hanken-grotesk",
  "oswald",
  "instrument-serif",
  "instrument-sans",
];

export const demoCoreFontsClassName = [
  bebas.variable,
  inter.variable,
  mono.variable,
  crimson.variable,
  cormorant.variable,
  playfair.variable,
  limelight.variable,
  pirata.variable,
  playfairBlack.variable,
  fugaz.variable,
  fraunces.variable,
  dmSerif.variable,
  archivo.variable,
  hankenGrotesk.variable,
  bodoni.variable,
  oswald.variable,
  instrumentSerif.variable,
  instrumentSans.variable,
  bodoniLivro.variable,
  sourceSans.variable,
  plexMono.variable,
].join(" ");
