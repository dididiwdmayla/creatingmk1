"use client";

import { useId } from "react";

import { opcoesDeModo, tituloDaEscolha, type ModoAgenda } from "@/lib/demos/agendaPor";
import type { ModuloId } from "@/lib/simulacao/tipos";

/**
 * "Como o cliente agenda": as três opções, cada uma em uma frase. A mesma peça
 * na aba Estrutura, na aba Simulação, na janela Apresentar e no Config, porque
 * é o mesmo campo.
 */
export function EscolhaAgenda({
  modulos,
  titulo = tituloDaEscolha(modulos),
  valor,
  nota,
  onChange,
}: {
  /** Os ligados nesta demo: dizem o que "Pelo site" abre, e o nome do bloco. */
  modulos: readonly ModuloId[];
  titulo?: string;
  /** Ausente = ninguém escolheu: nenhuma opção marcada. */
  valor?: ModoAgenda;
  nota?: string;
  onChange(modo: ModoAgenda): void;
}) {
  const grupo = useId();
  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5 disabled:opacity-60">
      <legend className="mb-1.5 text-sm font-semibold text-foreground">{titulo}</legend>
      {opcoesDeModo(modulos).map((o) => (
        <label
          key={o.modo}
          className={`flex min-h-11 cursor-pointer gap-2.5 rounded border px-3 py-2.5 ${
            o.modo === valor ? "border-accent bg-accent/10" : "border-line hover:border-ink-muted"
          }`}
        >
          <input
            type="radio"
            name={grupo}
            value={o.modo}
            checked={o.modo === valor}
            onChange={() => onChange(o.modo)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">{o.nome}</span>
            <span className="block text-xs text-ink-muted">{o.nota}</span>
          </span>
        </label>
      ))}
      {nota && <p className="text-xs text-ink-muted">{nota}</p>}
    </fieldset>
  );
}
