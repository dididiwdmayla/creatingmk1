import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const ler = (arquivo: string) => readFileSync(arquivo, "utf8");
const CSS = ler("src/app/globals.css");

describe("o que é fixo na tela fica na tela", () => {
  it("a entrada da página não segura o transform depois de terminar", () => {
    // Com fill `both`/`forwards`, a página inteira vira o "chão" de todo
    // `position: fixed` de dentro: a janela centraliza na página comprida, e
    // não na tela, e abre com o topo cortado.
    const regra = /\.page-transition \{([^}]*)\}/.exec(CSS)?.[1] ?? "";
    expect(regra).toContain("radar-fade-in");
    expect(regra).not.toMatch(/\b(both|forwards)\b/);
  });

  it("a altura da faixa de metas em globals.css é a que ela desenha", () => {
    const faixa = ler("src/components/MetaFaixa.tsx");
    for (const [estado, classe, rem] of [
      ["aberta", "h-11", "2.75rem"],
      ["minimizada", "h-8", "2rem"],
    ]) {
      expect(faixa).toMatch(new RegExp(`data-meta-faixa="${estado}" className="[^"]*\\b${classe}\\b`));
      expect(CSS).toMatch(new RegExp(`data-meta-faixa="${estado}"\\]\\) \\{\\s*--app-meta-h: ${rem}`));
    }
    expect(ler("src/components/mensagens/Conversa.tsx")).toContain("100dvh - var(--app-meta-h)");
  });
});
