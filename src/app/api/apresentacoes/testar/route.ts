import { NextResponse } from "next/server";

import { NotFoundError, UnauthorizedError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { alvoDoCorpo } from "@/lib/simulacao/servidor/corpo";
import { ensaiarZap } from "@/lib/simulacao/servidor/zap";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * POST /api/apresentacoes/testar { demoId, avulsa } — o ensaio do WhatsApp
 * de verdade: a mensagem do botão do site, do código à resposta, sem gravar
 * nada. O que ele não alcança é o próprio celular (ver
 * docs/macrodroid-apresentacao.md).
 */
export async function POST(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const ensaio = await ensaiarZap(db, alvoDoCorpo(await readJsonBody(req)));
    if (!ensaio) throw new NotFoundError("O WhatsApp de verdade não está ligado nesta apresentação.");
    return NextResponse.json(ensaio);
  } catch (error) {
    return handleRouteError(error);
  }
}
