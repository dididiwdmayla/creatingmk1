import { NextResponse } from "next/server";

import { executarBuscasRecorrentes } from "@/lib/buscas/cron";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { limparApresentacoes } from "@/lib/simulacao/servidor/repo";

/**
 * Gatilho diário do Vercel Cron (ver vercel.json): re-executa as buscas
 * recorrentes de madrugada e apaga as apresentações vencidas (modo
 * Apresentação, `lib/simulacao`). ÚNICA rota de API fora da sessão (exceção no
 * proxy) — protegida pelo header `Authorization: Bearer ${CRON_SECRET}`,
 * exatamente o que o Vercel Cron envia. Fail-closed: sem CRON_SECRET
 * configurada, a rota responde 503 e nada roda.
 */
export async function GET(req: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) {
      return jsonError(
        503,
        "config_error",
        "CRON_SECRET não configurada no servidor (ver .env.example).",
      );
    }
    if (req.headers.get("authorization") !== `Bearer ${secret}`) {
      return jsonError(401, "unauthorized", "CRON_SECRET inválido ou ausente.");
    }

    const db = getDb();
    // Antes das buscas e isolada: a faxina das apresentações vencidas é
    // barata e não pode nem derrubar a rodada, nem ser derrubada por ela.
    const apresentacoesApagadas = await limparApresentacoes(db).catch((error) => {
      console.error("[radar] falha ao limpar apresentações vencidas:", error);
      return 0;
    });
    const execucao = await executarBuscasRecorrentes(db);
    return NextResponse.json({ execucao, apresentacoesApagadas });
  } catch (error) {
    return handleRouteError(error);
  }
}
