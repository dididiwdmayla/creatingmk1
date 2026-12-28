import { NextResponse } from "next/server";

import { UnauthorizedError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError } from "@/lib/http";
import { MUDANCAS } from "@/lib/manual/textos/mudancas";
import { salvarManualVistoAte, usuarioDaRequest } from "@/lib/usuarios";

/**
 * "Li até aqui": carimba no usuário a entrada mais nova de "O que mudou".
 * Rota, e não efeito da página, porque o Next pode montar a página antes de
 * alguém abri-la.
 */
export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    if (usuario.manualVistoAte !== MUDANCAS[0].id) {
      await salvarManualVistoAte(db, usuario.id, MUDANCAS[0].id);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
