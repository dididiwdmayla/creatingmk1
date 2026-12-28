import { NextResponse } from "next/server";

import { ForbiddenError, NotFoundError, UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import {
  definirParticipante,
  enviarParaEquipe,
  estadoEquipe,
  lerConversaEquipe,
  participaDaEquipe,
  type ParticipanteEquipe,
} from "@/lib/mensagens";
import { listUsuarios, requireAdmin, usuarioDaRequest, type Usuario } from "@/lib/usuarios";

/**
 * A conversa da equipe. Só participante lê e escreve; as conversas de dois
 * ficam na rota de cima, que esta não toca.
 *
 * GET ?desde=<id> → mensagens (`null` = nada novo desde <id>), nomes e quem
 *                   participa. Abrir a conversa é o que conta como "ler". Admin
 *                   de fora recebe só a lista de participantes, para voltar.
 * POST            → { texto }
 * PATCH           → { userId, participa }, só admin.
 */

function participantes(usuarios: Usuario[], fora: string[]): ParticipanteEquipe[] {
  return usuarios
    .filter((u) => u.ativo)
    .map((u) => ({ id: u.id, nome: u.nome, participa: !fora.includes(u.id) }));
}

function recusarChaves(body: Record<string, unknown>, aceitas: string[]): string[] {
  return Object.keys(body)
    .filter((chave) => !aceitas.includes(chave))
    .map((chave) => `chave desconhecida: ${chave}`);
}

const DE_FORA = "Você não está na conversa da equipe. Peça ao admin para entrar.";

export async function GET(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();

    const [estado, usuarios] = await Promise.all([estadoEquipe(db), listUsuarios(db)]);
    const participa = participaDaEquipe(estado, usuario.id);
    if (!participa && usuario.papel !== "admin") throw new ForbiddenError(DE_FORA);

    const desde = new URL(req.url).searchParams.get("desde") ?? undefined;
    return NextResponse.json({
      participa,
      mensagens: participa ? await lerConversaEquipe(db, usuario.id, desde) : [],
      participantes: participantes(usuarios, estado.fora),
      nomes: Object.fromEntries(usuarios.map((u) => [u.id, u.nome])),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();

    const body = await readJsonBody(req);
    const problemas = recusarChaves(body, ["texto"]);
    if (typeof body.texto !== "string") problemas.push("texto deve ser string não vazia");
    if (problemas.length > 0) throw new ValidationError(problemas);

    if (!participaDaEquipe(await estadoEquipe(db), usuario.id)) throw new ForbiddenError(DE_FORA);
    const ativos = (await listUsuarios(db)).filter((u) => u.ativo).map((u) => u.id);
    const mensagem = await enviarParaEquipe(db, usuario.id, ativos, body.texto as string);
    return NextResponse.json({ mensagem });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const db = getDb();
    const admin = await requireAdmin(db, req);
    const body = await readJsonBody(req);
    const problemas = recusarChaves(body, ["userId", "participa"]);
    if (typeof body.userId !== "string" || !body.userId) problemas.push("userId é obrigatório");
    if (typeof body.participa !== "boolean") problemas.push("participa deve ser booleano");
    if (problemas.length > 0) throw new ValidationError(problemas);

    const usuarios = await listUsuarios(db);
    const alvo = usuarios.find((u) => u.id === body.userId);
    if (!alvo) throw new NotFoundError("Usuário não encontrado.");
    if (alvo.id === admin.id && body.participa === false) {
      throw new ForbiddenError("Você não pode tirar a si mesmo da conversa da equipe.");
    }
    const { fora } = await definirParticipante(db, alvo.id, body.participa as boolean);
    return NextResponse.json({ participantes: participantes(usuarios, fora) });
  } catch (error) {
    return handleRouteError(error);
  }
}
