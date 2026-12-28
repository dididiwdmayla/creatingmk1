import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { montarDemoData } from "@/lib/demos/montar";
import { SKINS } from "@/lib/demos/registry";
import type { DemoDataPatch } from "@/lib/demos/types";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { PainelImagens } from "../paineis";

/** "Ponto principal" existe em toda skin, só na foto enviada, e diz por escrito se há ponto. */
describe.each(SKINS.map((s) => [s.id, s] as const))("ponto principal em %s", (_, skin) => {
  const espaco = Object.keys(skin.demoDataExemplo.imagens)[0];
  const html = (patch?: DemoDataPatch) =>
    renderToStaticMarkup(
      <PainelImagens
        dados={montarDemoData(exemploDaSkin(skin, skin.themeDefault.id), undefined, patch, skin.id)}
        skin={skin}
        uploadSlot={null}
        erro={null}
        onUpload={() => {}}
        onRemover={() => {}}
        onFocoChange={() => {}}
        imagensModo="foto"
        onImagensModoChange={() => {}}
      />,
    );
  const imagens = { [espaco]: "https://storage.example/foto.webp" };

  it("a foto do template não tem", () => {
    expect(html()).not.toContain("Ponto principal");
  });

  it("a enviada tem, com o estado em texto", () => {
    expect(html({ imagens })).toContain("não marcado");
    expect(html({ imagens }).match(/Ponto principal/g)).toHaveLength(1);
    const marcada = html({ imagens, imagensFoco: { [espaco]: { largura: 900, altura: 1200, x: 50, y: 20 } } });
    expect(marcada).toContain(": marcado");
  });
});
