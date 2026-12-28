import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TextoComLinks } from "../TextoComLinks";

const html = (texto: string) =>
  renderToStaticMarkup(<TextoComLinks texto={texto} origem="https://radar.exemplo" />);
const links = (texto: string) => [...html(texto).matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

describe("TextoComLinks", () => {
  it("link do Radar vira link, sem a pontuação da frase", () => {
    expect(links("vê https://radar.exemplo/leads/abc?x=1#y.")).toEqual(["/leads/abc?x=1#y"]);
    expect(links("(https://radar.exemplo/manual)")).toEqual(["/manual"]);
  });

  it("caminho solto de uma tela que existe também", () => {
    expect(links("abre /demos e depois /leads/abc, ok?")).toEqual(["/demos", "/leads/abc"]);
    expect(links("sim e/ou não, 24/7, /naoexiste, /leadsx")).toEqual([]);
  });

  it("outro site, outro protocolo e domínio parecido continuam texto", () => {
    expect(links("https://example.com/leads")).toEqual([]);
    expect(links("javascript:alert(1) http://radar.exemplo/leads")).toEqual([]);
    expect(links("https://radar.exemplo.evil.com/leads https://x@evil.com/leads")).toEqual([]);
  });

  it("HTML no texto é texto", () => {
    const saida = html('<img src=x onerror="alert(1)"> <a href="https://radar.exemplo/config">oi</a>');
    expect(saida).not.toContain("<img");
    expect(saida).toContain("&lt;img");
    expect(saida.match(/<a /g)).toHaveLength(1); // só o que o corte criou
  });

  it("o texto inteiro continua lá", () => {
    const texto = "antes https://radar.exemplo/hoje, meio /demos fim";
    expect(html(texto).replace(/<[^>]+>/g, "")).toBe(texto);
  });
});
