import { NextResponse } from "next/server";

import { MODO_AGENDA_PADRAO } from "@/lib/demos/agendaPor";
import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { comSite } from "@/lib/simulacao/modulos/site";
import { abrirApresentacao, apresentacoesDoLead, encerrarApresentacao } from "@/lib/simulacao/servidor/repo";
import { alvoDoCorpo } from "@/lib/simulacao/servidor/corpo";
import { configDaDemo, numeroParaApresentar } from "@/lib/simulacao/servidor/sessao";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * /api/apresentacoes — abrir e encerrar a apresentação de uma demo. Atrás da
 * sessão do Radar (o proxy barra, e a rota confere de novo): só quem é do
 * time gera os segredos. USAR a apresentação é outra rota, pública —
 * ver /api/demo-apresentacao.
 *
 * POST   { demoId, avulsa, utcOffsetMinutes, nova? } → segredos e validade.
 *        Com uma aberta, devolve a mesma; `nova: true` encerra e recomeça.
 *        `agendaPor` é o modo em uso (ver ./agenda), e `zap` diz se o WhatsApp de verdade está disponível, ou por que não.
 * DELETE { demoId, avulsa }
 * GET    ?demoId= → o que já foi apresentado a este lead (ficha do lead).
 *
 * Só Firestore: nenhuma chamada ao Google nem ao Gemini, nenhuma escrita no
 * lead, na demo ou em métrica.
 */

export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    const corpo = await readJsonBody(req);
    const { demoId, avulsa } = alvoDoCorpo(corpo);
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
    const zap = await numeroParaApresentar(db, { demoId, avulsa }, usuario, apresentacao.estado.config);
    const { agendaPor, modulos } = comSite(apresentacao.estado).config;
    return NextResponse.json({
      segredoCliente: apresentacao.segredoCliente,
      segredoPainel: apresentacao.segredoPainel,
      criadoEm: apresentacao.criadoEm,
      expiraEm: new Date(apresentacao.estado.expiraEm).toISOString(),
      reaberta,
      mudou,
      canal: apresentacao.estado.zap ? "zap" : "site",
      zap,
      agendaPor: agendaPor ?? MODO_AGENDA_PADRAO,
      modulos,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** As apresentações já feitas a um lead, para a ficha dele. */
export async function GET(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const { demoId } = alvoDoCorpo({ demoId: new URL(req.url).searchParams.get("demoId"), avulsa: false });
    return NextResponse.json({ apresentacoes: await apresentacoesDoLead(db, demoId) });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const { demoId, avulsa } = alvoDoCorpo(await readJsonBody(req));
    await encerrarApresentacao(db, demoId, avulsa);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
