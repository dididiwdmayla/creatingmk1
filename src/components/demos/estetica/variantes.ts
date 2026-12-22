import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { ESTETICA_EXEMPLO } from "./exemplo";
import { ESTETICA_SECOES } from "./secoes";
import { DIA } from "./themes";

/**
 * As variantes da `estetica-estudio-nove`: quatro negócios, não quatro cores.
 * Paleta e fonte moram em ./themes.ts e o desenho em ./desenhos/; aqui ficam
 * a ordem das seções e a cópia própria, por cima do exemplo base.
 *
 * A quantidade de itens por seção e os slots são os MESMOS em todas, por
 * contrato. A cópia obedece às regras de ./exemplo.ts.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: DIA,
    nome: "Dia — Bancada em Papel Pautado",
    descricao:
      "Papel pautado, instrumento medido e âmbar. Fichas de serviço em grade, faixa de higiene logo na abertura. Conversão fiel do material bruto; é o default.",
    fundo: "claro",
    ordem: ["hero", "credenciais", "servicos", "unhas", "protocolo", "galeria", "equipe", "precos", "duvidas", "contato"],
  },
];

export const ESTETICA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...ESTETICA_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        secoes: Object.fromEntries(
          Object.entries(ESTETICA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/estetica/${d.theme.id}.jpg`,
    },
    ESTETICA_SECOES,
  ),
);
