"use client";

import { useEffect, useRef } from "react";

import { coberturaAnimada, type FaixaSecao } from "./cobertura";
import { assinarRolagem } from "./rolagem";

/**
 * Leitura no DOM da cobertura animada (ver ./cobertura.ts, que tem a
 * matemática e o porquê). Os marcadores são os `data-d-secao-anim` que toda
 * skin publica em volta de cada seção (ver ./SecaoMarcada.tsx).
 *
 * Custo: uma consulta e ~10 `getBoundingClientRect` por quadro, e só
 * enquanto a página rola — a assinatura é a do barramento de rolagem (ver
 * ./rolagem.ts, que separa leitura de escrita), e o resultado vai DIRETO
 * pro DOM por um callback (nenhum estado React por quadro).
 *
 * Sobre `prefers-reduced-motion`: esta medição continua rodando. Ela não
 * é movimento autônomo — a opacidade só muda quando a PESSOA rola a
 * página, como um `position: sticky`. Desligá-la faria a demo ignorar a
 * escolha "sem animação nesta seção" justamente para quem pediu menos
 * movimento, que é o contrário do que se quer.
 */

/** Faixas das seções marcadas, em pixels relativos à viewport. */
export function medirFaixas(doc: Document = document): FaixaSecao[] {
  const faixas: FaixaSecao[] = [];
  for (const el of doc.querySelectorAll<HTMLElement>("[data-d-secao-anim]")) {
    const r = el.getBoundingClientRect();
    faixas.push({ topo: r.top, base: r.bottom, animada: el.dataset.dSecaoAnim !== "0" });
  }
  return faixas;
}

export function medirCobertura(anterior: number): number {
  return coberturaAnimada(medirFaixas(), window.innerHeight, anterior);
}

/** Quem quer saber da cobertura (a camada de efeito e o LED). */
const ouvintes = new Set<(valor: number) => void>();
let valorAtual = 1;
let desligarRolagem: (() => void) | undefined;
let beat: ReturnType<typeof setTimeout> | undefined;

/**
 * Assina a cobertura animada. O efeito de fundo e o LED respondem à MESMA
 * pergunta, então a página mede uma vez por quadro e avisa os dois — cada um
 * media por conta própria, com uma escrita de estilo no meio.
 *
 * `aoMudar` é chamado quando o valor muda de verdade (variação mínima de
 * 0.002 — abaixo disso é ruído de subpixel e só geraria repintura à toa).
 * Mede uma vez na assinatura, e de novo num beat seguinte: os marcadores
 * das skins entram no DOM no mesmo commit, mas imagens/fontes ainda mexem
 * nas alturas logo depois.
 */
export function assinarCobertura(aoMudar: (valor: number) => void): () => void {
  let medido = valorAtual;
  const ler = () => {
    medido = medirCobertura(valorAtual);
  };
  const escrever = () => {
    if (Math.abs(medido - valorAtual) < 0.002) return;
    valorAtual = medido;
    for (const ouvinte of ouvintes) ouvinte(valorAtual);
  };

  ouvintes.add(aoMudar);
  if (ouvintes.size === 1) {
    valorAtual = 1;
    ler();
    escrever();
    desligarRolagem = assinarRolagem({ ler, escrever });
    beat = setTimeout(() => {
      ler();
      escrever();
    }, 400);
  } else if (valorAtual !== 1) {
    aoMudar(valorAtual);
  }

  return () => {
    ouvintes.delete(aoMudar);
    if (ouvintes.size > 0) return;
    clearTimeout(beat);
    desligarRolagem?.();
    desligarRolagem = undefined;
  };
}

export function useCoberturaAnimada(aoMudar: (valor: number) => void) {
  const aoMudarRef = useRef(aoMudar);
  useEffect(() => {
    aoMudarRef.current = aoMudar;
  }, [aoMudar]);

  useEffect(() => assinarCobertura((valor) => aoMudarRef.current(valor)), []);
}
