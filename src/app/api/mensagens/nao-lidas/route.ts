import { NextResponse } from "next/server";

import { UnauthorizedError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError } from "@/lib/http";
import { contarNaoLidas, estadoEquipe, resumoDaEquipe } from "@/lib/mensagens";
import { usuarioDaRequest } from "@/lib/usuarios";

/** Badge de não-lidas do menu (polling leve, resposta mínima). */
export async function GET(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    const [deDois, estado] = await Promise.all([contarNaoLidas(db, usuario.id), estadoEquipe(db)]);
    return NextResponse.json({ total: deDois + resumoDaEquipe(estado, usuario.id).naoLidas });
  } catch (error) {
    return handleRouteError(error);
  }
}
