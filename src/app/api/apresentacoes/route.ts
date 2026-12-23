import { NextResponse } from "next/server";

import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { abrirApresentacao, encerrarApresentacao } from "@/lib/simulacao/servidor/repo";
import { configDaDemo } from "@/lib/simulacao/servidor/sessao";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * /api/apresentacoes — abrir e encerrar a apresentação de uma demo. Atrás da
 * sessão do Radar (o proxy barra, e a rota confere de novo): só quem é do
 * time gera os segredos. USAR a apresentação é outra rota, pública —
 * ver /api/demo-apresentacao.
 *
 * POST   { demoId, avulsa, utcOffsetMinutes, nova? } → segredos e validade.
 *        Com uma aberta, devolve a mesma; `nova: true` encerra e recomeça.
 * DELETE { demoId, avulsa }
 *
 * Só Firestore: nenhuma chamada ao Google nem ao Gemini, nenhuma escrita no
 * lead, na demo ou em métrica.
 */

function alvo(corpo: Record<string, unknown>): { demoId: string; avulsa: boolean } {
  const { demoId, avulsa } = corpo;
  const problemas: string[] = [];
  if (typeof demoId !== "string" || !demoId || demoId.length > 200 || demoId.includes("/")) {
    problemas.push("demoId inválido");
  }
  if (typeof avulsa !== "boolean") problemas.push("avulsa deve ser booleano");
  if (problemas.length > 0) throw new ValidationError(problemas);
  return { demoId: demoId as string, avulsa: avulsa as boolean };
}

export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    const corpo = await readJsonBody(req);
    const { demoId, avulsa } = alvo(corpo);
    const { utcOffsetMinutes: offset } = corpo;
    // Os fusos reais vão de -12h a +14h.
    if (!Number.isInteger(offset) || (offset as number) < -720 || (offset as number) > 840) {
      throw new ValidationError(["utcOffsetMinutes deve ser inteiro entre -720 e 840"]);
    }

    const config = await configDaDemo(db, { demoId, avulsa, offsetAparelho: offset as number });
    const { apresentacao, reaberta, mudou } = await abrirApresentacao(db, {
      demoId,
      avulsa,
      config,
      nova: corpo.nova === true,
      criadoPor: usuario.id,
    });
    return NextResponse.json({
      segredoCliente: apresentacao.segredoCliente,
      segredoPainel: apresentacao.segredoPainel,
      criadoEm: apresentacao.criadoEm,
      expiraEm: new Date(apresentacao.estado.expiraEm).toISOString(),
      reaberta,
      mudou,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const { demoId, avulsa } = alvo(await readJsonBody(req));
    await encerrarApresentacao(db, demoId, avulsa);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
