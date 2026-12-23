import { NextResponse } from "next/server";

import { NotFoundError, UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { alvoDoCorpo } from "@/lib/simulacao/servidor/corpo";
import { acharApresentacao } from "@/lib/simulacao/servidor/repo";
import { numeroParaApresentar } from "@/lib/simulacao/servidor/sessao";
import { trocarCanal } from "@/lib/simulacao/servidor/zap";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * POST /api/apresentacoes/canal { demoId, avulsa, canal: "site" | "zap" } —
 * para onde os botões do site levam na apresentação aberta. Atrás da sessão
 * do Radar. O número sai do cadastro de quem está logado, nunca do corpo.
 */
const RECUSAS = {
  sem_numero: "Falta o número do WhatsApp da apresentação. Cadastre em Configuração.",
  sem_conversa: "Esta demo está com o módulo de mensagens desligado.",
  numero_do_cliente: "O número cadastrado é o do próprio cliente desta demo.",
} as const;

export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    const corpo = await readJsonBody(req);
    const demo = alvoDoCorpo(corpo);
    if (corpo.canal !== "site" && corpo.canal !== "zap") {
      throw new ValidationError(["canal deve ser site ou zap"]);
    }
    const aberta = await acharApresentacao(db, demo.demoId, demo.avulsa);
    if (!aberta) throw new NotFoundError("Não há apresentação aberta desta demo.");

    let numero: string | undefined;
    if (corpo.canal === "zap") {
      const zap = await numeroParaApresentar(db, demo, usuario, aberta.estado.config);
      if ("motivo" in zap) throw new ValidationError([RECUSAS[zap.motivo]]);
      numero = zap.numero;
    }
    const r = await trocarCanal(db, { ...demo, numero });
    if (!r.ok) throw new NotFoundError("Não há apresentação aberta desta demo.");
    return NextResponse.json({ canal: corpo.canal });
  } catch (error) {
    return handleRouteError(error);
  }
}
