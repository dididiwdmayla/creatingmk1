"use client";

import { PainelColapsavel } from "@/components/config/PainelColapsavel";
import { Field, INPUT_CLS } from "@/components/config/comum";
import type { PainelFormProps } from "@/components/config/tipos";
import { DIRECOES, NOME_DIRECAO, type Direcao } from "@/lib/demos/composicao/types";

/** Chave da persistência deste painel — ver `PainelColapsavel`. */
export const PAINEL_COMPOSICAO = "composicao-demos";

/** Demo nova nasce com arranjo próprio? Em que direção? */
export function PainelComposicao({ form, onChange }: PainelFormProps) {
  const { ligada, direcao } = form.composicao;
  const mudar = (parte: Partial<typeof form.composicao>) =>
    onChange({ ...form, composicao: { ...form.composicao, ...parte } });
  return (
    <PainelColapsavel
      id={PAINEL_COMPOSICAO}
      titulo="Composição das demos"
      resumo={ligada ? `Ligada, ${NOME_DIRECAO[direcao]}` : "Desligada"}
    >
      <p className="mt-1 text-xs text-ink-muted">
        Ligada, toda demo nova nasce com um arranjo só dela: formato de cada seção, acabamento e
        ordem. Vale para a ficha, a avulsa, o lote e a automação. Demo que já existe não muda.
      </p>
      <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={ligada}
          onChange={(e) => mudar({ ligada: e.target.checked })}
          className="size-4"
        />
        Demo nova nasce com arranjo próprio
      </label>
      <div className="mt-2 max-w-60">
        <Field label="Direção de quem nasce sozinha">
          <select
            value={direcao}
            disabled={!ligada}
            onChange={(e) => mudar({ direcao: e.target.value as Direcao })}
            className={`${INPUT_CLS} min-h-11`}
          >
            {DIRECOES.map((d) => (
              <option key={d} value={d}>
                {NOME_DIRECAO[d]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        Template que não aceita esta direção usa a mais próxima.
      </p>
    </PainelColapsavel>
  );
}
