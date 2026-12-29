import { NextResponse } from "next/server";

import { modoAgendaValido, MODOS_AGENDA } from "@/lib/demos/agendaPor";
import { salvarAgendaPorAvulsa } from "@/lib/demos/avulsas/repo";
import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { salvarAgendaPor } from "@/lib/leads/repo";
import { trocarAgendaDaSessao } from "@/lib/simulacao/servidor/agenda";
import { alvoDoCorpo } from "@/lib/simulacao/servidor/corpo";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * POST /api/apresentacoes/agenda { demoId, avulsa, agendaPor } — "Como o
 * cliente agenda" na janela Apresentar. É o MESMO campo do editor: grava na
 * demo e, com apresentação aberta, muda os botões dela na hora. Atrás da
 * sessão do Radar.
 */
export async function POST(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const corpo = await readJsonBody(req);
    const { demoId, avulsa } = alvoDoCorpo(corpo);
    const { agendaPor } = corpo;
    if (!modoAgendaValido(agendaPor)) {
      throw new ValidationError([`agendaPor deve ser um de: ${MODOS_AGENDA.join(", ")}`]);
    }
    if (avulsa) await salvarAgendaPorAvulsa(db, demoId, agendaPor);
    else await salvarAgendaPor(db, demoId, agendaPor);
    await trocarAgendaDaSessao(db, { demoId, avulsa, agendaPor });
    return NextResponse.json({ agendaPor });
  } catch (error) {
    return handleRouteError(error);
  }
}
