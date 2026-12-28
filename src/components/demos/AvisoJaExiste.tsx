import Link from "next/link";

import type { ResultadoImportacao } from "@/lib/demos/avulsas/googleMaps";
import { formatDateShortSP } from "@/lib/format";
import { ROTULO_STATUS } from "@/lib/leads/types";

const CAIXA = "rounded border border-warning/40 bg-warning/10 p-2 text-xs text-foreground";

/**
 * O que "Buscar detalhes" encontrou, dito por extenso: de onde vieram os
 * dados, se o comércio já é lead (e quem já falou com ele) e se a página
 * preenchida pode ser de outro comércio.
 */
export function AvisoJaExiste({
  resultado,
  buscando,
  onBuscarMesmoAssim,
}: {
  resultado: ResultadoImportacao;
  buscando: boolean;
  onBuscarMesmoAssim: () => void;
}) {
  const { identidade, origem, conferir, leadExistente: lead, avulsasExistentes } = resultado;
  const partes = lead && [
    "Já é lead",
    ROTULO_STATUS[lead.status],
    lead.contato
      ? `${lead.contato.nome} contatou em ${formatDateShortSP(lead.contato.em)}`
      : lead.status === "novo" && "ninguém contatou ainda",
    lead.descartado && "descartado",
  ];
  return (
    <div role="status" className="mt-2 flex flex-col gap-2">
      <p className="text-xs text-good">
        {origem === "lead"
          ? `Preenchido com os dados do lead "${identidade.nome}". Nada foi gasto.`
          : `Preenchido com os dados do Google de "${identidade.nome}".`}
      </p>
      {conferir && (
        <p className={CAIXA}>
          <strong>Confira se é este comércio:</strong> {identidade.nome}
          {identidade.endereco && `, ${identidade.endereco}`}.
          {lead && lead.outros > 0 &&
            ` ${lead.outros === 1 ? "Há mais 1 lead" : `Há mais ${lead.outros} leads`} com esse nome.`}
        </p>
      )}
      {lead && partes && (
        <div className={CAIXA}>
          <p className="text-sm font-semibold">{partes.filter(Boolean).join(" · ")}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link className="font-semibold text-accent underline" href={`/leads/${lead.id}`}>
              Abrir ficha
            </Link>
            {origem === "lead" && (
              <button
                type="button"
                onClick={onBuscarMesmoAssim}
                disabled={buscando}
                className="font-semibold text-accent underline disabled:opacity-50"
              >
                Buscar no Google mesmo assim
              </button>
            )}
          </div>
        </div>
      )}
      {avulsasExistentes.map((avulsa) => (
        <p key={avulsa.id} className={CAIXA}>
          <strong>Já existe uma demo avulsa com esse nome:</strong> {avulsa.nome}, criada
          {avulsa.criadoPor && ` por ${avulsa.criadoPor}`} em {formatDateShortSP(avulsa.criadoEm)}.{" "}
          <Link
            className="font-semibold text-accent underline"
            href={`/demos-avulsas/${avulsa.id}/editar`}
          >
            Abrir no editor
          </Link>
        </p>
      ))}
    </div>
  );
}
