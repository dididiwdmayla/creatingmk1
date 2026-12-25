"use client";

import { createContext, Fragment, useContext, useMemo, useState, type CSSProperties, type ReactNode } from "react";

import { textosImobiliaria } from "../textos";

/**
 * O filtro dos imóveis: comprar ou alugar, tipo e quartos. A escolha é uma
 * só para a página inteira, então os botões da abertura da `busca` e a lista
 * lá embaixo são o mesmo estado.
 *
 * Cada eixo só existe quando os imóveis têm mais de um valor nele. Sem
 * JavaScript os botões somem (`noscript` em Skin.tsx) e a lista vem inteira.
 *
 * Nenhuma combinação dá em lista vazia: escolha que não combina com as
 * outras derruba as outras, em vez de mostrar "nada encontrado".
 */
export interface FichaDoFiltro {
  negocios: readonly string[];
  tipo?: string;
  quartos?: number;
}

export type Eixo = "negocio" | "tipo" | "quartos";
type Escolha = Partial<Record<Eixo, string>>;

const chave = (s: string) => s.toLocaleLowerCase();

function combina(ficha: FichaDoFiltro, { negocio, tipo, quartos }: Escolha): boolean {
  if (negocio && !ficha.negocios.includes(negocio)) return false;
  if (tipo && (!ficha.tipo || chave(ficha.tipo) !== tipo)) return false;
  return !quartos || (ficha.quartos ?? 0) >= Number(quartos);
}

interface Estado {
  fichas: readonly FichaDoFiltro[];
  escolha: Escolha;
  visiveis: ReadonlySet<number>;
  /** Muda a cada escolha: é o que faz a lista se arrumar de novo. */
  rodada: number;
  escolher: (eixo: Eixo, valor: string) => void;
  limpar: () => void;
}

const Contexto = createContext<Estado | null>(null);

export function ProvedorDoFiltro({ fichas, children }: { fichas: readonly FichaDoFiltro[]; children: ReactNode }) {
  const [{ escolha, rodada }, setEstado] = useState<{ escolha: Escolha; rodada: number }>({ escolha: {}, rodada: 0 });
  const estado = useMemo<Estado>(() => {
    const acham = (e: Escolha) => fichas.flatMap((f, i) => (combina(f, e) ? [i] : []));
    return {
      fichas,
      escolha,
      rodada,
      visiveis: new Set(acham(escolha)),
      escolher: (eixo, valor) => {
        const nova: Escolha = { ...escolha, [eixo]: escolha[eixo] === valor ? undefined : valor };
        for (const outro of ["quartos", "tipo", "negocio"] as const) {
          if (acham(nova).length > 0) break;
          if (outro !== eixo) nova[outro] = undefined;
        }
        setEstado({ escolha: nova, rodada: rodada + 1 });
      },
      limpar: () => setEstado({ escolha: {}, rodada: rodada + 1 }),
    };
  }, [fichas, escolha, rodada]);
  return <Contexto.Provider value={estado}>{children}</Contexto.Provider>;
}

const useFiltro = () => useContext(Contexto)!;

/** As opções de cada eixo, tiradas dos imóveis que existem. */
function opcoesDe(fichas: readonly FichaDoFiltro[], eixo: Eixo, idioma?: string): { valor: string; texto: string }[] {
  const t = textosImobiliaria(idioma);
  if (eixo === "negocio") {
    return [
      { valor: "venda", texto: t.comprar },
      { valor: "aluguel", texto: t.alugar },
    ].filter(({ valor }) => fichas.some((f) => f.negocios.includes(valor)));
  }
  if (eixo === "tipo") {
    const tipos = new Map<string, string>();
    for (const { tipo } of fichas) if (tipo && !tipos.has(chave(tipo))) tipos.set(chave(tipo), tipo);
    return [...tipos].map(([valor, texto]) => ({ valor, texto }));
  }
  const numeros = [...new Set(fichas.flatMap((f) => (f.quartos ? [Math.floor(f.quartos)] : [])))].sort((a, b) => a - b);
  // O menor número é a lista inteira: não é uma escolha.
  const doMenor = fichas.every((f) => f.quartos) ? numeros.slice(1) : numeros;
  return doMenor.slice(0, 3).map((n) => ({ valor: String(n), texto: t.quartosOuMais(n) }));
}

export function BotoesDoFiltro({ eixos, idioma }: { eixos: readonly Eixo[]; idioma?: string }) {
  const { fichas, escolha, escolher } = useFiltro();
  const t = textosImobiliaria(idioma);
  const nomes: Record<Eixo, string> = { negocio: `${t.comprar} / ${t.alugar}`, tipo: t.tipo, quartos: t.quartos };
  const grupos = eixos
    .map((eixo) => ({ eixo, opcoes: opcoesDe(fichas, eixo, idioma) }))
    .filter(({ eixo, opcoes }) => opcoes.length > (eixo === "quartos" ? 0 : 1));
  if (grupos.length === 0) return null;
  return (
    <div className="im-filtro">
      {grupos.map(({ eixo, opcoes }) => (
        <div key={eixo} role="group" aria-label={nomes[eixo]} data-eixo={eixo}>
          {eixo === "quartos" && <span aria-hidden="true">{t.quartos}</span>}
          {opcoes.map(({ valor, texto }) => (
            <button
              key={valor}
              type="button"
              aria-label={eixo === "quartos" ? texto : undefined}
              aria-pressed={escolha[eixo] === valor} onClick={() => escolher(eixo, valor)}
            >
              {eixo === "quartos" ? `${valor}+` : texto}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Quantos imóveis a escolha acha, e a volta para a lista inteira. */
export function Contagem({ idioma }: { idioma?: string }) {
  const { visiveis, escolha, limpar } = useFiltro();
  const t = textosImobiliaria(idioma);
  return (
    <p className="im-contagem" role="status">
      <span>{t.contagem(visiveis.size)}</span>
      {Object.values(escolha).some(Boolean) && (
        <button type="button" onClick={limpar}>
          {t.verTodos}
        </button>
      )}
    </p>
  );
}

/** "2 de 5", contado no que está à vista. */
export function Posicao({ i, idioma }: { i: number; idioma?: string }) {
  const { visiveis } = useFiltro();
  const lugar = [...visiveis].indexOf(i) + 1;
  return <p className="im-posicao">{lugar > 0 && textosImobiliaria(idioma).posicao(lugar, visiveis.size)}</p>;
}

/** Um trecho da lista ("Para alugar"). Some junto com o último imóvel dele. */
export function Grupo({ imoveis, id, children }: { imoveis: readonly number[]; id?: string; children: ReactNode }) {
  const { visiveis } = useFiltro();
  return (
    <div id={id} className="im-grupo" hidden={!imoveis.some((i) => visiveis.has(i))}>
      {children}
    </div>
  );
}

/**
 * Os imóveis do menor ao maior preço. A ordem é a de quando a página abriu:
 * preço mudado ao vivo troca o número no lugar, sem a linha pular de lugar na
 * frente do cliente.
 */
export function DoMenorAoMaior({ imoveis }: { imoveis: readonly { i: number; valor?: number; cartao: ReactNode }[] }) {
  const [ordem] = useState(() =>
    [...imoveis].sort((x, y) => (x.valor ?? Infinity) - (y.valor ?? Infinity)).map(({ i }) => i),
  );
  const lugar = (i: number) => (ordem.includes(i) ? ordem.indexOf(i) : ordem.length + i);
  return [...imoveis].sort((x, y) => lugar(x.i) - lugar(y.i)).map(({ i, cartao }) => <Fragment key={i}>{cartao}</Fragment>);
}

/** Um imóvel da lista. Fica no HTML sempre; a escolha só o esconde. */
export function ImovelDaLista({ i, semFoto, children }: { i: number; semFoto?: boolean; children: ReactNode }) {
  const { visiveis, rodada } = useFiltro();
  return (
    <li
      className="im-imovel"
      hidden={!visiveis.has(i)}
      data-im-sem-foto={semFoto ? "" : undefined}
      data-im-rodada={rodada === 0 ? undefined : rodada % 2}
      style={{ "--i": [...visiveis].indexOf(i) } as CSSProperties}
    >
      {children}
    </li>
  );
}
