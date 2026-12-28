import { NextResponse } from "next/server";

import { AiError, AiIndisponivelError } from "@/lib/ai/gemini";
import { QuotaExceededError, UserQuotaExceededError } from "@/lib/costs";
import {
  ConflictError,
  EntradaInvalidaError,
  ForbiddenError,
  InvalidTransitionError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/errors";
import { CapturasIndisponivelError, DispatchError } from "@/lib/github/dispatch";
import { PlacesError } from "@/lib/places/client";

/**
 * Formato de erro padrão de todas as rotas (contrato do ARCHITECTURE.md):
 * { error: { code, message, ...extras } }
 */
export function jsonError(
  status: number,
  code: string,
  message: string,
  extra: Record<string, unknown> = {},
): NextResponse {
  return NextResponse.json({ error: { code, message, ...extra } }, { status });
}

/** O que dizer quando o Google recusa: tentar depois ou chamar o admin. */
function mensagemDoGoogle(status: number): string {
  if (status === 429 || status >= 500) {
    return "O Google não respondeu agora. Tente de novo em alguns minutos.";
  }
  return "O Google recusou o pedido. Não adianta repetir: avise o admin.";
}

/** Mapeia erros de domínio para os HTTP status fixos do contrato. */
export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof QuotaExceededError) {
    return jsonError(429, error.code, error.message, {
      sku: error.sku,
      used: error.used,
      cap: error.cap,
      period: error.period,
    });
  }
  if (error instanceof UserQuotaExceededError) {
    return jsonError(429, error.code, error.message, {
      tipo: error.tipo,
      janela: error.janela,
      used: error.used,
      limite: error.limite,
      resetaEm: error.resetaEm,
    });
  }
  if (error instanceof PlacesError) {
    // A resposta crua do Google é para quem conserta, não para quem usa: vai
    // para o log do servidor, e a tela recebe só o que dá para fazer.
    console.error("[radar] erro do Google:", error.message);
    return jsonError(502, error.code, mensagemDoGoogle(error.googleStatus), {
      googleStatus: error.googleStatus,
    });
  }
  if (error instanceof EntradaInvalidaError) {
    return jsonError(400, error.code, error.message);
  }
  if (error instanceof AiIndisponivelError) {
    return jsonError(503, error.code, error.message);
  }
  // Mesma divisão da IA: falta de configuração é 503 (não adianta tentar
  // de novo até alguém configurar), erro do serviço externo é 502.
  if (error instanceof CapturasIndisponivelError) {
    return jsonError(503, error.code, error.message);
  }
  if (error instanceof DispatchError) {
    return jsonError(502, error.code, error.message, { detail: error.detail });
  }
  if (error instanceof AiError) {
    return jsonError(502, error.code, error.message, { detail: error.detail });
  }
  if (error instanceof ValidationError) {
    return jsonError(400, error.code, error.message, {
      problemas: error.problemas,
    });
  }
  if (error instanceof UnauthorizedError) {
    return jsonError(401, error.code, error.message);
  }
  if (error instanceof ForbiddenError) {
    return jsonError(403, error.code, error.message);
  }
  if (error instanceof NotFoundError) {
    return jsonError(404, error.code, error.message);
  }
  if (error instanceof ConflictError) {
    return jsonError(409, error.code, error.message, error.extra);
  }
  if (error instanceof InvalidTransitionError) {
    return jsonError(409, error.code, error.message, {
      de: error.de,
      para: error.para,
    });
  }
  console.error("[radar] erro não mapeado na rota:", error);
  return jsonError(
    500,
    "internal_error",
    error instanceof Error ? error.message : "Erro interno.",
  );
}

/** Corpo JSON do request. Corpo vazio é {}; JSON inválido/não-objeto → 400. */
export async function readJsonBody(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (!text.trim()) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ValidationError(["corpo deve ser JSON válido"]);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new ValidationError(["corpo deve ser um objeto JSON"]);
  }
  return parsed as Record<string, unknown>;
}
