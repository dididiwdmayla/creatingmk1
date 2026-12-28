import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { ResultadoImportacao } from "@/lib/demos/avulsas/googleMaps";
import { AvisoJaExiste } from "../AvisoJaExiste";

const BASE: ResultadoImportacao = {
  identidade: { placeId: "p", nome: "Café Central", endereco: "Av. Brasil, 10" },
  origem: "lead",
  conferir: false,
  leadExistente: {
    id: "p",
    nome: "Café Central",
    status: "contactado",
    descartado: false,
    contato: { nome: "Beto", em: "2026-12-12T15:00:00.000Z" },
    outros: 0,
  },
  avulsasExistentes: [],
};

function texto(resultado: ResultadoImportacao) {
  return renderToStaticMarkup(
    <AvisoJaExiste resultado={resultado} buscando={false} onBuscarMesmoAssim={() => {}} />,
  );
}

describe("AvisoJaExiste", () => {
  it("diz que já é lead, o status, quem contatou e quando, com as duas saídas", () => {
    const html = texto(BASE);
    expect(html).toContain("Já é lead · Contactado · Beto contatou em 12/12");
    expect(html).toContain("Nada foi gasto");
    expect(html).toContain('href="/leads/p"');
    expect(html).toContain("Buscar no Google mesmo assim");
  });

  it("vindo do Google, o aviso é o mesmo, sem oferecer a busca de novo", () => {
    const html = texto({ ...BASE, origem: "google" });
    expect(html).toContain("Já é lead · Contactado · Beto contatou em 12/12");
    expect(html).not.toContain("mesmo assim");
  });

  it("dúvida e demo avulsa com o mesmo nome aparecem por extenso", () => {
    const html = texto({
      ...BASE,
      origem: "google",
      conferir: true,
      leadExistente: null,
      avulsasExistentes: [
        { id: "u", nome: "Café Central", criadoPor: "Ana", criadoEm: "2026-12-20T15:00:00.000Z" },
      ],
    });
    expect(html).toContain("Confira se é este comércio");
    expect(html).toContain("criada por Ana em 20/12");
    expect(html).toContain('href="/demos-avulsas/u/editar"');
  });
});
