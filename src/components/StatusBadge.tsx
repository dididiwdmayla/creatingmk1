import { LEAD_STATUSES, ROTULO_STATUS, type LeadStatus } from "@/lib/leads/types";

/**
 * Status do lead é ordinal (posição no funil), não identidade — por isso um
 * único hue em degraus de luminância (ver globals.css), não cores
 * categóricas distintas. Cor da letra escolhida por luminância do degrau.
 * A FORMA do badge é o segundo canal (além do texto): quadrada e discreta
 * no início do funil, ganhando "abertura" (pill) e um marcador de progresso
 * conforme o lead avança — nunca só a cor carrega o degrau.
 */
const STYLES: Record<
  LeadStatus,
  { className: string; shape: string; mark: string }
> = {
  novo: {
    className: "bg-status-novo text-white",
    shape: "rounded-[3px]",
    mark: "○",
  },
  contactado: {
    className: "bg-status-contactado text-white",
    shape: "rounded-[3px]",
    mark: "◐",
  },
  respondeu: {
    className: "bg-status-respondeu text-black",
    shape: "rounded-full",
    mark: "◑",
  },
  fechado: {
    className: "bg-status-fechado text-black",
    shape: "rounded-full",
    mark: "●",
  },
};

/**
 * Quatro tamanhos, um significado. `curto` é o status por extenso em letra
 * miúda, para as colunas estreitas: quem abre a lista precisa LER quem já foi
 * contatado. `ponto` só sobra onde a palavra não cabe (4 colunas no celular),
 * e lá a lista mostra a `LegendaStatus` em cima. Em todos, o glifo de
 * progresso (○◐◑●) e a forma (quadrada no começo do funil, pill no fim)
 * continuam, porque cor sozinha não decide nada.
 */
export type VarianteStatus = "completo" | "curto" | "ponto";

export function StatusBadge({
  status,
  variante = "completo",
}: {
  status: LeadStatus;
  variante?: VarianteStatus;
}) {
  const { className, shape, mark } = STYLES[status];
  const label = ROTULO_STATUS[status];

  if (variante !== "ponto") {
    const tamanho =
      variante === "curto"
        ? "gap-0.5 whitespace-nowrap px-1 py-0.5 text-[10px] leading-none"
        : "gap-1 px-2 py-0.5 text-xs uppercase tracking-wide";
    return (
      <span
        className={`inline-flex shrink-0 items-center font-semibold ${tamanho} ${shape} ${className}`}
      >
        <span aria-hidden className={variante === "curto" ? "text-[8px]" : "text-[0.65rem] leading-none"}>
          {mark}
        </span>
        {label}
      </span>
    );
  }

  // Caixa com altura e largura EXPLÍCITAS: o glifo sozinho não dá corpo ao
  // elemento, e um selo de caixa zerada some da tela sem quebrar nada (ver
  // [data-ponto-busca] e o portão de --so=listas).
  return (
    <span
      title={label}
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-[7px] leading-none ${shape} ${className}`}
    >
      <span aria-hidden>{mark}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** O que cada símbolo quer dizer, para a lista em que o status não cabe escrito. */
export function LegendaStatus({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary ${className}`}>
      {LEAD_STATUSES.map((status) => (
        <span key={status} className="inline-flex items-center gap-1">
          <span aria-hidden className="inline-flex">
            <StatusBadge status={status} variante="ponto" />
          </span>
          {ROTULO_STATUS[status]}
        </span>
      ))}
      <span className="inline-flex items-center gap-1">
        <span
          aria-hidden
          className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] bg-warning text-[9px] font-bold leading-none text-black"
        >
          A
        </span>
        Inicial de quem já contatou
      </span>
    </p>
  );
}
