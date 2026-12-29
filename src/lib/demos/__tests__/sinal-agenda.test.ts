import { describe, expect, it } from "vitest";

import { sinalDaAgenda } from "@/lib/leads/hoje";
import type { Lead } from "@/lib/leads/types";

import { completarVisita, type VisitaDemo } from "../visitas";

const visita = (extra: Partial<VisitaDemo> = {}): VisitaDemo => ({ id: "v", em: "2026-01-01T00:00:00Z", interna: false, ...extra });
const lead = (...visitas: VisitaDemo[]) => ({ demoVisitas: visitas }) as Pick<Lead, "demoVisitas">;

describe("o sinal de interesse da agenda pública", () => {
  it("o aviso completa a visita, e confirmar nunca volta a ser só abrir", () => {
    const [abriu] = completarVisita([visita()], "v", { agenda: "abriu" });
    expect(abriu.agenda).toBe("abriu");
    const [confirmou] = completarVisita([abriu], "v", { agenda: "confirmou" });
    expect(completarVisita([confirmou], "v", { agenda: "abriu" })[0].agenda).toBe("confirmou");
    expect(completarVisita([confirmou], "v", { duracaoSegundos: 3 })[0].agenda).toBe("confirmou");
  });

  it("visita interna não conta", () => {
    expect(sinalDaAgenda(lead(visita({ interna: true, agenda: "confirmou" })))).toBeUndefined();
    expect(sinalDaAgenda(lead(visita({ agenda: "abriu" }), visita({ agenda: "confirmou" }), visita()))).toBe("confirmou");
    expect(sinalDaAgenda(lead())).toBeUndefined();
  });
});
