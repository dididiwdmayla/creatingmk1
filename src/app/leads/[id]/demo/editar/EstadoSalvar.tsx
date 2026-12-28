import { formatDateShortSP, formatHoraSP } from "@/lib/format";

/**
 * O único lugar do editor que diz se a demo está salva. Um estado por vez, em
 * qualquer largura.
 *
 * A faixa tem altura FIXA e o conteúdo é posicionado sobre ela: erro comprido
 * cresce por cima da prévia, sem empurrar nada.
 */
export function EstadoSalvar({
  salvando,
  erro,
  sujo,
  publicadoEm,
  salvouAgora,
  onTentarDeNovo,
}: {
  salvando: boolean;
  erro: string | null;
  sujo: boolean;
  /** `atualizadoEm` que o servidor devolveu. Ausente = nunca foi salva. */
  publicadoEm?: string;
  /** Salvou nesta visita: basta a hora. */
  salvouAgora: boolean;
  onTentarDeNovo: () => void;
}) {
  const falhou = !salvando && erro !== null;
  const [cor, texto] = salvando
    ? ["text-ink-secondary", "Salvando…"]
    : falhou
      ? ["text-critical", `Não salvou. ${erro}`]
      : sujo
        ? ["text-warning", "Alterações não salvas"]
        : publicadoEm
          ? [
              "text-good",
              salvouAgora
                ? `Publicado às ${formatHoraSP(publicadoEm)}`
                : `Publicado em ${formatDateShortSP(publicadoEm)} às ${formatHoraSP(publicadoEm)}`,
            ]
          : ["text-ink-secondary", "Ainda não publicada"];

  return (
    <div className="relative z-30 h-8 shrink-0">
      <div
        className={`absolute inset-x-0 top-0 flex min-h-8 items-center gap-3 border-b px-3 py-1 text-xs font-medium ${
          falhou ? "border-critical bg-surface" : "border-line bg-surface"
        }`}
      >
        <p role="status" className={`min-w-0 ${cor}`}>
          {texto}
        </p>
        {falhou && (
          <button
            type="button"
            onClick={onTentarDeNovo}
            className="ml-auto shrink-0 rounded border border-critical px-2.5 py-1 font-semibold text-critical hover:bg-critical/10"
          >
            Tentar de novo
          </button>
        )}
      </div>
    </div>
  );
}
