import type { DemoData, DemoSecao, SkinVariante, TatuagemComposicao } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { TATUAGEM_EXEMPLO } from "./exemplo";
import { TATUAGEM_SECOES } from "./secoes";
import { TATUAGEM_THEME_PRESETS } from "./themes";

/**
 * As quatro VARIANTES da `tatuagem-editorial`: quatro objetos do mundo do
 * tatuador, não quatro paletas. O contrato é um só (seções, slots, arquivo
 * padrão e quantidade de itens); a marcação e a folha são de cada uma.
 *
 * Os ids antigos (`sangue`, `vesperal`, `cripta`, `marfim`) continuam
 * gravados em demo publicada e são lidos por `themeAliases` no registro.
 */
interface Declaracao {
  id: TatuagemComposicao["identidade"];
  nome: string;
  descricao: string;
  fundo: "claro" | "escuro";
  /** Permutação dos ids de TATUAGEM_SECOES (ver VarianteArranjo). */
  ordem: string[];
  slogan: string;
  textos: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: Declaracao[] = [
  {
    id: "vitral",
    nome: "Vitral",
    descricao:
      "Página inteira em vidro vermelho e chumbo, com o nome aceso no centro da janela. Para quem trata a tatuagem como peça de devoção.",
    fundo: "escuro",
    ordem: ["hero", "portfolio", "sobre", "investimento", "processo", "statement", "cuidados", "depoimentos", "marquee", "contato"],
    slogan: "A luz passa, o desenho fica.",
    textos: {},
  },
  {
    id: "decalque",
    nome: "Decalque",
    descricao:
      "O nome riscado em roxo na folha de transferência, com serpente em traço de estêncil, e os preços em folhas soltas do tamanho da tatuagem. Para quem gosta de mostrar o desenho antes da agulha.",
    fundo: "escuro",
    ordem: ["hero", "investimento", "processo", "portfolio", "marquee", "sobre", "cuidados", "depoimentos", "statement", "contato"],
    slogan: "Primeiro no papel, depois em você.",
    textos: {
      sobre: { titulo: "O traço nasce no papel" },
      statement: { texto: "O papel sai. O risco fica." },
      portfolio: { titulo: "Na mesa de luz" },
      investimento: { titulo: "Do tamanho da ideia" },
      processo: { titulo: "Quatro folhas até a pele" },
      cuidados: { titulo: "Depois que o papel sai" },
      contato: { titulo: "Rabisque para a gente" },
    },
  },
  {
    id: "botica",
    nome: "Botica",
    descricao:
      "O nome no rótulo de um frasco de veneno, em verde, com o preço de cada serviço no nível do líquido. Para quem gosta de sombrio com humor seco.",
    fundo: "claro",
    ordem: ["hero", "statement", "investimento", "portfolio", "sobre", "marquee", "processo", "cuidados", "depoimentos", "contato"],
    slogan: "Uso externo. Efeito permanente.",
    textos: {
      sobre: { titulo: "Quem prepara a dose" },
      statement: { texto: "Tinta é veneno na dose certa." },
      portfolio: { titulo: "Conservados na prateleira" },
      investimento: { titulo: "Quanto vai no frasco" },
      processo: { titulo: "Modo de preparo" },
      cuidados: { titulo: "Bula: os primeiros dias" },
      contato: { titulo: "Peça a sua receita" },
    },
  },
  {
    id: "xilogravura",
    nome: "Xilogravura",
    descricao:
      "O nome talhado em madeira, impresso em preto sobre cinza de osso, e a lista de preços em cartaz de tipo móvel. Para quem vive de contraste e traço pesado.",
    fundo: "claro",
    ordem: ["hero", "marquee", "portfolio", "investimento", "statement", "sobre", "processo", "cuidados", "depoimentos", "contato"],
    slogan: "Risco fundo não apaga.",
    textos: {
      sobre: { titulo: "Cada corte tem motivo" },
      statement: { texto: "Pele é madeira de uma tiragem só." },
      portfolio: { titulo: "Provas de tinta" },
      investimento: { titulo: "Tabela de preços" },
      processo: { titulo: "Do bloco à prova" },
      cuidados: { titulo: "Deixe a tinta secar" },
      contato: { titulo: "Mande o seu risco" },
    },
  },
];

export const TATUAGEM_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) => {
  const preset = TATUAGEM_THEME_PRESETS.find((t) => t.id === d.id)!;
  const exemplo: DemoData = {
    ...TATUAGEM_EXEMPLO,
    slogan: d.slogan,
    secoes: Object.fromEntries(
      Object.entries(TATUAGEM_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos[id] }]),
    ),
  };
  return criarVariante(
    {
      id: d.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: { ...preset, tatuagem: { identidade: d.id } },
      exemplo,
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/tatuagem/${d.id}.jpg`,
    },
    TATUAGEM_SECOES,
  );
});
