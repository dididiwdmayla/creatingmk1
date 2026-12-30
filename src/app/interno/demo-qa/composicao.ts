import {
  EIXOS_ACABAMENTO,
  compor,
  composicaoOriginal,
  direcaoAceita,
  fatosDoComercio,
  lerCodigo,
  type Composicao,
  type Direcao,
  type EixoAcabamento,
} from "@/lib/demos/composicao";
import type { DemoData, DemoDataPatch, DemoDepoimento, DemoServico, SkinDefinition } from "@/lib/demos/types";
import { varianteEfetiva } from "@/lib/demos/variantes";

/**
 * A composição do harness, a partir de `?comp=`:
 *
 *   original                       os formatos de hoje, sem acabamento
 *   AD-3K9F2                       o código que o editor mostra
 *   hero:ficha,canto:redondo       o original com trocas (seção:formato,
 *                                  eixo:valor, ordem:<índice em `ordens`>)
 *   sorteio:<semente>              o que o motor entrega para estes dados
 *                                  (`direcao=sobria|equilibrada|marcante`)
 *
 * Pedaço que não existe derruba a página com o motivo: portão que mede o
 * formato errado calado é pior do que não medir.
 */
export function composicaoDoHarness(
  skin: SkinDefinition,
  preset: string | undefined,
  comp: string | undefined,
  direcao: string | undefined,
  dadosSem: () => DemoData,
): Composicao | undefined {
  const decl = skin.composicao;
  if (!comp || !decl) return undefined;
  const personalidade = varianteEfetiva(skin, preset)?.id ?? skin.themeDefault.id;
  const pedida = direcaoAceita(decl, direcao as Direcao | undefined);

  if (comp.startsWith("sorteio:"))
    return compor({
      decl,
      personalidade,
      fatos: fatosDoComercio({ decl, secoes: skin.secoes, data: dadosSem() }),
      semente: comp.slice("sorteio:".length),
      direcao: pedida,
    }).composicao;

  const composicao = composicaoOriginal(decl, personalidade, pedida);
  for (const parte of comp.split(",").filter(Boolean)) {
    if (parte === "original") continue;
    const [chave, valor] = parte.split(":");
    if (valor === undefined) {
      const lido = lerCodigo(decl, parte);
      if (!lido.ok) throw new Error(`comp=${parte}: ${lido.erro}`);
      Object.assign(composicao, {
        semente: parte,
        formatos: lido.formatos,
        acabamento: lido.acabamento,
        ordem: lido.ordem,
      });
    } else if (chave === "ordem") {
      const ordem = decl.ordens[Number(valor)];
      if (!ordem) throw new Error(`comp: não há ordem ${valor}`);
      composicao.ordem = [...ordem];
    } else if ((EIXOS_ACABAMENTO as readonly string[]).includes(chave)) {
      const eixo = chave as EixoAcabamento;
      if (!decl.acabamento[eixo]?.some((v) => v.id === valor))
        throw new Error(`comp: ${chave} não tem o valor ${valor}`);
      composicao.acabamento = { ...composicao.acabamento, [eixo]: valor };
    } else {
      if (!decl.secoes[chave]?.formatos.some((f) => f.id === valor))
        throw new Error(`comp: ${chave} não tem o formato ${valor}`);
      composicao.formatos = { ...composicao.formatos, [chave]: valor };
    }
  }
  return composicao;
}

const SOBRENOMES = ["completo", "especial", "sob medida", "com agenda reservada"];

/** `servicos=N`: a lista de exemplo cortada ou esticada, sem repetir nome. */
function comServicos(servicos: DemoServico[], n: number): DemoServico[] {
  return Array.from({ length: n }, (_, i) => {
    const base = servicos[i % servicos.length];
    const volta = Math.floor(i / servicos.length);
    return volta === 0
      ? base
      : { ...base, nome: `${base.nome} ${SOBRENOMES[(volta - 1) % SOBRENOMES.length]}` };
  });
}

/** Texto de portão, de três tamanhos; não vai para demo nenhuma. */
const DEPOIMENTOS: DemoDepoimento[] = [
  { texto: "Texto de teste para medir a seção: cheguei na hora, saí na hora e o corte ficou do jeito que eu pedi.", autor: "Pessoa de Teste", contexto: "cliente de teste" },
  { texto: "Texto curto de teste.", autor: "Outra Pessoa" },
  { texto: "Texto de teste com duas frases. A segunda é mais comprida, para a linha quebrar.", autor: "Terceira Pessoa", contexto: "cliente de teste" },
];

/**
 * Dados difíceis para o portão, em cima do exemplo da skin:
 *
 *   servicos=3|14     tamanho da lista
 *   semPreco=1        nenhum serviço com preço
 *   depoimentos=N     N depoimentos inventados: a seção nasce vazia em toda skin
 *                     e, sem isto, nenhuma folha a mostraria
 *   fotos=<slot>:</demos/…>@<largura>x<altura>;…
 *                     foto do próprio negócio (URL absoluta: caminho `/demos/`
 *                     conta como foto do template)
 */
export function dadosDificeis(
  exemplo: DemoData,
  query: { servicos?: string; semPreco?: string; fotos?: string; depoimentos?: string },
  origem: string,
): DemoDataPatch {
  const n = Number(query.servicos);
  let servicos = query.servicos && Number.isInteger(n) && n >= 0 ? comServicos(exemplo.servicos, n) : undefined;
  if (query.semPreco === "1")
    servicos = (servicos ?? exemplo.servicos).map((s) => ({ ...s, preco: "", precoValor: undefined }));
  const depoimentos = Array.from({ length: Math.min(9, Number(query.depoimentos) || 0) }, (_, i) => DEPOIMENTOS[i % DEPOIMENTOS.length]);
  const fotos = (query.fotos ?? "").split(";").filter(Boolean).map((parte) => {
    const corte = parte.indexOf(":");
    const slot = parte.slice(0, corte);
    // `slot:/caminho.webp@LARGURAxALTURA@X,Y`: a medida e o ponto principal são opcionais.
    const [caminho, medida, ponto] = parte.slice(corte + 1).split("@");
    const [largura, altura] = (medida ?? "").split("x").map(Number);
    const [x, y] = (ponto ?? "").split(",").map(Number);
    return { slot, src: `${origem}${caminho}`, largura, altura, ...(ponto && { x, y }) };
  });
  return {
    ...(servicos && { servicos }),
    ...(depoimentos.length > 0 && { depoimentos }),
    ...(fotos.length > 0 && {
      imagens: Object.fromEntries(fotos.map((f) => [f.slot, f.src])),
      imagensFoco: Object.fromEntries(
        fotos.filter((f) => f.largura && f.altura).map((f) => [f.slot, { largura: f.largura, altura: f.altura, ...(f.x !== undefined && { x: f.x, y: f.y }) }]),
      ),
    }),
  };
}
