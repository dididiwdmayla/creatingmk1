import { NextResponse } from "next/server";

import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { carregarRotulos, salvarRotulos } from "@/lib/simulacao/servidor/rotulos";
import { requireAdmin } from "@/lib/usuarios";

/** Os rótulos dos recursos da apresentação. GET aberto a qualquer sessão. */
export async function GET() {
  try {
    return NextResponse.json({ rotulos: await carregarRotulos(getDb()) });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** PUT restrito ao admin: dizer o que está incluído é promessa de venda. */
export async function PUT(req: Request) {
  try {
    const db = getDb();
    await requireAdmin(db, req);
    return NextResponse.json({ rotulos: await salvarRotulos(db, await readJsonBody(req)) });
  } catch (error) {
    return handleRouteError(error);
  }
}
