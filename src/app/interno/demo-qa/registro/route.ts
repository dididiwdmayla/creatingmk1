import { NextResponse } from "next/server";

import { SKINS } from "@/lib/demos/registry";

/**
 * O registro de skins em JSON, para os portões de `scripts/` não manterem
 * lista à mão de template, personalidade e formato. Mesma guarda de sessão do
 * harness (`/interno/*`, ver src/proxy.ts); só dado público do repositório.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    skins: SKINS.map((skin) => ({
      id: skin.id,
      nome: skin.nome,
      personalidades: (skin.variantes ?? skin.themePresets).map((p) => p.id),
      secoes: skin.secoes.map(({ id, nome }) => ({ id, nome })),
      espacos: Object.keys(skin.demoDataExemplo.imagens),
      composicao: skin.composicao,
    })),
  });
}
