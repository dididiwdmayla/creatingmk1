"use client";

import { PainelColapsavel } from "@/components/config/PainelColapsavel";
import type { PainelFormProps } from "@/components/config/tipos";
import { EscolhaAgenda } from "@/components/demos/EscolhaAgenda";
import { opcoesDeModo } from "@/lib/demos/agendaPor";
import { PADRAO } from "@/lib/simulacao/nichos";

/** Chave da persistência deste painel — ver `PainelColapsavel`. */
export const PAINEL_COMO_AGENDA = "como-o-cliente-agenda";

/** Como o cliente agenda nas demos que ainda vão nascer. */
export function PainelComoAgenda({ form, onChange }: PainelFormProps) {
  return (
    <PainelColapsavel
      id={PAINEL_COMO_AGENDA}
      titulo="Como o cliente agenda"
      resumo={opcoesDeModo(PADRAO.modulos).find((o) => o.modo === form.agendaPor)?.nome ?? ""}
    >
      <p className="mb-3 mt-1 text-xs text-ink-muted">
        Vale para toda demo nova: ficha, avulsa, lote e automação. Em cada demo dá para trocar na
        aba Estrutura ou na janela Apresentar. Demo que já existe não muda.
      </p>
      <EscolhaAgenda
        titulo="Demo nova nasce com"
        modulos={PADRAO.modulos}
        valor={form.agendaPor}
        onChange={(agendaPor) => onChange({ ...form, agendaPor })}
      />
    </PainelColapsavel>
  );
}
