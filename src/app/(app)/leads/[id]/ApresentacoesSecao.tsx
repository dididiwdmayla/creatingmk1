"use client";

import { useEffect, useState } from "react";

import { api } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { duracaoEmTexto } from "@/lib/simulacao/resumo";
import type { RegistroDeApresentacao } from "@/lib/simulacao/tipos";
import { NOMES_RECURSOS, recursosPorAtencao } from "@/lib/simulacao/uso";

/**
 * As apresentações feitas a este lead: quando, por quem, o que foi usado e o
 * que levou mais toques. Só leitura: não muda status nem conta como contato.
 */
export function ApresentacoesSecao({ leadId, nomes }: { leadId: string; nomes: Record<string, string> }) {
  const [lista, setLista] = useState<RegistroDeApresentacao[]>([]);

  useEffect(() => {
    let ignore = false;
    api
      .listApresentacoes(leadId)
      .then(({ apresentacoes }) => {
        if (!ignore) setLista(apresentacoes);
      })
      .catch(() => {
        // Histórico é cortesia: a ficha segue sem ele.
      });
    return () => {
      ignore = true;
    };
  }, [leadId]);

  if (lista.length === 0) return null;
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Apresentações</h2>
      <ul className="mt-3 flex flex-col gap-4">
        {lista.map((a) => {
          const recursos = recursosPorAtencao(a);
          const maior = recursos[0]?.toques ?? 1;
          return (
            <li key={a.sessao} className="text-sm">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-foreground">{formatDateTime(new Date(a.de).toISOString())}</span>
                <span className="text-xs text-ink-secondary">
                  {a.por && `${nomes[a.por] ?? "usuário removido"} · `}
                  {duracaoEmTexto(a.ate - a.de)}
                </span>
              </p>
              <ul className="mt-2 flex flex-col gap-1.5" aria-label="Recursos usados, do mais tocado ao menos">
                {recursos.map(({ id, toques }) => (
                  <li key={id} className="grid grid-cols-[1fr_5rem_4.5rem] items-center gap-3 text-xs">
                    <span className="text-ink-secondary">{NOMES_RECURSOS[id]}</span>
                    <span className="h-1.5 overflow-hidden rounded bg-line" aria-hidden="true">
                      <span className="block h-full bg-accent" style={{ width: `${(toques / maior) * 100}%` }} />
                    </span>
                    <span className="text-right tabular-nums text-ink-muted">
                      {toques} {toques === 1 ? "toque" : "toques"}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
