import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getSkin } from "@/lib/demos/registry";
import type { DemoData } from "@/lib/demos/types";
import { resolverVisual } from "@/lib/demos/visual";

import { BarraSorteio, BlocoComposicao, ComposicaoDaSecao } from "../PainelComposicao";
import { useComposicao, type ComposicaoDoEditor, type Escolha } from "../composicaoEditor";

/**
 * O bloco "Composição" lido como TEXTO, que é como a Lume o usa: o estado, o
 * formato de cada seção e as travas saem escritos, nunca só por cor.
 */
const skin = getSkin("advocacia-acervo")!;
const baseDe = (composicao: Escolha): DemoData => resolverVisual(skin, { themeId: "acervo", composicao }).exemplo;

function markup(Tela: (p: { comp: ComposicaoDoEditor }) => React.ReactNode, outraSkin = skin): string {
  function Editor() {
    const comp = useComposicao({
      demoId: "lead-1",
      skin: outraSkin,
      themeId: "acervo",
      dados: baseDe(undefined),
      baseDe,
      aoTrocar: () => {},
    });
    return <Tela comp={comp} />;
  }
  return renderToStaticMarkup(<Editor />);
}

describe("bloco Composição", () => {
  it("diz o estado em texto e oferece todas as ações pelo nome", () => {
    const html = markup(({ comp }) => <BlocoComposicao comp={comp} onOutra={() => {}} onComparar={() => {}} />);
    expect(html).toContain("Original do template");
    for (const nome of ["Outra combinação", "Voltar uma", "Avançar uma", "Comparar três", "Copiar código", "Usar código"])
      expect(html).toContain(nome);
    expect(html).toMatch(/AD-[0-9A-Z]+/);
  });

  it("a advocacia não oferece a direção Marcante", () => {
    const html = markup(({ comp }) => <BlocoComposicao comp={comp} onOutra={() => {}} onComparar={() => {}} />);
    expect(html).toContain("Sóbria");
    expect(html).not.toContain("Marcante");
  });

  it("cada seção lista os formatos pelo nome e tem a trava nomeada", () => {
    const html = markup(({ comp }) => <ComposicaoDaSecao comp={comp} secao="areas" />);
    const nome = skin.secoes.find((s) => s.id === "areas")!.nome;
    expect(html).toContain(`Formato de ${nome}`);
    expect(html).toContain(`Travar ${nome}`);
    for (const f of skin.composicao!.secoes.areas.formatos) expect(html).toContain(f.nome);
  });

  it("a barra do sorteio diz a seção à vista e só troca a que foi tocada", () => {
    const barra = (tocada: boolean) =>
      markup(({ comp }) => <BarraSorteio comp={comp} secao="areas" tocada={tocada} onPronto={() => {}} />);
    expect(barra(false)).toContain("Travar");
    expect(barra(false)).not.toContain("Trocar só esta");
    expect(barra(true)).toContain("Trocar só esta");
  });

  it("skin sem declaração não mostra nada", () => {
    const semComposicao = getSkin("lancheria-chapa-burger")!;
    expect(markup(({ comp }) => <BlocoComposicao comp={comp} onOutra={() => {}} onComparar={() => {}} />, semComposicao)).toBe("");
  });
});
