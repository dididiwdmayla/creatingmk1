import { SKUS, type Sku, type UsoUsuario } from "@/lib/costs";
import { formatDateShortSP, formatHoraSP } from "@/lib/format";
import { SKU_LABELS } from "@/lib/sku-labels";

import { EFEITOS_DA_ACAO, type Bloco } from "./tipos";

/** O uso do usuário logado, como `GET /api/cotas` devolve. */
export interface UsoDoManual {
  buscas: UsoUsuario;
  enriquecimentos: UsoUsuario;
  geracoesIA: UsoUsuario;
}

const TIPOS: ReadonlyArray<{ id: keyof UsoDoManual; nome: string; gasta: string }> = [
  {
    id: "buscas",
    nome: "Buscas",
    gasta: "O botão Buscar, em Leads. Cada página de resultado conta uma.",
  },
  {
    id: "enriquecimentos",
    nome: "Enriquecimentos",
    gasta: "Enriquecer, na ficha, e Buscar detalhes, na demo avulsa. Cada comércio conta um.",
  },
  {
    id: "geracoesIA",
    nome: "Gerações de IA",
    gasta: "Textos e tradução da demo, tradução das frases e a análise de um grupo de leads.",
  },
];

const JANELAS = [
  { id: "dia", nome: "Hoje" },
  { id: "semana", nome: "Nesta semana" },
  { id: "mes", nome: "Neste mês" },
] as const;

export function blocosDasCotas(uso: UsoDoManual, tetos: Record<Sku, number>): Bloco[] {
  return [
    {
      tipo: "texto",
      texto: `Só gasta o que tem a etiqueta "${EFEITOS_DA_ACAO.cota}" neste manual. Abrir telas, editar, salvar, gerar capturas e apresentar são de graça. Estes são os seus números:`,
    },
    ...TIPOS.flatMap(({ id, nome, gasta }): Bloco[] => [
      { tipo: "titulo", id: `cota-${id.toLowerCase()}`, texto: nome },
      { tipo: "texto", texto: gasta },
      {
        tipo: "lista",
        itens: JANELAS.map(({ id: janela, nome: quando }) => {
          const { usado, limite, resetaEm } = uso[id][janela];
          if (limite === undefined) return `${quando}: você usou ${usado}. Sem limite para você.`;
          const resta = Math.max(0, limite - usado);
          return `${quando}: você usou ${usado} de ${limite}. Restam ${resta}. Volta a zero em ${formatDateShortSP(resetaEm)} às ${formatHoraSP(resetaEm)}.`;
        }),
      },
    ]),
    { tipo: "titulo", id: "cota-equipe", texto: "O máximo da equipe por mês" },
    {
      tipo: "texto",
      texto:
        "É a soma de todo mundo. Quando um deles chega ao máximo, aquela consulta não funciona para ninguém até o mês virar. O Painel mostra o uso.",
    },
    { tipo: "lista", itens: SKUS.map((sku) => `${SKU_LABELS[sku]}: ${tetos[sku]}.`) },
  ];
}
