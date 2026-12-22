import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import type { Lead } from "@/lib/leads/types";
import { montarPromptSugestao } from "../sugestao";
import { extrairConteudoTraduzivel, montarPromptTraducaoDemo } from "../traducaoDemo";

/**
 * O prompt das skins SEM `regrasTexto` não pode mudar em nada por causa do
 * campo. O snapshot foi gravado ANTES de `regrasTexto` existir: cada hash é
 * o prompt byte a byte daquela época. Se quebrar porque a cópia de exemplo
 * de uma skin foi editada de propósito, regrave com `vitest -u`; se quebrar
 * mexendo em `lib/ai`, é regressão.
 */
const hash = (texto: string) => createHash("sha256").update(texto).digest("hex").slice(0, 16);

const lead = {
  placeId: "p",
  nome: "Negócio Teste",
  endereco: "Rua A, 1 - Centro, Maringá - PR, Brasil",
  status: "novo",
  busca: { nicho: "nicho", subNicho: "sub" },
  detalhes: { rating: 4.9, totalAvaliacoes: 120 },
} as unknown as Lead;

describe("prompts das skins sem regrasTexto", () => {
  for (const skin of SKINS.filter((s) => !("regrasTexto" in s))) {
    it(skin.id, () => {
      expect({
        toqueLeve: hash(montarPromptSugestao(skin, lead, "toque-leve")),
        equilibrado: hash(montarPromptSugestao(skin, lead, "equilibrado")),
        completo: hash(montarPromptSugestao(skin, lead, "completo", "es-AR")),
        traducao: hash(
          montarPromptTraducaoDemo(extrairConteudoTraduzivel(skin.demoDataExemplo, skin), "es-AR"),
        ),
      }).toMatchSnapshot();
    });
  }
});
