import { NextResponse } from "next/server";

import { ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { salvarCombinados } from "@/lib/manual/combinados";
import { requireAdmin } from "@/lib/usuarios";

/** Grava os "Combinados da equipe" do manual. Só o admin. Vazio apaga o bloco. */
export async function PUT(req: Request) {
  try {
    const db = getDb();
    const admin = await requireAdmin(db, req);
    const { texto, ...resto } = await readJsonBody(req);
    if (typeof texto !== "string" || Object.keys(resto).length > 0) {
      throw new ValidationError(["o corpo é só { texto }"]);
    }
    return NextResponse.json({ texto: await salvarCombinados(db, texto, admin.id) });
  } catch (error) {
    return handleRouteError(error);
  }
}
