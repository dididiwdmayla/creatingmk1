"use client";

import { useState, type PointerEvent } from "react";

import { posicaoDoFoco, temPonto } from "@/lib/demos/foto/foco";
import type { RecorteDaPrevia } from "@/lib/demos/mensagensPrevia";
import type { FocoImagem } from "@/lib/demos/types";

/**
 * "Ponto principal" de uma foto enviada: um toque no rosto, no farol ou no
 * prato, e todo recorte do template dá a volta ali. Quem não toca na imagem
 * (teclado, leitor de tela) escolhe a posição pelo nome.
 */

const LUGARES: Array<[nome: string, x: number, y: number]> = [
  ["No meio", 50, 50],
  ["No alto, à esquerda", 20, 20],
  ["No alto, ao centro", 50, 20],
  ["No alto, à direita", 80, 20],
  ["No meio, à esquerda", 20, 50],
  ["No meio, à direita", 80, 50],
  ["Embaixo, à esquerda", 20, 80],
  ["Embaixo, ao centro", 50, 80],
  ["Embaixo, à direita", 80, 80],
];

const BOTAO = "min-h-11 rounded border border-line px-3 text-xs text-foreground hover:border-accent";

export function PontoPrincipal({
  nome,
  src,
  foco,
  recortes,
  onAbrir,
  onMudar,
}: {
  /** O espaço da foto, como aparece na lista ("Abertura"). */
  nome: string;
  src: string;
  foco: FocoImagem | undefined;
  /** As caixas em que a prévia desenha esta foto agora; vazio enquanto ela não respondeu. */
  recortes: readonly RecorteDaPrevia[];
  /** Abriu: hora de perguntar os recortes à prévia. */
  onAbrir: () => void;
  onMudar: (foco: FocoImagem) => void;
}) {
  const [aberto, setAberto] = useState(false);
  // Foto enviada antes de o editor guardar a medida: ela sai da própria imagem.
  const [medida, setMedida] = useState<{ largura: number; altura: number } | undefined>(foco);
  const marcado = temPonto(foco);
  const lugar = marcado ? LUGARES.findIndex(([, x, y]) => x === foco.x && y === foco.y) : -1;

  function marcar(x: number, y: number) {
    if (!medida) return;
    onMudar({ largura: medida.largura, altura: medida.altura, x: Math.round(x), y: Math.round(y) });
  }

  function tocar(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    marcar(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  }

  return (
    <div className="mt-1">
      <button
        type="button"
        aria-expanded={aberto}
        onClick={() => {
          if (!aberto) onAbrir();
          setAberto(!aberto);
        }}
        className={`${BOTAO} w-full text-left`}
      >
        <span className="font-medium">Ponto principal</span>
        <span className="text-ink-muted"> de {nome}: {marcado ? "marcado" : "não marcado"}</span>
      </button>
      {aberto && (
        <div className="mt-2 flex flex-col gap-3 rounded border border-line bg-surface-2 p-3">
          <p className="text-xs text-ink-secondary">
            Toque no que não pode sair da foto: o rosto, o farol, o prato. Todos os recortes passam a
            dar a volta nesse ponto.
          </p>
          <div className="relative mx-auto w-fit cursor-crosshair touch-manipulation" onPointerUp={tocar}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a medida sai do arquivo, sem otimizador no meio */}
            <img
              src={src}
              alt={`Foto enviada para ${nome}`}
              draggable={false}
              onLoad={(e) =>
                setMedida({ largura: e.currentTarget.naturalWidth, altura: e.currentTarget.naturalHeight })
              }
              className="block max-h-72 max-w-full select-none"
            />
            {marcado && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black/30 shadow-[0_0_0_2px_#000]"
                style={{ left: `${foco.x}%`, top: `${foco.y}%` }}
              />
            )}
          </div>
          <p role="status" className="text-xs text-foreground">
            {marcado
              ? `Ponto a ${foco.x}% da largura e ${foco.y}% da altura da foto.`
              : "Sem ponto marcado: vale o recorte de sempre."}
          </p>
          <div className="flex items-end gap-2">
            <label className="min-w-0 flex-1 text-xs text-ink-muted">
              Ou escolha onde está o assunto
              <select
                value={lugar}
                disabled={!medida}
                onChange={(e) => {
                  const [, x, y] = LUGARES[Number(e.target.value)] ?? [];
                  if (x !== undefined && y !== undefined) marcar(x, y);
                }}
                className="mt-1 min-h-11 w-full rounded border border-line bg-surface-2 px-2 text-sm text-foreground outline-none focus:border-accent"
              >
                <option value={-1} disabled>
                  {marcado ? "Onde você tocou" : "Escolher"}
                </option>
                {LUGARES.map(([n], i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            {marcado && (
              <button
                type="button"
                onClick={() => onMudar({ largura: foco.largura, altura: foco.altura })}
                className={BOTAO}
              >
                Tirar o ponto
              </button>
            )}
          </div>
          {recortes.length > 0 && (
            <div>
              <p className="text-xs text-ink-muted">
                {recortes.length === 1
                  ? "O recorte que o template usa agora"
                  : `Os ${recortes.length} recortes que o template usa agora`}
              </p>
              <ul className="mt-1.5 flex flex-wrap items-end gap-2">
                {recortes.map((r) => {
                  const escala = 96 / Math.max(r.largura, r.altura);
                  return (
                    <li key={`${r.largura}x${r.altura}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- miniatura da mesma foto já carregada */}
                      <img
                        src={src}
                        alt={`Recorte ${r.largura > r.altura * 1.1 ? "deitado" : r.altura > r.largura * 1.1 ? "em pé" : "quadrado"}`}
                        className="block border border-line object-cover"
                        style={{
                          width: Math.round(r.largura * escala),
                          height: Math.round(r.altura * escala),
                          borderRadius: r.raio,
                          objectPosition: (foco && posicaoDoFoco(foco)) ?? r.posicao,
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
