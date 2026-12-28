import { useMemo, useState } from "react";

import { api } from "@/lib/api-client";
import {
  DIRECAO_PADRAO,
  adaptarComposicao,
  alternativasDaSecao,
  codigoDaComposicao,
  compor,
  composicaoOriginal,
  direcaoAceita,
  fatosDoComercio,
  imagensOcultasPor,
  impressaoDe,
  lerCodigo,
  normalizarComposicao,
  porQueFicouAssim,
  trocarSecao,
  type Composicao,
  type ComposicaoDaSkin,
  type Direcao,
  type Fatos,
  type Impressao,
} from "@/lib/demos/composicao";
import { igualJson } from "@/lib/demos/patch";
import type { DemoData, SkinDefinition } from "@/lib/demos/types";
import { varianteEfetiva } from "@/lib/demos/variantes";
import type { EscolhaDoDono } from "@/lib/simulacao/servidor/historico";

/**
 * A composição dentro do editor: o que já apareceu (para voltar e avançar),
 * o que está travado e as ações. O motor roda aqui, no aparelho; do servidor
 * vem só o contexto, uma vez por skin.
 */

/** `undefined` = demo de antes da composição, como sempre foi; `null` = original por escolha. */
export type Escolha = Composicao | null | undefined;

export interface ContextoComposicao {
  ligada: boolean;
  direcao: Direcao;
  historico: Impressao[];
  /** A versão que o dono deixou no ar na última apresentação desta demo. */
  doDono?: EscolhaDoDono;
}

/** Sem rede, a demo nova nasce única do mesmo jeito: só não sabe das outras. */
const SEM_CONTEXTO: ContextoComposicao = {
  ligada: true,
  direcao: DIRECAO_PADRAO,
  historico: [],
};

export async function buscarContexto(
  skin: SkinDefinition,
  demoId: string,
  avulsa: boolean,
): Promise<ContextoComposicao> {
  if (!skin.composicao) return SEM_CONTEXTO;
  return api.contextoComposicao(skin.id, demoId, avulsa).catch(() => SEM_CONTEXTO);
}

export function personalidadeDe(skin: SkinDefinition, themeId: string): string {
  return varianteEfetiva(skin, themeId)?.id ?? themeId;
}

function fatosDe(
  decl: ComposicaoDaSkin,
  skin: SkinDefinition,
  dados: DemoData,
  base: DemoData,
): Fatos {
  return fatosDoComercio({
    decl,
    secoes: skin.secoes,
    data: dados,
    ordemAMao: !igualJson(dados.ordemSecoes, base.ordemSecoes),
  });
}

/** O mesmo site na tela: semente, direção e travas não aparecem. */
function mesmoArranjo(a: Composicao, b: Composicao): boolean {
  return (["formatos", "acabamento", "ordem"] as const).every((parte) => igualJson(a[parte], b[parte]));
}

/** A composição de quem ainda não tem demo: gerada ANTES de mostrar, é a que o PUT leva. */
export function primeiraComposicao(
  skin: SkinDefinition,
  themeId: string,
  demoId: string,
  contexto: ContextoComposicao,
  dados: DemoData,
  base: DemoData,
): Escolha {
  const decl = skin.composicao;
  if (!decl || !contexto.ligada) return undefined;
  return compor({
    decl,
    personalidade: personalidadeDe(skin, themeId),
    fatos: fatosDe(decl, skin, dados, base),
    semente: `${demoId}:1`,
    direcao: contexto.direcao,
    historico: contexto.historico,
  }).composicao;
}

interface Trilha {
  vistas: Escolha[];
  posicao: number;
}

export interface Aviso {
  secao: string;
  texto: string;
}

export function useComposicao({
  demoId,
  skin,
  themeId,
  dados,
  baseDe,
  aoTrocar,
}: {
  demoId: string;
  skin: SkinDefinition;
  themeId: string;
  dados: DemoData | null;
  /** A base do diff com uma dada composição (a ordem vem dela). */
  baseDe: (escolha: Escolha) => DemoData;
  /** O editor refaz a ordem do conteúdo e marca a edição. Travar também passa por aqui. */
  aoTrocar: (antes: Escolha, depois: Escolha) => void;
}) {
  const decl = skin.composicao;
  const personalidade = personalidadeDe(skin, themeId);
  const [contexto, setContexto] = useState<ContextoComposicao>(SEM_CONTEXTO);
  const [trilha, setTrilha] = useState<Trilha>({ vistas: [undefined], posicao: 0 });
  const [travas, setTravas] = useState<string[]>([]);
  const [direcaoPedida, setDirecaoPedida] = useState<Direcao | undefined>();
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const escolha = decl ? trilha.vistas[trilha.posicao] : undefined;
  const direcao = decl ? direcaoAceita(decl, direcaoPedida ?? escolha?.direcao ?? contexto.direcao) : DIRECAO_PADRAO;
  const nomes = useMemo(
    () => Object.fromEntries(skin.secoes.map((s) => [s.id, s.nome.replace(/ \(hero\)$/, "")])),
    [skin],
  );

  /** O que está na tela, em termos de formato: sem composição, é o original da personalidade. */
  const emUso = useMemo(
    () =>
      decl
        ? escolha
          ? normalizarComposicao(decl, personalidade, escolha)
          : composicaoOriginal(decl, personalidade, direcao)
        : undefined,
    [decl, escolha, personalidade, direcao],
  );
  const fatos = useMemo(
    () => (decl && dados ? fatosDe(decl, skin, dados, baseDe(escolha)) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `baseDe` é refeita a cada render; o que muda nela já está na lista.
    [decl, skin, dados, escolha, themeId],
  );

  /** Zera a trilha: demo recém-aberta, ou outro template. */
  function iniciar(novo: ContextoComposicao, primeira: Escolha) {
    setContexto(novo);
    setTrilha({ vistas: [primeira], posicao: 0 });
    setTravas(primeira?.travas ?? []);
    setDirecaoPedida(undefined);
    setAvisos([]);
  }

  function mostrar(nova: Escolha, novosAvisos: Aviso[] = []) {
    setTrilha(({ vistas }) => ({ vistas: [...vistas, nova], posicao: vistas.length }));
    setAvisos(novosAvisos);
    aoTrocar(escolha, nova);
  }

  function irPara(posicao: number) {
    if (posicao < 0 || posicao >= trilha.vistas.length || !decl) return;
    setTrilha((t) => ({ ...t, posicao }));
    setAvisos([]);
    aoTrocar(escolha, trilha.vistas[posicao]);
  }

  /** Uma combinação nova, longe das já vistas aqui e das últimas demos do template. */
  function sortear(numero: number, naDirecao = direcao, jaVistas: readonly Escolha[] = trilha.vistas) {
    if (!decl || !fatos || !emUso) return undefined;
    const vistas = jaVistas.map((v) =>
      impressaoDe(decl, personalidade, v ?? composicaoOriginal(decl, personalidade)),
    );
    return compor({
      decl,
      personalidade,
      fatos,
      semente: `${demoId}:${numero}`,
      direcao: naDirecao,
      historico: [...contexto.historico, ...vistas],
      atual: { formatos: emUso.formatos, travas },
    }).composicao;
  }

  /** O número da próxima semente: segue do que a demo já tem, para nunca repetir a mesma. */
  function proximoNumero(maisVistas: readonly Escolha[] = []): number {
    const usados = [...trilha.vistas, ...maisVistas].map((v) => Number(/:(\d+)$/.exec(v?.semente ?? "")?.[1] ?? 0));
    return Math.max(0, ...usados) + 1;
  }

  function outra(naDirecao = direcao) {
    const nova = sortear(proximoNumero(), naDirecao);
    if (nova) mostrar(nova);
  }

  function escolherDirecao(nova: Direcao) {
    setDirecaoPedida(nova);
    outra(nova);
  }

  function editar(mudanca: (atual: Composicao) => Composicao) {
    if (!emUso) return;
    const nova = mudanca(emUso);
    if (!igualJson(nova, escolha)) mostrar(nova);
  }

  function colarCodigo(texto: string): string | undefined {
    if (!decl || !emUso || !fatos) return undefined;
    const lido = lerCodigo(decl, texto);
    if (!lido.ok) return lido.erro;
    const { composicao, trocados } = adaptarComposicao(
      decl,
      personalidade,
      {
        ...emUso,
        semente: `codigo:${texto.trim().toUpperCase()}`,
        formatos: lido.formatos,
        acabamento: lido.acabamento,
        ordem: lido.ordem,
      },
      fatos,
    );
    mostrar(composicao, trocados.map(avisoDaTroca));
    return undefined;
  }

  function avisoDaTroca(t: { secao: string; de: string; para: string; motivo: string }): Aviso {
    const nome = decl?.secoes[t.secao]?.nome ?? nomes[t.secao] ?? t.secao;
    return {
      secao: t.secao,
      texto: `${nome}: ${t.de ? `“${t.de}” virou “${t.para}”` : `agora “${t.para}”`} nesta personalidade (${t.motivo}).`,
    };
  }

  /**
   * A escolha em outra personalidade: fica o que serve nela, troca só o
   * reprovado e avisa. Quem chama refaz os textos com a composição devolvida.
   */
  function naPersonalidade(para: string): Escolha {
    if (!decl || !escolha || !fatos) return escolha;
    const { composicao, trocados } = adaptarComposicao(
      decl,
      personalidadeDe(skin, para),
      escolha,
      fatos,
    );
    setTrilha(({ vistas, posicao }) => ({
      vistas: vistas.map((v, i) => (i === posicao ? composicao : v)),
      posicao,
    }));
    setAvisos(trocados.map(avisoDaTroca));
    return composicao;
  }

  /** A escolha do dono, ajustada à personalidade de agora. */
  const doDono = useMemo(() => {
    const { doDono: feita } = contexto;
    if (!decl || !feita || !fatos || !emUso) return undefined;
    const { composicao, trocados } = adaptarComposicao(decl, personalidade, feita.composicao, fatos);
    return { em: feita.em, composicao, trocados, emUso: mesmoArranjo(composicao, emUso) };
  }, [contexto, decl, fatos, emUso, personalidade]);

  function alternarTrava(secao: string) {
    setTravas((t) => (t.includes(secao) ? t.filter((s) => s !== secao) : [...t, secao]));
    aoTrocar(escolha, escolha);
  }

  /** O que o Salvar grava: sem formato que saiu do registro, com as travas de agora. */
  const paraSalvar = useMemo<Escolha>(
    () => (escolha && emUso ? { ...emUso, travas: travas.length ? travas : undefined } : escolha),
    [escolha, emUso, travas],
  );
  const ocultas = decl && emUso ? imagensOcultasPor(decl, emUso.formatos) : undefined;

  /** Troca o formato da seção por um que mostre o espaço de foto. */
  function mostrarImagem(espaco: string) {
    const secao = ocultas?.[espaco]?.secao;
    if (!decl || !emUso || !fatos || !secao) return;
    const formato = alternativasDaSecao(decl, personalidade, emUso, secao, fatos).find(
      (f) => !f.semImagens?.[espaco],
    );
    if (formato)
      editar((c) => ({ ...c, formatos: { ...c.formatos, [secao]: formato.id } }));
  }

  return {
    decl,
    contexto,
    personalidade,
    nomes,
    escolha,
    paraSalvar,
    emUso,
    fatos,
    ehOriginal: !escolha,
    posicao: trilha.posicao + 1,
    total: trilha.vistas.length,
    direcao,
    travas,
    avisos,
    ocultas,
    codigo: decl && emUso ? codigoDaComposicao(decl, emUso) : undefined,
    porque: decl && emUso && fatos && escolha ? porQueFicouAssim(decl, emUso, fatos, nomes) : [],
    iniciar,
    irPara: (delta: number) => irPara(trilha.posicao + delta),
    outra: () => outra(),
    escolherDirecao,
    original: () => mostrar(null),
    usar: mostrar,
    doDono,
    usarDoDono: () => doDono && mostrar(doDono.composicao, doDono.trocados.map(avisoDaTroca)),
    colarCodigo,
    naPersonalidade,
    mostrarImagem,
    trocarFormato: (secao: string, formato: string) =>
      editar((c) => ({ ...c, formatos: { ...c.formatos, [secao]: formato } })),
    trocarSecao: (secao: string) =>
      decl && fatos && editar((c) => trocarSecao(decl, personalidade, c, secao, fatos)),
    alternarTrava,
    /** Três versões bem diferentes entre si, para comparar lado a lado. */
    tres: (jaMostradas: readonly Composicao[] = []): Composicao[] => {
      const saida: Composicao[] = [];
      const numero = proximoNumero(jaMostradas);
      for (let i = 0; i < 3; i++) {
        const nova = sortear(numero + i, direcao, [...trilha.vistas, ...jaMostradas, ...saida]);
        if (nova) saida.push(nova);
      }
      return saida;
    },
  };
}

export type ComposicaoDoEditor = ReturnType<typeof useComposicao>;
