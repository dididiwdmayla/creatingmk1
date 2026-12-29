import { ROTULO_SINAL, type SinalAgenda } from "@/lib/demos/sinalAgenda";

/** Quem abriu o link mexeu na agenda do site: interesse que a abertura sozinha não conta. */
export function SeloDaAgenda({ sinal }: { sinal: SinalAgenda | undefined }) {
  if (!sinal) return null;
  return (
    <span className="inline-block rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
      {ROTULO_SINAL[sinal]}
    </span>
  );
}
