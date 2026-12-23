import { NextResponse } from "next/server";

import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { corpoAte } from "@/lib/simulacao/servidor/corpo";
import { ACOES_PAGINA, moverCobranca } from "@/lib/simulacao/servidor/pagamento";

/**
 * POST /api/demo-apresentacao/pagamento { token, acao } — a página do QR de
 * pagamento de demonstração. Rota PÚBLICA (exceção no proxy): quem abre é o
 * endereço da cobrança. Aceita só estes dois campos, e nenhum deles é dado
 * de quem paga: não há cartão, senha, documento nem valor no corpo.
 */
const CORPO_MAX_BYTES = 512;

export async function POST(req: Request) {
  try {
    const bytes = await corpoAte(req, CORPO_MAX_BYTES);
    if (!bytes) return jsonError(413, "corpo_grande", "Corpo grande demais.");
    const { token, acao, ...resto } = lerObjeto(bytes.toString("utf8"));
    const conhecida = ACOES_PAGINA.find((a) => a === acao);
    if (!conhecida || Object.keys(resto).length > 0) {
      return jsonError(400, "validation_error", "Pedido inválido.");
    }
    const situacao = await moverCobranca(getDb(), token, conhecida);
    if (!situacao) return jsonError(404, "not_found", "Cobrança não encontrada.");
    return NextResponse.json({ situacao }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return handleRouteError(error);
  }
}

function lerObjeto(texto: string): Record<string, unknown> {
  try {
    const valor: unknown = JSON.parse(texto);
    return typeof valor === "object" && valor !== null ? (valor as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
