import { NextResponse } from "next/server";

import { loadConfig } from "@/lib/config";
import { carregarHistorico } from "@/lib/demos/composicaoServidor";
import { getSkin } from "@/lib/demos/registry";
import { NotFoundError, UnauthorizedError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError } from "@/lib/http";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * GET /api/demos/composicao?skin=&demo= — o que o editor precisa para sortear
 * no aparelho, sem esperar rede a cada toque: a regra da casa (Config) e as
 * impressões das últimas demos da skin, menos a da própria demo.
 */
export async function GET(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const { searchParams } = new URL(req.url);
    const skin = getSkin(searchParams.get("skin") ?? undefined);
    if (!skin?.composicao) throw new NotFoundError("Esta skin não tem composição.");
    const [{ composicao }, historico] = await Promise.all([
      loadConfig(db),
      carregarHistorico(db, skin.id, searchParams.get("demo") ?? undefined),
    ]);
    return NextResponse.json({ ...composicao, historico });
  } catch (error) {
    return handleRouteError(error);
  }
}
