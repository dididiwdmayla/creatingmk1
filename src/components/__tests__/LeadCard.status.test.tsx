import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Lead } from "@/lib/leads/types";
import type { Densidade } from "@/lib/usuarios/preferencias";
import { LeadCard } from "../LeadCard";
import { LegendaStatus } from "../StatusBadge";

const LEAD: Lead = {
  placeId: "p",
  nome: "Barbearia do Zé",
  status: "contactado",
  enriquecido: false,
  criadoEm: "2026-12-01T00:00:00.000Z",
  atualizadoEm: "2026-12-01T00:00:00.000Z",
};

function card(densidade: Densidade) {
  return renderToStaticMarkup(
    <LeadCard lead={LEAD} cores={{}} score={0} nomes={{}} densidade={densidade} onChange={() => {}} />,
  );
}

/** O status fora do `sr-only`: o que dá para LER na tela. */
const escrito = (html: string) =>
  html.replace(/<span class="sr-only">.*?<\/span>/g, "").replace(/title="[^"]*"/g, "");

describe("status na lista de leads", () => {
  it.each([1, 2, 3, 4] as const)("aparece escrito em %i coluna(s)", (densidade) => {
    expect(escrito(card(densidade))).toContain("Contactado");
  });

  it("em 4 colunas, a palavra é da tela larga e o símbolo é do celular", () => {
    expect(card(4)).toMatch(/hidden sm:flex.*Contactado/);
    expect(card(4)).toContain("sm:hidden");
  });

  it("a legenda diz os quatro", () => {
    const html = escrito(renderToStaticMarkup(<LegendaStatus />));
    for (const rotulo of ["Novo", "Contactado", "Respondeu", "Fechado"]) {
      expect(html).toContain(rotulo);
    }
  });
});
