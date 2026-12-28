import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { getFonte } from "../fontes";
import { baseImagemSlot, caminhoFotoDoSlot, SLOTS_SEM_FOTO } from "../imagens-modo";
import { getLedEstilo } from "../led/registry";
import { DEFAULT_SKIN, SKINS, getSkin, getTheme } from "../registry";
import { temaCalibrado } from "../variantes";

describe("registro de skins", () => {
  it("tem ao menos uma skin e ids únicos", () => {
    expect(SKINS.length).toBeGreaterThan(0);
    const ids = SKINS.map((skin) => skin.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(DEFAULT_SKIN).toBe(SKINS[0]);
  });

  it("getSkin acha por id e devolve undefined para desconhecido", () => {
    expect(getSkin(DEFAULT_SKIN.id)).toBe(DEFAULT_SKIN);
    expect(getSkin("nao-existe")).toBeUndefined();
    expect(getSkin(undefined)).toBeUndefined();
  });

  it.each(SKINS.map((skin) => [skin.id, skin] as const))(
    "skin %s cumpre o contrato",
    (_id, skin) => {
      expect(skin.nicho).toBeTruthy();
      expect(skin.nome).toBeTruthy();
      expect(typeof skin.componente).toBe("function");

      // O default está entre os presets (a ficha oferece só presets).
      expect(skin.themePresets).toContain(skin.themeDefault);
      const themeIds = skin.themePresets.map((theme) => theme.id);
      expect(new Set(themeIds).size).toBe(themeIds.length);

      // Exemplo completo: é a base sobre a qual lead e ficha só sobrescrevem.
      const exemplo = skin.demoDataExemplo;
      expect(exemplo.nome).toBeTruthy();
      expect(exemplo.lancheria?.lanches.length ?? exemplo.servicos.length).toBeGreaterThan(0);
      for (const servico of exemplo.servicos) {
        expect(servico.nome).toBeTruthy();
        // Preço: preco livre (legado) OU precoPrefixo/precoValor (ver
        // lib/demos/precos.ts) — todo serviço tem que mostrar ALGUM preço,
        // mas não necessariamente pelo campo `preco` mais.
        expect(
          servico.preco || servico.precoPrefixo || servico.precoValor !== undefined,
          `servico "${servico.nome}" sem preco/precoPrefixo/precoValor`,
        ).toBeTruthy();
      }

      // Placeholders locais por slot: caminho em /public que existe de fato.
      for (const [slot, src] of Object.entries(exemplo.imagens)) {
        expect(src, `imagem do slot ${slot}`).toMatch(/^\//);
        expect(
          existsSync(join(process.cwd(), "public", src)),
          `placeholder ausente em public${src} (slot ${slot})`,
        ).toBe(true);
      }

      // Foto de produção por slot (imagensModo "foto" — ver ./imagens-modo.ts):
      // contrato AUTOCONSISTENTE entre SLOTS_SEM_FOTO e o arquivo físico —
      // slot fora da lista precisa ter a foto de verdade em public/, slot
      // listado precisa realmente estar sem ela (a lista não pode "esquecer"
      // de sair depois que a foto for produzida, nem entrar sem motivo).
      // Slot com foto declarada em TODAS as variantes não usa a regra geral
      // (as declaradas são conferidas em variantes.test.tsx).
      const semFoto = new Set(SLOTS_SEM_FOTO[skin.id] ?? []);
      for (const [slot, svg] of Object.entries(exemplo.imagens)) {
        if (skin.variantes?.every((v) => v.imagensPadrao?.foto?.[slot])) {
          expect(semFoto.has(slot), `"${slot}" tem foto por variante: tire de SLOTS_SEM_FOTO`).toBe(false);
          continue;
        }
        const fotoPath = caminhoFotoDoSlot(svg);
        expect(fotoPath, `foto do slot ${slot}: SVG "${svg}" fora da convenção`).toBeTruthy();
        const existeFoto = existsSync(join(process.cwd(), "public", fotoPath!));
        if (semFoto.has(slot)) {
          expect(
            existeFoto,
            `slot "${slot}" está em SLOTS_SEM_FOTO mas a foto existe em public${fotoPath} — tire da lista`,
          ).toBe(false);
        } else {
          expect(
            existeFoto,
            `foto ausente em public${fotoPath} (slot ${slot}) — produza a foto ou liste o slot em SLOTS_SEM_FOTO`,
          ).toBe(true);
        }
        // baseImagemSlot em modo "foto" bate com a existência física acima.
        expect(baseImagemSlot(skin.id, slot, svg, "foto", undefined)).toBe(existeFoto ? fotoPath : svg);
      }

      // Miniatura do passo de escolha de skin: caminho local existente.
      expect(skin.thumbnail).toMatch(/^\//);
      expect(
        existsSync(join(process.cwd(), "public", skin.thumbnail)),
        `miniatura ausente em public${skin.thumbnail}`,
      ).toBe(true);

      // Limites de escala do título hero: min < max, ambos positivos.
      expect(skin.heroEscalaLimites.min).toBeGreaterThan(0);
      // Skin de tema calibrado não tem slider de escala do título (a
      // tipografia é do pacote dela) — min === max fecha o controle.
      if (temaCalibrado(skin)) expect(skin.heroEscalaLimites.max).toBe(skin.heroEscalaLimites.min);
      else expect(skin.heroEscalaLimites.max).toBeGreaterThan(skin.heroEscalaLimites.min);

      // Vídeo-no-título é opt-in: NUNCA vem com vídeo de exemplo (a Forja
      // não versiona vídeo de terceiros — só imagem tem placeholder).
      expect(exemplo.videos).toBeUndefined();

      // Todo Theme (default + presets) resolve heroTitulo/led — ver tema.ts.
      for (const theme of skin.themePresets) {
        expect(theme.heroTitulo.escala).toBeGreaterThan(0);
        // Entre-letras: 0 = o espaçamento da própria skin, intocado.
        expect(typeof theme.heroTitulo.espacamento).toBe("number");
        expect(["esquerda", "centro", "direita"]).toContain(theme.heroTitulo.alinhamento);
        expect(["desligado", "sutil", "marcante"]).toContain(theme.led);
        expect(getLedEstilo(theme.ledEstilo), `theme.ledEstilo desconhecido "${theme.ledEstilo}"`).toBeDefined();
      }

      // Fontes recomendadas por nicho: 4–6 ids únicos da lista curada, e
      // ao menos uma serve para o título hero (papel "display").
      if (skin.fontesRecomendadas) {
        expect(skin.fontesRecomendadas.length).toBeGreaterThanOrEqual(4);
        expect(skin.fontesRecomendadas.length).toBeLessThanOrEqual(6);
        expect(new Set(skin.fontesRecomendadas).size).toBe(skin.fontesRecomendadas.length);
        for (const id of skin.fontesRecomendadas) {
          expect(getFonte(id), `fontesRecomendadas: id desconhecido "${id}"`).toBeDefined();
        }
        expect(
          skin.fontesRecomendadas.some((id) => getFonte(id)?.papeis.includes("display")),
        ).toBe(true);
      }

      // Flutuantes decorativos: slot é uma chave real do exemplo (editável
      // como qualquer imagem), e a seção-âncora existe de fato na skin.
      if (skin.decorativeFloats) {
        const secaoIds = new Set(skin.secoes.map((secao) => secao.id));
        for (const float of skin.decorativeFloats) {
          expect(
            exemplo.imagens[float.slot],
            `decorativeFloats: slot "${float.slot}" ausente em demoDataExemplo.imagens`,
          ).toBeTruthy();
          expect(
            secaoIds.has(float.secaoId),
            `decorativeFloats: seção-âncora "${float.secaoId}" não existe na skin`,
          ).toBe(true);
          expect(["esquerda", "direita"]).toContain(float.lado);
          expect(float.tamanho).toBeGreaterThan(0);
        }
      }

      // Contrato de seções do editor: ids únicos, presentes no exemplo
      // (o painel monta os campos a partir dele), pelo menos uma seção
      // reordenável e alignOptions só com valores válidos.
      const secaoIds = skin.secoes.map((secao) => secao.id);
      expect(secaoIds.length).toBeGreaterThan(0);
      expect(new Set(secaoIds).size).toBe(secaoIds.length);
      expect(skin.secoes.some((secao) => !secao.fixa)).toBe(true);
      for (const secao of skin.secoes) {
        expect(secao.nome, `nome da seção ${secao.id}`).toBeTruthy();
        expect(
          exemplo.secoes[secao.id],
          `seção ${secao.id} declarada mas ausente no exemplo`,
        ).toBeDefined();
        for (const opcao of secao.alignOptions ?? []) {
          expect(["esquerda", "centro", "direita"]).toContain(opcao);
        }
        for (const opcao of secao.entradaOptions ?? []) {
          expect([
            "nenhuma",
            "fade",
            "deslizar-esquerda",
            "deslizar-direita",
            "typewriter",
          ]).toContain(opcao);
        }
      }
    },
  );

  it("videoSlots é opt-in por skin (tatuagem tem, barbearia não)", () => {
    const tatuagem = SKINS.find((s) => s.id === "tatuagem-editorial");
    const barbearia = SKINS.find((s) => s.id === "barbearia-editorial");
    expect(tatuagem?.videoSlots).toEqual(["titulo"]);
    expect(barbearia?.videoSlots ?? []).toEqual([]);
  });

  it("getTheme cai no default quando o preset não existe", () => {
    expect(getTheme(DEFAULT_SKIN, "nao-existe")).toBe(DEFAULT_SKIN.themeDefault);
    expect(getTheme(DEFAULT_SKIN, undefined)).toBe(DEFAULT_SKIN.themeDefault);
    const outro = DEFAULT_SKIN.themePresets.find((t) => t !== DEFAULT_SKIN.themeDefault);
    if (outro) expect(getTheme(DEFAULT_SKIN, outro.id)).toBe(outro);
  });
});
