import type { Sku } from "@/lib/costs";
import { ABAS_EDITOR } from "@/lib/demos/abasEditor";
import { MENU } from "@/lib/menu";
import { linhaDaVersao } from "@/lib/versao";

import { blocosDasCombinacoes } from "./combinacoes";
import { blocosDasCotas, type UsoDoManual } from "./cotas";
import { novidadesDesde } from "./novidades";
import { blocosDosTemplates } from "./templates";
import { ABAS, EDITOR_GERAL } from "./textos/editor";
import { ERROS } from "./textos/erros";
import { MUDANCAS } from "./textos/mudancas";
import { CONFERENCIA, PASSOS_AVULSA, PASSOS_LEAD } from "./textos/passos";
import { JANELAS, PAINEIS_DA_CONFIG, PALAVRAS, TELAS, type VerbeteTela } from "./textos/telas";
import { EFEITOS_DA_ACAO, type Bloco, type Capitulo, type Verbete } from "./tipos";

/**
 * Monta o manual inteiro para uma pessoa. Só no SERVIDOR: lê o registro de
 * templates, que não pode ir para o navegador de quem só quer ler.
 *
 * O que o código sabe vem do código (menu, abas, templates, cotas); o que ele
 * não sabe vem de `textos/`. "Combinados da equipe" entra em `texto.ts` e na
 * página, porque é do banco.
 */

/** O teste reprova antes, mas se uma tela escapar o manual avisa em vez de cair. */
const semVerbete = (rota: string): VerbeteTela => ({
  id: `tela${rota.replace(/\W+/g, "-")}`,
  paraQue: "Esta tela ainda não tem explicação aqui. Pergunte no Chat.",
  acoes: [],
  fontes: [],
});

/** Telas na ordem do menu, cada uma seguida das que se abrem a partir dela. */
function telasNaOrdem(): string[] {
  const doMenu = MENU.map(({ href }) => href);
  const filhas = Object.keys(TELAS).filter((rota) => !doMenu.includes(rota));
  const mae = (rota: string) => (rota.startsWith("/demos-avulsas/") ? "/demos" : "/leads");
  return doMenu.flatMap((href) => [href, ...filhas.filter((rota) => mae(rota) === href)]);
}

function doVerbete(verbete: Verbete, id: string, texto: string, nota?: string): Bloco[] {
  return [
    { tipo: "titulo", id, texto, nota },
    { tipo: "texto", texto: verbete.paraQue },
    ...(verbete.acoes.length > 0 ? [{ tipo: "acoes" as const, itens: verbete.acoes }] : []),
    ...(verbete.notas ? [{ tipo: "lista" as const, itens: [...verbete.notas] }] : []),
  ];
}

function mapaDasTelas(): Bloco[] {
  return [
    {
      tipo: "texto",
      texto: `As etiquetas ao lado do nome de um botão dizem o que ele causa: ${Object.values(EFEITOS_DA_ACAO).join(", ")}. Botão sem etiqueta não faz nada disso.`,
    },
    { tipo: "titulo", id: "palavras", texto: "Palavras que aparecem o tempo todo" },
    { tipo: "lista", itens: [...PALAVRAS] },
    ...telasNaOrdem().flatMap((rota) => {
      const tela = TELAS[rota] ?? semVerbete(rota);
      const doMenu = MENU.find(({ href }) => href === rota);
      const nota = [
        doMenu ? `No menu, endereço ${rota}` : undefined,
        tela.soAdmin && "só o admin abre",
      ].filter(Boolean);
      return [
        ...doVerbete(tela, tela.id, doMenu?.label ?? tela.nome ?? rota, nota.join(", ") || undefined),
        ...(rota === "/config"
          ? [
              {
                tipo: "lista" as const,
                itens: Object.values(PAINEIS_DA_CONFIG).map(({ titulo, faz }) => `${titulo}: ${faz}`),
              },
            ]
          : []),
      ];
    }),
    ...JANELAS.flatMap((janela) => doVerbete(janela, janela.id, janela.nome)),
    ...doVerbete(EDITOR_GERAL, "editor", "O editor", "O mesmo para demo de lead e avulsa"),
    ...ABAS_EDITOR.flatMap(({ id, rotulo }) =>
      doVerbete(ABAS[id], `aba-${id}`, `Editor, aba ${rotulo}`),
    ),
  ];
}

export function montarManual({
  vistoAte,
  uso,
  tetos,
}: {
  vistoAte: string | undefined;
  uso: UsoDoManual;
  tetos: Record<Sku, number>;
}): Capitulo[] {
  const novas = novidadesDesde(vistoAte);
  const capitulos: Capitulo[] = [
    {
      id: "telas",
      titulo: "Mapa das telas",
      blocos: mapaDasTelas(),
    },
    {
      id: "montar",
      titulo: "Montar uma demo, do começo ao fim",
      blocos: [
        {
          tipo: "texto",
          texto:
            "Se o comércio já é um lead, monte pela ficha dele: a demo fica ligada ao contato. Use a avulsa só para quem não está em Leads.",
        },
        { tipo: "titulo", id: "montar-lead", texto: "Para um lead" },
        { tipo: "lista", itens: [...PASSOS_LEAD], numerada: true },
        { tipo: "titulo", id: "montar-avulsa", texto: "Avulsa" },
        { tipo: "lista", itens: [...PASSOS_AVULSA], numerada: true },
        { tipo: "titulo", id: "conferencia", texto: "Conferência final" },
        { tipo: "lista", itens: [...CONFERENCIA], numerada: true },
      ],
    },
    { id: "templates", titulo: "Os templates", blocos: blocosDosTemplates() },
    { id: "combinacoes", titulo: "Combinações: cada demo com a sua cara", blocos: blocosDasCombinacoes() },
    { id: "cotas", titulo: "O que gasta e quais são os limites", blocos: blocosDasCotas(uso, tetos) },
    {
      id: "erros",
      titulo: "Quando algo dá errado",
      blocos: [
        {
          tipo: "texto",
          texto:
            "Procure pelo começo da mensagem que apareceu na tela. Se ela não estiver aqui, mande no Chat o texto dela e o endereço da página.",
        },
        { tipo: "acoes", itens: ERROS.map(({ mensagem, naTela = mensagem, fazer }) => ({
            nome: `“${naTela}${/[.]$/.test(naTela) ? "" : "…"}”`,
            faz: fazer,
          })) },
      ],
    },
  ];

  // O nome do capítulo que a entrada cita vem do próprio título, onde quer que ele esteja.
  const nomes = new Map<string, string>();
  for (const { id, titulo, blocos } of capitulos) {
    nomes.set(id, titulo);
    for (const bloco of blocos) if (bloco.tipo === "titulo") nomes.set(bloco.id, bloco.texto);
  }

  return [
    {
      id: "mudou",
      titulo: "O que mudou",
      blocos: [
        { tipo: "versao", texto: linhaDaVersao() },
        {
          tipo: "mudancas",
          itens: MUDANCAS.map((m) => ({
            data: m.data.split("-").reverse().join("/"),
            titulo: m.titulo,
            texto: m.texto,
            href: `#${m.capitulo}`,
            capitulo: nomes.get(m.capitulo) ?? "",
            nova: novas.has(m.id),
          })),
        },
      ],
    },
    ...capitulos,
  ];
}
