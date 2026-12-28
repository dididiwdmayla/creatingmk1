import { describe, expect, it } from "vitest";

import { linhaDaVersao } from "@/lib/versao";

describe("linha da versão no ar", () => {
  it("mostra data e hora de São Paulo e o commit curto", () => {
    expect(linhaDaVersao("02c326f0123456789", "2026-12-28T08:43:00.000Z")).toBe(
      "No ar: versão de 28/12 às 05:43 · 02c326f",
    );
  });

  it("sem o commit da Vercel, é versão local", () => {
    expect(linhaDaVersao("", "2026-12-28T08:43:00.000Z")).toBe("versão local");
  });
});
