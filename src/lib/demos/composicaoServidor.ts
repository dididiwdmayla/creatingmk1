import type { AppDb } from "@/lib/firestore-like";
import type { Lead } from "@/lib/leads/types";

import {
  HISTORICO_MAX,
  compor,
  composicaoOriginal,
  fatosDoComercio,
  impressaoDe,
  type Composicao,
  type Direcao,
  type Impressao,
} from "./composicao";
import { dadosEfetivos } from "./fonte";
import type { DemoDataPatch, LeadDemo, SkinDefinition } from "./types";
import { varianteEfetiva } from "./variantes";

/**
 * O lado de banco da composição: a memória das últimas demos de cada skin
 * (para nenhuma nascer parecida com outra) e a composição de toda demo que
 * nasce fora do editor. O motor em si é puro (./composicao).
 */

/** Um documento por skin, em transação, como o rodízio (./rodizio.ts). */
export const COMPOSICOES_COLLECTION = "composicoesDemos";

/** `demo` é quem ocupa o lugar: salvar de novo troca a entrada dela, não soma outra. */
interface EntradaHistorico {
  demo: string;
  impressao: Impressao;
}

function lerHistorico(dados: Record<string, unknown> | undefined): EntradaHistorico[] {
  const lista = dados?.ultimas;
  return Array.isArray(lista)
    ? (lista as EntradaHistorico[]).filter((e) => e?.demo && e.impressao?.formatos)
    : [];
}

function comEntrada(lista: EntradaHistorico[], nova: EntradaHistorico): EntradaHistorico[] {
  return [...lista.filter((e) => e.demo !== nova.demo), nova].slice(-HISTORICO_MAX);
}

/** Impressões das últimas demos da skin, da mais antiga para a mais nova, sem a própria demo. */
export async function carregarHistorico(
  db: AppDb,
  skinId: string,
  exceto?: string,
): Promise<Impressao[]> {
  const snap = await db.collection(COMPOSICOES_COLLECTION).doc(skinId).get();
  return lerHistorico(snap.exists ? snap.data() : undefined)
    .filter((e) => e.demo !== exceto)
    .map((e) => e.impressao);
}

/**
 * O campo `composicao` que um save grava. Chave ausente no corpo, na mesma
 * skin, mantém o que já estava: quem remonta a demo campo a campo (a
 * automação salva duas vezes) não apaga o arranjo dela sem querer.
 */
export function composicaoNoSave(
  nova: { skinId: string; composicao?: Composicao | null },
  anterior?: Pick<LeadDemo, "skinId" | "composicao" | "composicaoEm">,
  em?: string,
): Pick<LeadDemo, "composicao" | "composicaoEm"> {
  const mesmaSkin = anterior?.skinId === nova.skinId;
  const composicao =
    nova.composicao !== undefined ? nova.composicao : mesmaSkin ? anterior.composicao : undefined;
  const mudou = anterior !== undefined && (!mesmaSkin || arranjo(composicao) !== arranjo(anterior.composicao));
  const composicaoEm = mudou ? em : anterior?.composicaoEm;
  return {
    ...(composicao !== undefined && { composicao }),
    ...(composicaoEm !== undefined && { composicaoEm }),
  };
}

/** O que muda a cara do site: formatos, acabamento e ordem. Trava, semente e direção não. */
function arranjo(c: Composicao | null | undefined): string {
  if (!c) return "";
  const emOrdem = (o: object) => Object.entries(o).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([emOrdem(c.formatos), emOrdem(c.acabamento), c.ordem]);
}

export interface PedidoAoSalvar {
  /** Id do lead ou da avulsa: é a semente e o lugar da demo no histórico. */
  id: string;
  skin: SkinDefinition;
  entrada: { themeId: string; dados: DemoDataPatch; composicao?: Composicao | null };
  lead?: Lead;
  /** A demo que já estava gravada, se havia. */
  anterior?: Pick<LeadDemo, "skinId" | "composicao">;
  config: { ligada: boolean; direcao: Direcao };
  now?: Date;
}

/**
 * A composição desta gravação, com o histórico da skin em dia:
 *
 * - veio no corpo (o editor já gerou, ou a pessoa escolheu "original"): é ela;
 * - demo que já existia na mesma skin: fica como está, com ou sem composição;
 * - demo que NASCE, ou trocou de template: gera uma, se o Config deixa.
 *
 * `undefined` = não mexer no campo.
 */
export async function composicaoAoSalvar(
  db: AppDb,
  { id, skin, entrada, lead, anterior, config, now = new Date() }: PedidoAoSalvar,
): Promise<Composicao | null | undefined> {
  const decl = skin.composicao;
  if (!decl) return undefined;
  const mesmaSkin = anterior?.skinId === skin.id;
  if (entrada.composicao === undefined && (mesmaSkin || !config.ligada)) return undefined;

  const personalidade = varianteEfetiva(skin, entrada.themeId)?.id ?? entrada.themeId;
  const ref = db.collection(COMPOSICOES_COLLECTION).doc(skin.id);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const ultimas = lerHistorico(snap.exists ? snap.data() : undefined);

    let escolhida = entrada.composicao;
    if (escolhida === undefined) {
      const data = dadosEfetivos(skin, { themeId: entrada.themeId, dados: entrada.dados }, lead);
      escolhida = compor({
        decl,
        personalidade,
        fatos: fatosDoComercio({
          decl,
          secoes: skin.secoes,
          data,
          ordemAMao: entrada.dados.ordemSecoes !== undefined,
        }),
        semente: `${id}:1`,
        direcao: config.direcao,
        historico: ultimas.filter((e) => e.demo !== id).map((e) => e.impressao),
      }).composicao;
    }

    const impressao = impressaoDe(
      decl,
      personalidade,
      escolhida ?? composicaoOriginal(decl, personalidade),
    );
    const ja = ultimas.find((e) => e.demo === id)?.impressao;
    if (JSON.stringify(ja) !== JSON.stringify(impressao)) {
      tx.set(ref, {
        ultimas: comEntrada(ultimas, { demo: id, impressao }),
        atualizadoEm: now.toISOString(),
      });
    }
    return escolhida;
  });
}
