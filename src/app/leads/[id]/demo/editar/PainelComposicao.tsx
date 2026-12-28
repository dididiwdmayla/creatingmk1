"use client";

import { useState } from "react";

import { Button } from "@/components/Button";
import {
  EIXOS_ACABAMENTO,
  NOME_DIRECAO,
  NOME_EIXO,
  NOME_VALOR,
  formatosAprovados,
  formatoDe,
  oQueFalta,
} from "@/lib/demos/composicao";

import type { ComposicaoDoEditor } from "./composicaoEditor";

/**
 * A composição na aba Estrutura: o bloco do alto, a linha de cada seção e a
 * barra do modo sorteio no celular. Todo estado sai em texto ("Combinação 4
 * de 7", "Travada"): quem lê a página como texto vê o mesmo que quem olha.
 */

const TITULO = "text-xs font-semibold uppercase tracking-wide text-ink-muted";
const BOTAO =
  "min-h-11 rounded border border-line px-3 text-xs font-medium text-foreground hover:border-accent disabled:opacity-40 disabled:hover:border-line";

/** "Combinação 4 de 7", ou que a página está como o template nasceu. */
export function estadoDaCombinacao(comp: ComposicaoDoEditor): string {
  if (comp.ehOriginal)
    return comp.total > 1 ? `Original do template (${comp.posicao} de ${comp.total})` : "Original do template";
  return `Combinação ${comp.posicao} de ${comp.total}`;
}

function Codigo({ comp }: { comp: ComposicaoDoEditor }) {
  const [copiado, setCopiado] = useState(false);
  const [colado, setColado] = useState("");
  const [erro, setErro] = useState<string | undefined>();

  async function copiar() {
    if (!comp.codigo) return;
    try {
      await navigator.clipboard.writeText(comp.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErro("Não deu para copiar. Selecione o código e copie à mão.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-muted">Código</span>
        <code className="select-all text-sm font-semibold text-foreground">{comp.codigo}</code>
        <button type="button" onClick={copiar} className={`${BOTAO} ml-auto`}>
          {copiado ? "Código copiado" : "Copiar código"}
        </button>
      </div>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const falha = comp.colarCodigo(colado);
          setErro(falha);
          if (!falha) setColado("");
        }}
      >
        <label className="min-w-0 flex-1 text-xs text-ink-muted">
          Usar um código de outra demo deste template
          <input
            type="text"
            value={colado}
            onChange={(e) => setColado(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="mt-1 min-h-11 w-full rounded border border-line bg-surface-2 px-2 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>
        <button type="submit" disabled={!colado.trim()} className={BOTAO}>
          Usar código
        </button>
      </form>
      {erro && (
        <p role="alert" className="text-xs text-critical">
          {erro}
        </p>
      )}
    </div>
  );
}

export function BlocoComposicao({
  comp,
  onOutra,
  onComparar,
}: {
  comp: ComposicaoDoEditor;
  /** Sorteia; no celular, também recolhe o painel e abre a barra. */
  onOutra: () => void;
  onComparar: () => void;
}) {
  const { decl, emUso } = comp;
  if (!decl || !emUso) return null;
  const acabamento = EIXOS_ACABAMENTO.flatMap((eixo) => {
    const valor = emUso.acabamento[eixo];
    return valor ? [`${NOME_EIXO[eixo]}: ${NOME_VALOR[eixo][valor].toLowerCase()}`] : [];
  });

  return (
    <section
      aria-label="Composição"
      className="flex flex-col gap-3 rounded border border-line bg-surface-2 p-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className={TITULO}>Composição</h3>
        <p role="status" className="text-xs font-medium text-foreground">
          {estadoDaCombinacao(comp)}
          {comp.travas.length > 0 &&
            ` · ${comp.travas.length === 1 ? "1 seção travada" : `${comp.travas.length} seções travadas`}`}
        </p>
      </div>
      <p className="text-[11px] text-ink-muted">
        O formato de cada seção, o acabamento e a ordem, montados para este negócio. Textos, fotos e
        cor não mudam.
      </p>

      {comp.doDono && (
        <div role="note" aria-label="Escolha do dono" className="flex flex-col gap-2 rounded border border-accent p-3">
          <p className="text-xs text-foreground">
            <strong className="font-semibold">O dono escolheu esta versão</strong> na apresentação de{" "}
            {new Date(comp.doDono.em).toLocaleDateString("pt-BR")}.
            {comp.doDono.emUso && " É a que está na tela."}
          </p>
          {!comp.doDono.emUso && (
            <Button onClick={comp.usarDoDono} className="min-h-11 w-full">
              Usar a versão do dono
            </Button>
          )}
        </div>
      )}

      <Button onClick={onOutra} className="min-h-11 w-full">
        Outra combinação
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => comp.irPara(-1)}
          disabled={comp.posicao === 1}
          className={BOTAO}
        >
          Voltar uma
        </button>
        <button
          type="button"
          onClick={() => comp.irPara(1)}
          disabled={comp.posicao === comp.total}
          className={BOTAO}
        >
          Avançar uma
        </button>
        <button
          type="button"
          onClick={comp.original}
          disabled={comp.ehOriginal}
          className={`${BOTAO} col-span-2 lg:col-span-1`}
        >
          Original do template
        </button>
        <button type="button" onClick={onComparar} className={`${BOTAO} hidden lg:block`}>
          Comparar três
        </button>
      </div>

      {decl.direcoes.length > 1 && (
        <div role="group" aria-label="Direção">
          <p className="mb-1 text-xs text-ink-muted">Direção</p>
          <div className="flex gap-2">
            {decl.direcoes.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => comp.escolherDirecao(d)}
                aria-pressed={comp.direcao === d}
                className={`min-h-11 flex-1 rounded border px-2 text-xs ${
                  comp.direcao === d
                    ? "border-accent font-semibold text-foreground"
                    : "border-line text-ink-muted hover:border-accent/50"
                }`}
              >
                {NOME_DIRECAO[d]}
                {comp.direcao === d && <span className="sr-only"> (em uso)</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {comp.avisos.length > 0 && (
        <ul role="status" className="flex flex-col gap-1 text-xs text-warning">
          {comp.avisos.map((a) => (
            <li key={a.secao}>{a.texto}</li>
          ))}
        </ul>
      )}

      {comp.porque.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-foreground">Por que ficou assim</h4>
          <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 text-xs text-ink-secondary">
            {comp.porque.map((frase) => (
              <li key={frase}>{frase}</li>
            ))}
          </ul>
        </div>
      )}
      {acabamento.length > 0 && (
        <p className="text-xs text-ink-muted">Acabamento. {acabamento.join("; ")}.</p>
      )}
      <Codigo comp={comp} />
    </section>
  );
}

/** Os formatos da seção pelo nome, e as duas ações dela. */
export function ComposicaoDaSecao({ comp, secao }: { comp: ComposicaoDoEditor; secao: string }) {
  const { decl, emUso, fatos } = comp;
  if (!decl?.secoes[secao] || !emUso || !fatos) return null;
  const aprovados = formatosAprovados(decl, secao, comp.personalidade);
  const atual = formatoDe(decl, secao, emUso.formatos[secao]);
  // Quem já publicou com um formato reprovado depois continua com ele.
  const lista = atual && !aprovados.includes(atual) ? [atual, ...aprovados] : aprovados;
  if (lista.length < 2) return null;
  const nome = comp.nomes[secao] ?? secao;
  const travada = comp.travas.includes(secao);

  return (
    <div className="mt-2 flex items-end gap-2">
      <label className="min-w-0 flex-1 text-[10px] uppercase tracking-wide text-ink-muted">
        Formato
        <select
          value={atual?.id}
          onChange={(e) => comp.trocarFormato(secao, e.target.value)}
          aria-label={`Formato de ${nome}`}
          className="mt-1 min-h-11 w-full rounded border border-line bg-surface-2 px-2 text-sm normal-case tracking-normal text-foreground outline-none focus:border-accent"
        >
          {lista.map((f) => {
            const falta = f.id === atual?.id ? undefined : oQueFalta(secao, f, fatos);
            return (
              <option key={f.id} value={f.id} disabled={Boolean(falta)}>
                {falta ? `${f.nome} (${falta})` : f.nome}
              </option>
            );
          })}
        </select>
      </label>
      <button
        type="button"
        onClick={() => comp.alternarTrava(secao)}
        aria-pressed={travada}
        aria-label={travada ? `${nome}: travada. Destravar` : `Travar ${nome}`}
        className={`min-h-11 shrink-0 rounded border px-3 text-xs ${
          travada
            ? "border-accent font-semibold text-foreground"
            : "border-line text-ink-muted hover:border-accent/50"
        }`}
      >
        {travada ? "Travada" : "Travar"}
      </button>
    </div>
  );
}

/**
 * Modo sorteio: no celular o painel recolhe e só esta barra fica, embaixo da
 * prévia (não em cima dela), com o site inteiro à vista.
 */
export function BarraSorteio({
  comp,
  secao,
  tocada,
  onPronto,
}: {
  comp: ComposicaoDoEditor;
  /** A seção à vista na prévia, ou a que a pessoa tocou. */
  secao: string | undefined;
  tocada: boolean;
  onPronto: () => void;
}) {
  const nome = secao ? (comp.nomes[secao] ?? secao) : undefined;
  const travada = secao !== undefined && comp.travas.includes(secao);
  const formato = secao && comp.decl ? formatoDe(comp.decl, secao, comp.emUso?.formatos[secao]) : undefined;

  return (
    <section
      aria-label="Sorteio de combinação"
      className="flex shrink-0 flex-col gap-2 border-t border-line bg-surface px-3 pb-3 pt-2 md:hidden"
    >
      <p role="status" className="truncate text-xs text-ink-muted">
        <span className="font-semibold text-foreground">{estadoDaCombinacao(comp)}</span>
        {nome && ` · ${nome}${formato ? `: ${formato.nome}` : ""}${travada ? " · Travada" : ""}`}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => comp.irPara(-1)}
          disabled={comp.posicao === 1}
          className={BOTAO}
        >
          Voltar
        </button>
        <Button onClick={comp.outra} className="min-h-11 flex-1">
          Outra
        </Button>
        <button type="button" onClick={onPronto} className={BOTAO}>
          Pronto
        </button>
      </div>
      {secao && comp.decl?.secoes[secao] && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => comp.alternarTrava(secao)}
            aria-pressed={travada}
            className={`${BOTAO} min-w-0 flex-1 truncate ${travada ? "border-accent" : ""}`}
          >
            {travada ? `Destravar ${nome}` : `Travar ${nome}`}
          </button>
          {tocada && (
            <button
              type="button"
              onClick={() => comp.trocarSecao(secao)}
              disabled={travada}
              className={`${BOTAO} shrink-0`}
            >
              Trocar só esta
            </button>
          )}
        </div>
      )}
    </section>
  );
}
