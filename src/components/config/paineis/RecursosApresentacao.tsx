"use client";

import { useEffect, useRef, useState } from "react";

import { SkeletonRows } from "@/components/Skeleton";
import { PainelColapsavel, usePainelAberto } from "@/components/config/PainelColapsavel";
import { INPUT_CLS, mensagemErroFila } from "@/components/config/comum";
import { api } from "@/lib/api-client";
import type { RecursoId, RotuloRecurso, RotulosRecursos } from "@/lib/simulacao/tipos";
import { NOMES_RECURSOS, RECURSOS } from "@/lib/simulacao/uso";

export const PAINEL_RECURSOS_APRESENTACAO = "recursos-apresentacao";

const OPCOES: Record<RotuloRecurso, string> = {
  incluido: "Incluído no site",
  proxima: "Etapa seguinte",
};

/** O rótulo de cada recurso no resumo que encerra a apresentação. Salva na hora. */
export function RecursosApresentacaoSection() {
  const aberto = usePainelAberto(PAINEL_RECURSOS_APRESENTACAO);
  const [rotulos, setRotulos] = useState<RotulosRecursos | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const jaBuscou = useRef(false);

  useEffect(() => {
    if (!aberto || jaBuscou.current) return;
    jaBuscou.current = true;
    api
      .getRotulosApresentacao()
      .then((r) => setRotulos(r.rotulos))
      .catch((e) => setErro(mensagemErroFila(e, "Falha ao carregar os rótulos")));
  }, [aberto]);

  async function salvar(id: RecursoId, valor: RotuloRecurso | null) {
    setErro(null);
    try {
      setRotulos((await api.putRotulosApresentacao({ [id]: valor })).rotulos);
    } catch (e) {
      setErro(mensagemErroFila(e, "Falha ao salvar o rótulo"));
    }
  }

  const definidos = rotulos && Object.keys(rotulos).length;
  return (
    <PainelColapsavel
      id={PAINEL_RECURSOS_APRESENTACAO}
      titulo="Recursos da apresentação"
      resumo={definidos === null ? undefined : definidos ? `${definidos} de ${RECURSOS.length} definidos` : "tudo a combinar"}
    >
      <p className="mt-1 text-xs text-ink-muted">
        O que o cliente lê ao lado de cada recurso em &ldquo;Ver o que aconteceu&rdquo;, no fim da
        apresentação.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {!rotulos && !erro && <SkeletonRows count={RECURSOS.length} className="h-16 rounded border border-line" />}
        {rotulos &&
          RECURSOS.map((id) => (
            <label key={id} className="flex flex-col gap-1">
              <span className="text-xs text-ink-secondary">{NOMES_RECURSOS[id]}</span>
              <select
                value={rotulos[id] ?? ""}
                onChange={(e) => void salvar(id, (e.target.value || null) as RotuloRecurso | null)}
                className={`${INPUT_CLS} min-h-11`}
              >
                <option value="">A combinar</option>
                {Object.entries(OPCOES).map(([valor, nome]) => (
                  <option key={valor} value={valor}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
          ))}
      </div>
      {erro && (
        <p role="alert" className="mt-2 text-sm text-critical">
          {erro}
        </p>
      )}
    </PainelColapsavel>
  );
}
