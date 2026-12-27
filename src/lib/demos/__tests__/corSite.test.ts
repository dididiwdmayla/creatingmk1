import { describe, expect, it } from "vitest";

import { contrasteWcag } from "../contraste";
import { ajusteDaCor, botaoNoBloco, folhaNaCor, paraLch, pintarPaleta } from "../corSite";
import { SKINS } from "../registry";
import { aplicarTema } from "../tema";
import type { ThemePaleta } from "../types";

/** As 12 cores de letreiro da prova: as fortes, as difíceis e as sem matiz. */
const CORES = {
  vermelho: "#c8102e",
  vinho: "#6b1024",
  laranja: "#f26a1b",
  amarelo: "#f7c600",
  verde: "#2f9e44",
  verdeEscuro: "#0f4d2e",
  azul: "#1b6fd8",
  azulMarinho: "#14284f",
  roxo: "#6a2fb5",
  preto: "#000000",
  cinza: "#808080",
  branco: "#ffffff",
};
const NEUTRAS = [CORES.preto, CORES.cinza, CORES.branco];
const PRESETS = SKINS.flatMap((skin) =>
  skin.themePresets.map((tema) => [`${skin.id}/${tema.id}`, tema.paleta] as const),
);
const planos = (p: ThemePaleta) => [p.fundo, p.fundoAlt, p.fundoElevado];
/** Arredondar para 8 bits por canal move o contraste na segunda casa. */
const FOLGA = 0.03;

/** [r, g, b, alfa] de `#rrggbb` ou `rgba()` (há paleta com texto suave translúcido). */
function canais(cor: string): number[] {
  if (cor.startsWith("#")) return [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
  return cor.match(/[\d.]+/g)!.map(Number);
}
function contraste(tinta: string, plano: string): number {
  const [r, g, b, alfa = 1] = canais(tinta);
  const visto = canais(plano).map((v, i) => Math.round(v + ([r, g, b][i] - v) * alfa));
  return contrasteWcag(`#${visto.map((v) => v.toString(16).padStart(2, "0")).join("")}`, plano);
}
const sobraDeMatiz = (cor: string) => {
  const [r, g, b] = canais(cor);
  return Math.max(r, g, b) - Math.min(r, g, b);
};

describe("pintarPaleta: toda personalidade em 12 cores de letreiro", () => {
  it("cobre todas as personalidades do registro", () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(52);
  });

  it.each(PRESETS)("%s continua legível", (_, p) => {
    for (const [nome, cor] of Object.entries(CORES)) {
      const n = pintarPaleta(p, cor);
      for (const tinta of ["texto", "textoSuave"] as const)
        planos(n).forEach((plano, i) =>
          expect(contraste(n[tinta], plano), `${nome}: ${tinta} no plano ${i}`).toBeGreaterThanOrEqual(
            Math.min(4.5, contraste(p[tinta], planos(p)[i])) - FOLGA,
          ),
        );
      expect(contrasteWcag(n.destaqueInk, n.destaque), `${nome}: tinta do botão`).toBeGreaterThanOrEqual(4.5);
      expect(contrasteWcag(n.destaque, n.fundo), `${nome}: botão no fundo`).toBeGreaterThanOrEqual(
        Math.min(3, contrasteWcag(p.destaque, p.fundo)) - FOLGA,
      );
    }
  });

  it.each(PRESETS)("%s: branco, preto e cinza não deixam matiz sobrando", (_, p) => {
    for (const cor of NEUTRAS)
      for (const [papel, v] of Object.entries(pintarPaleta(p, cor)))
        expect(sobraDeMatiz(v), papel).toBeLessThanOrEqual(1);
  });
});

const paletaDe = (id: string) => PRESETS.find(([nome]) => nome.endsWith(`/${id}`))![1];

describe("onde a cor escolhida aparece", () => {
  it("em fundo vivo e claro ela é o fundo, exata quando o texto deixa", () => {
    expect(pintarPaleta(paletaDe("rolo"), CORES.amarelo).fundo).toBe(CORES.amarelo);
    expect(ajusteDaCor(paletaDe("rolo"), CORES.amarelo)).toBeUndefined();
    expect(ajusteDaCor(paletaDe("rolo"), CORES.azulMarinho)).toBe("clara");
  });

  it("em fundo escuro e em página branca ela é o botão", () => {
    expect(pintarPaleta(paletaDe("cadeira"), CORES.amarelo).destaque).toBe(CORES.amarelo);
    expect(pintarPaleta(paletaDe("acervo"), CORES.vermelho).destaque).toBe(CORES.vermelho);
    expect(ajusteDaCor(paletaDe("cadeira"), CORES.azulMarinho)).toBe("clara");
    expect(ajusteDaCor(paletaDe("acervo"), CORES.amarelo)).toBe("fechada");
  });

  it("página preta e branca gira pelo primeiro acento com cor", () => {
    const [r, , b] = canais(pintarPaleta(paletaDe("tabela"), CORES.vermelho).acentoSecundario);
    expect(r).toBeGreaterThan(b);
  });
});

describe("folhaNaCor", () => {
  const origem = paletaDe("cadeira");
  const corSite = { cor: CORES.azul, origem };

  it("sem cor escolhida devolve a mesma folha", () => {
    const css = ".a{color:#661b24}";
    expect(folhaNaCor(css, undefined)).toBe(css);
  });

  it("troca hex de 3, 6 e 8 dígitos, `%23` e rgb(), e preserva a transparência", () => {
    const css = ".a{a:#661b24;b:#661b2480;c:rgb(102 27 36 / .3);d:rgba(102, 27, 36, .5);e:url(%23661b24)}";
    const nova = folhaNaCor(css, corSite);
    const cor = /a:(#[0-9a-f]{6});/.exec(nova)![1];
    expect(cor).not.toBe("#661b24");
    expect(nova).toBe(
      `.a{a:${cor};b:${cor}80;c:rgb(${canais(cor).join(" ")} / .3);d:rgba(${canais(cor).join(", ")}, .5);e:url(%23${cor.slice(1)})}`,
    );
  });

  it("não toca em transparente, em id, em seletor nem na cor do objeto", () => {
    const css = "#topo{a:#0000;b:#00000000;c:url(#g);d:#9d5527}[href='#contato']{e:#fff}";
    expect(folhaNaCor(css, corSite, ["#9d5527"])).toBe(css.replace("#fff", "#ffffff"));
  });

  it("o contraste entre duas cores da folha é o mesmo de antes", () => {
    const nova = folhaNaCor("#f3dad3 #75212a", corSite).split(" ");
    expect(contrasteWcag(nova[0], nova[1])).toBeCloseTo(contrasteWcag("#f3dad3", "#75212a"), 0);
  });

  it("guarda o resultado", () => {
    expect(folhaNaCor(".b{color:#661b24}", corSite)).toBe(folhaNaCor(".b{color:#661b24}", { ...corSite }));
  });
});

describe("botão dentro de um bloco da cor do texto", () => {
  const TEMAS = SKINS.flatMap((s) => s.themePresets.map((t) => [`${s.id}/${t.id}`, t] as const));

  it.each(TEMAS)("%s: sem a cor não emite nada; com ela, só quando os dois se confundem", (_, tema) => {
    expect(botaoNoBloco(aplicarTema(tema, undefined))).toEqual({});
    for (const cor of Object.values(CORES)) {
      const pintado = aplicarTema(tema, { corSite: cor });
      const { destaque, destaqueInk, texto } = pintado.paleta;
      expect(botaoNoBloco(pintado)).toEqual(
        contrasteWcag(destaque, texto) < 1.5
          ? { "--d-bloco-botao": destaqueInk, "--d-bloco-botao-ink": destaque }
          : {},
      );
    }
  });

  it("azul-marinho e preto precisam da troca em alguma personalidade", () => {
    for (const cor of [CORES.azulMarinho, CORES.preto]) {
      expect(TEMAS.some(([, t]) => "--d-bloco-botao" in botaoNoBloco(aplicarTema(t, { corSite: cor })))).toBe(true);
    }
  });
});

it("a segunda cor que cai longe da escolhida fica mais calma que no original", () => {
  // Roxo com amarelo: em vermelho, o amarelo gira para o lado oposto da roda.
  const base = SKINS[0].themePresets[0].paleta;
  const roxa = { ...base, fundo: "#4b1d8f", fundoAlt: "#3f1779", fundoElevado: "#572aa0", destaque: "#ffd400", texto: "#ffffff", acentoSecundario: "#ffd400" };
  const pintada = pintarPaleta(roxa, CORES.vermelho);
  expect(paraLch(pintada.acentoSecundario)[1]).toBeLessThan(0.8 * paraLch("#ffd400")[1]);
});
