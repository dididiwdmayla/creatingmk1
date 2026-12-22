import { describe, expect, it } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import type { Lead } from "@/lib/leads/types";
import { montarPromptSugestao, schemaSugestao } from "../sugestao";
import { extrairConteudoTraduzivel, montarPromptTraducaoDemo, schemaTraducaoDemo } from "../traducaoDemo";
import type { DemoData } from "@/lib/demos/types";

const REGRA = "não citar valores (regra de teste)";
const lead = { placeId: "p", nome: "Negócio", status: "novo" } as unknown as Lead;
const NIVEIS = ["toque-leve", "equilibrado", "completo"] as const;

describe("regrasTexto nos prompts", () => {
  for (const base of SKINS) {
    it(`${base.id}: com o campo, o bloco entra; sem ele (ou vazio), nada muda`, () => {
      const sem = { ...base, regrasTexto: undefined };
      const com = { ...base, regrasTexto: [REGRA] };
      for (const nivel of NIVEIS) {
        const semRegras = montarPromptSugestao(sem, lead, nivel);
        const comRegras = montarPromptSugestao(com, lead, nivel);
        expect(semRegras).not.toContain("RESTRIÇÕES OBRIGATÓRIAS");
        expect(montarPromptSugestao({ ...base, regrasTexto: [] }, lead, nivel)).toBe(semRegras);
        // O bloco é ACRÉSCIMO no fim: o resto do prompt é idêntico.
        expect(comRegras.startsWith(`${semRegras}\n`)).toBe(true);
        expect(comRegras).toContain(`- ${REGRA}`);
      }
      const conteudo = extrairConteudoTraduzivel(base.demoDataExemplo, base);
      const traducao = montarPromptTraducaoDemo(conteudo, "es-AR");
      expect(montarPromptTraducaoDemo(conteudo, "es-AR", sem)).toBe(traducao);
      expect(montarPromptTraducaoDemo(conteudo, "es-AR", com)).toContain(`- ${REGRA}`);
    });
  }
});

describe("registroProfissional nunca chega à IA", () => {
  for (const skin of SKINS) {
    it(skin.id, () => {
      const dados: DemoData = { ...skin.demoDataExemplo, registroProfissional: "REG-SEGREDO 123" };
      const conteudo = extrairConteudoTraduzivel(dados, skin);
      expect(JSON.stringify(conteudo)).not.toContain("REG-SEGREDO");
      expect(JSON.stringify(schemaTraducaoDemo(conteudo))).not.toContain("registroProfissional");
      for (const nivel of NIVEIS) {
        expect(JSON.stringify(schemaSugestao(skin, nivel))).not.toContain("registroProfissional");
      }
    });
  }
});
