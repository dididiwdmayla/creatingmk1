import { SKINS } from "@/lib/demos/registry";
import { rotuloDoSlot } from "@/lib/demos/rotuloSlot";
import type { SkinDefinition } from "@/lib/demos/types";
import { temaCalibrado } from "@/lib/demos/variantes";

import { PERSONALIZAR } from "./textos/passos";
import type { Bloco } from "./tipos";

/** ["portfolio-1", "portfolio-2", "hero"] → "Portfolio 1 a 2, Hero". */
function camposDeImagem(slots: string[]): string {
  const grupos = new Map<string, number[]>();
  for (const slot of slots) {
    const [, nome, numero] = /^(.*?)(?:-(\d+))?$/.exec(slot)!;
    const grupo = grupos.get(nome) ?? [];
    if (numero) grupo.push(Number(numero));
    grupos.set(nome, grupo);
  }
  return [...grupos]
    .map(([nome, numeros]) => {
      const rotulo = rotuloDoSlot(nome);
      if (numeros.length === 0) return rotulo;
      const seguidos = numeros.every((n, i) => i === 0 || n === numeros[i - 1] + 1);
      return numeros.length > 2 && seguidos
        ? `${rotulo} ${numeros[0]} a ${numeros.at(-1)}`
        : numeros.map((n) => `${rotulo} ${n}`).join(", ");
    })
    .join(", ");
}

/** Um template, inteiro a partir do registro: skin nova aparece aqui sozinha. */
function blocosDoTemplate(skin: SkinDefinition): Bloco[] {
  const slots = Object.keys(skin.demoDataExemplo.imagens);
  const naoUsam = (skin.variantes ?? []).flatMap((v) => {
    const de = (tipo: "nenhum" | "so-titulo") =>
      Object.keys(v.imagensOcultas ?? {}).filter((slot) => v.imagensOcultas?.[slot] === tipo);
    return [
      ...(de("nenhum").length ? [`${v.nome} não usa: ${camposDeImagem(de("nenhum"))}.`] : []),
      ...(de("so-titulo").length
        ? [`${v.nome} usa só dentro das letras do título: ${camposDeImagem(de("so-titulo"))}.`]
        : []),
    ];
  });

  return [
    {
      tipo: "titulo",
      id: `template-${skin.id}`,
      texto: skin.nome,
      nota: `Ramo: ${skin.nicho}`,
    },
    ...(skin.descricao ? [{ tipo: "texto" as const, texto: skin.descricao }] : []),
    {
      tipo: "personalidades",
      itens: skin.variantes
        ? skin.variantes.map((v) => ({
            nome: v.nome,
            descricao: v.descricao,
            fundo: v.fundo,
            miniatura: v.thumbnail,
          }))
        : skin.themePresets.map((t) => ({ nome: t.nome, miniatura: skin.thumbnail })),
    },
    {
      tipo: "lista",
      itens: [
        `Seções: ${skin.secoes.map((s) => `${s.nome}${s.fixa ? " (fixa)" : ""}`).join(", ")}.`,
        `Campos de imagem: ${camposDeImagem(slots)}.`,
        ...(naoUsam.length > 0 ? naoUsam : ["Todas as personalidades usam todos os campos de imagem."]),
        ...(skin.videoSlots?.length
          ? [`Campos de vídeo: ${camposDeImagem([...skin.videoSlots])}.`]
          : []),
        ...(skin.semPreco ? ["Este template não mostra preços."] : []),
        ...(skin.animacaoPorSecao === false ? ["A animação não se liga por seção."] : []),
        ...(temaCalibrado(skin) ? ["Tema fechado: as fontes e os cantos não mudam."] : []),
        ...(skin.composicao ? ["Tem combinação: cada demo sai com um arranjo próprio."] : []),
        ...(skin.localeFixo ? ["Só em português e em reais."] : []),
      ],
    },
  ];
}

export function blocosDosTemplates(): Bloco[] {
  return [
    {
      tipo: "texto",
      texto: `São ${SKINS.length} templates. Escolha pelo ramo do comércio e depois a personalidade, no campo Variante da aba Tema. Fundo claro ou escuro é da personalidade. O que dá para personalizar em qualquer um:`,
    },
    { tipo: "lista", itens: [...PERSONALIZAR] },
    ...SKINS.flatMap(blocosDoTemplate),
  ];
}
