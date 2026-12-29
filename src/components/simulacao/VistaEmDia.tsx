import { ATRIBUTO_MINUTO } from "@/lib/demos/marcaAgenda";

/** Some com o horário que passou ou foi tomado, sem mexer no resto da página. */
export function VistaEmDia({ fora }: { fora: readonly number[] }) {
  if (fora.length === 0) return null;
  return <style>{`${fora.map((m) => `[${ATRIBUTO_MINUTO}="${m}"]`).join(",")}{visibility:hidden!important}`}</style>;
}
