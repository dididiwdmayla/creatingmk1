"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";

import { useReflui } from "@/lib/demos/animacao/useReflui";
import type { AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { simboloMoeda } from "@/lib/demos/precos";
import type { DemoServico } from "@/lib/demos/types";
import { CarCard } from "./CarCard";
import type { MultimarcasComposicao } from "@/lib/demos/types";
import {
  categoriasDoEstoque,
  formatarInteiro,
  parcelaMensal,
  PREMISSA_FINANCIAMENTO as PARCELA_LISTA,
  faixaDoHash,
  faixasDePreco,
  rotuloFaixa,
  TODAS_CATEGORIAS,
  valorNaFaixa,
} from "./logic";

/**
 * Como o estoque se deixa recortar (§3 do plano: "o estoque sempre se
 * deixa recortar" — por categoria OU por faixa de preço, conforme a
 * variante; a vitrine da Garagem, de poucos carros, não recorta).
 */
export type ModoFiltro = "categoria" | "faixa" | "nenhum";

/** Largura da foto do carro em cada desenho do estoque (ver ImagemDemo). */
const LARGURA_DA_FOTO: Record<MultimarcasComposicao["estoque"], string> = {
  grade: "(min-width: 640px) 356px, 90vw",
  lista: "202px",
  vitrine: "(min-width: 1024px) 1056px, 90vw",
  tabela: "134px",
};

/** Duração da saída de um card (e quanto ele fica montado para sair). */
const SAIDA_MS = 350;

/**
 * Pills de filtro (a pílula ativa desliza da opção antiga para a nova, só
 * por transform) + grid de veículos que reflui suavemente ao filtrar
 * (`useReflui`: quem fica desliza, quem chega cresce, quem sai encolhe).
 */
export function CarFilterGrid({
  servicos,
  imagens,
  imagensAlt,
  ctaDetalhes,
  ctaInteresse,
  textoGarantia,
  whatsapp,
  idioma,
  moeda,
  modoFiltro = "categoria",
  simulavel = false,
  desenho = "grade",
  agenda,
}: {
  servicos: DemoServico[];
  imagens: Record<string, string>;
  /** Texto alternativo por slot (ver DemoData.imagensAlt). */
  imagensAlt?: Record<string, string>;
  ctaDetalhes?: string;
  ctaInteresse?: string;
  textoGarantia?: string;
  whatsapp?: string;
  agenda?: AgendaNaSkin;
  idioma?: string;
  moeda?: string;
  modoFiltro?: ModoFiltro;
  /** Seção `simulador` visível — liga "simular este carro" nos cards. */
  simulavel?: boolean;
  /** O desenho do estoque (knob `estoque` da composição). */
  desenho?: MultimarcasComposicao["estoque"];
}) {
  const m = microcopiaDemo(idioma);
  const faixas = faixasDePreco(servicos);
  const opcoes =
    modoFiltro === "categoria"
      ? categoriasDoEstoque(servicos).map((id) => ({ id, rotulo: id === TODAS_CATEGORIAS ? m.todos : id }))
      : modoFiltro === "faixa" && faixas.length > 0
        ? [
            { id: TODAS_CATEGORIAS, rotulo: m.todos },
            ...faixas.map((f) => ({ id: f.id, rotulo: rotuloFaixa(f, m, idioma, moeda) })),
          ]
        : [];
  const [filtro, setFiltro] = useState(TODAS_CATEGORIAS);

  // Busca por faixa: o hash `#faixa-N` (os botões da abertura do Pátio são
  // links para ele) escolhe a faixa — na chegada e a cada troca de hash.
  // Sem JavaScript, o mesmo link cai nas âncoras abaixo e mostra o estoque
  // inteiro, que é o comportamento certo sem filtro.
  useEffect(() => {
    if (modoFiltro !== "faixa") return;
    const lerHash = () => {
      const id = faixaDoHash(window.location.hash, faixasDePreco(servicos));
      if (id) setFiltro(id);
    };
    lerHash();
    window.addEventListener("hashchange", lerHash);
    return () => window.removeEventListener("hashchange", lerHash);
  }, [modoFiltro, servicos]);

  // A parcela da lista: a premissa com que o simulador abre
  // (PREMISSA_FINANCIAMENTO) — o número que a pessoa reencontra ao clicar
  // em "simular este carro".
  const simbolo = simboloMoeda(idioma, moeda);
  const parcelaDe = (valor: number | undefined) =>
    valor === undefined
      ? undefined
      : {
          valor: m.parcelaEm(
            PARCELA_LISTA.parcelas,
            `${simbolo} ${formatarInteiro(parcelaMensal(valor * (1 - PARCELA_LISTA.entrada), PARCELA_LISTA.taxa, PARCELA_LISTA.parcelas), idioma)}`,
          ),
          legenda: m.comEntrada(Math.round(PARCELA_LISTA.entrada * 100)),
        };

  const comIndice = servicos.map((servico, index) => ({ servico, index }));
  const faixaAtiva = faixas.find((f) => f.id === filtro);
  const filtrados =
    filtro === TODAS_CATEGORIAS || modoFiltro === "nenhum"
      ? comIndice
      : faixaAtiva
        ? comIndice.filter(({ servico }) => valorNaFaixa(servico.precoValor, faixaAtiva))
        : comIndice.filter(({ servico }) => servico.categoria === filtro);

  // Quem saiu do filtro continua montado pelo tempo de encolher.
  const ids = filtrados.map(({ index }) => index);
  const chave = ids.join(",");
  const [presentes, setPresentes] = useState({ chave, ids });
  if (presentes.chave !== chave) {
    setPresentes({ chave, ids: [...new Set([...presentes.ids, ...ids])] });
  }
  useEffect(() => {
    const t = setTimeout(() => {
      setPresentes((p) =>
        p.chave === chave ? { chave, ids: chave ? chave.split(",").map(Number) : [] } : p,
      );
    }, SAIDA_MS);
    return () => clearTimeout(t);
  }, [chave]);
  const naTela = comIndice.filter(({ index }) => presentes.ids.includes(index));

  const gradeRef = useRef<HTMLDivElement>(null);
  useReflui(gradeRef, naTela.map(({ index }) => index).join(","));

  const pilulaRef = useRef<HTMLSpanElement>(null);
  const pilulaAntes = useRef<{ x: number; largura: number } | null>(null);
  useLayoutEffect(() => {
    const pilula = pilulaRef.current;
    const botao = pilula?.parentElement;
    if (!pilula || !botao) return;
    const agora = { x: botao.offsetLeft, largura: botao.offsetWidth };
    const antes = pilulaAntes.current;
    pilulaAntes.current = agora;
    if (!antes || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    pilula.animate(
      [
        {
          transformOrigin: "left",
          transform: `translateX(${antes.x - agora.x}px) scaleX(${antes.largura / agora.largura})`,
        },
        { transformOrigin: "left", transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(0.2,0.9,0.25,1)" },
    );
  }, [filtro]);

  return (
    <div>
      {/* Alvos das âncoras de faixa — caixa zero, no topo do estoque. */}
      {faixas.map((f) => (
        <span key={f.id} id={f.id} aria-hidden="true" className="block scroll-mt-28" />
      ))}
      {opcoes.length > 1 && (
        <div className="mm-filtro relative mb-[30px]">
          <div
            role="group"
            aria-label={modoFiltro === "faixa" ? m.faixaDePreco : undefined}
            className="flex gap-1.5 overflow-x-auto p-1"
            style={{
              maskImage: "linear-gradient(90deg, transparent, #000 20px, #000 calc(100% - 20px), transparent)",
              scrollbarWidth: "none",
            }}
          >
            {opcoes.map(({ id, rotulo }) => {
              const ativo = id === filtro;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={ativo}
                  onClick={() => setFiltro(id)}
                  className="relative z-[1] flex-none whitespace-nowrap rounded-full border px-5 py-[11px] font-[family-name:var(--d-corpo)] text-[13px] font-semibold tracking-[0.5px] transition-colors"
                  style={{
                    borderColor: ativo ? "transparent" : "var(--d-border)",
                    color: ativo ? "var(--d-accent-texto, var(--d-accent))" : "var(--d-muted)",
                  }}
                >
                  {ativo && (
                    <span
                      ref={pilulaRef}
                      className="absolute inset-0 -z-[1] rounded-full border"
                      style={{
                        background: "color-mix(in srgb, var(--d-accent) 8%, transparent)",
                        borderColor: "color-mix(in srgb, var(--d-accent) 55%, transparent)",
                      }}
                    />
                  )}
                  {rotulo}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* O estoque que chega no HTML do servidor já está no estado final:
          entrada e saída só existem depois de um filtro. */}
      <div ref={gradeRef} className="mm-carros">
        {naTela.map(({ servico, index }) => {
          const saindo = !ids.includes(index);
          return (
            <div
              key={index}
              data-reflui={index}
              className="mm-carro-celula"
              style={
                saindo
                  ? ({
                      "--d-abertura-de": "scale(0.86)",
                      animation: `d-saida ${SAIDA_MS}ms cubic-bezier(0.2,0.9,0.25,1) forwards`,
                      pointerEvents: "none",
                    } as CSSProperties)
                  : undefined
              }
            >
              <CarCard
                servico={servico}
                index={index}
                sizes={LARGURA_DA_FOTO[desenho]}
                imagem={imagens[`carro-${index + 1}`] ?? Object.values(imagens)[0]}
                alt={imagensAlt?.[`carro-${index + 1}`]}
                ctaDetalhes={ctaDetalhes}
                ctaInteresse={ctaInteresse}
                textoGarantia={textoGarantia}
                whatsapp={whatsapp}
                agenda={agenda}
                idioma={idioma}
                moeda={moeda}
                simulavel={simulavel}
                parcela={desenho === "lista" ? parcelaDe(servico.precoValor) : undefined}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
