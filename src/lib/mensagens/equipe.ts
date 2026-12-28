import type { AppDb } from "@/lib/firestore-like";

import { validarTexto } from "./repo";
import {
  EQUIPE_COLLECTION,
  EQUIPE_DOC,
  MENSAGENS_EQUIPE_COLLECTION,
  type EstadoEquipe,
  type MensagemEquipe,
  type ResumoEquipe,
} from "./types";

/**
 * Repositório da conversa da equipe (ver `types.ts`). O estado (última
 * mensagem, não lidas por pessoa, quem está fora) anda na MESMA transação de
 * cada envio, então o número do menu custa a leitura de um doc, e não da
 * conversa inteira a cada consulta.
 */

function refEstado(db: AppDb) {
  return db.collection(EQUIPE_COLLECTION).doc(EQUIPE_DOC);
}

function lerMensagem(id: unknown, data: Record<string, unknown> | undefined): MensagemEquipe | undefined {
  const { deUserId, texto, criadaEm } = data ?? {};
  if (
    typeof id !== "string" ||
    typeof deUserId !== "string" ||
    typeof texto !== "string" ||
    typeof criadaEm !== "string"
  ) {
    return undefined;
  }
  return { id, deUserId, texto, criadaEm };
}

/** Doc ausente ou malformado = conversa nova, com todo mundo dentro. */
function lerEstado(data: Record<string, unknown> | undefined): EstadoEquipe {
  const fora = Array.isArray(data?.fora)
    ? data.fora.filter((id): id is string => typeof id === "string")
    : [];
  const naoLidas: Record<string, number> = {};
  if (typeof data?.naoLidas === "object" && data.naoLidas !== null) {
    for (const [id, total] of Object.entries(data.naoLidas)) {
      if (typeof total === "number" && total > 0) naoLidas[id] = Math.floor(total);
    }
  }
  const ultima = data?.ultimaMensagem as Record<string, unknown> | undefined;
  const ultimaMensagem = lerMensagem(ultima?.id, ultima);
  return { fora, naoLidas, ...(ultimaMensagem && { ultimaMensagem }) };
}

export async function estadoEquipe(db: AppDb): Promise<EstadoEquipe> {
  const snap = await refEstado(db).get();
  return lerEstado(snap.exists ? snap.data() : undefined);
}

export function participaDaEquipe(estado: EstadoEquipe, userId: string): boolean {
  return !estado.fora.includes(userId);
}

/** Quem está fora não vê nem que houve mensagem. */
export function resumoDaEquipe(estado: EstadoEquipe, userId: string): ResumoEquipe {
  if (!participaDaEquipe(estado, userId)) return { participa: false, naoLidas: 0 };
  return {
    participa: true,
    naoLidas: estado.naoLidas[userId] ?? 0,
    ...(estado.ultimaMensagem && { ultimaMensagem: estado.ultimaMensagem }),
  };
}

/** `ativos` vem da rota, que conhece /usuarios: são eles que ganham não lida. */
export async function enviarParaEquipe(
  db: AppDb,
  deUserId: string,
  ativos: string[],
  texto: string,
  now: Date = new Date(),
): Promise<MensagemEquipe> {
  const mensagem: MensagemEquipe = {
    id: crypto.randomUUID(),
    deUserId,
    texto: validarTexto(texto),
    criadaEm: now.toISOString(),
  };
  const { id, ...doc } = mensagem;
  await db.runTransaction(async (tx) => {
    const ref = refEstado(db);
    const snap = await tx.get(ref);
    const estado = lerEstado(snap.exists ? snap.data() : undefined);
    const naoLidas = { ...estado.naoLidas };
    for (const userId of ativos) {
      if (userId === deUserId || !participaDaEquipe(estado, userId)) continue;
      naoLidas[userId] = (naoLidas[userId] ?? 0) + 1;
    }
    tx.set(db.collection(MENSAGENS_EQUIPE_COLLECTION).doc(id), doc);
    tx.set(ref, { fora: estado.fora, naoLidas, ultimaMensagem: mensagem });
  });
  return mensagem;
}

/**
 * A conversa, da mais antiga para a mais nova, marcada como lida para quem a
 * abriu. Com `desde` = id da última mensagem que a tela já tem, devolve `null`
 * se nada mudou, sem ler a conversa: é o caso de quase toda consulta.
 */
export async function lerConversaEquipe(
  db: AppDb,
  userId: string,
  desde?: string,
): Promise<MensagemEquipe[] | null> {
  const estado = await estadoEquipe(db);
  const emDia = desde !== undefined && desde === estado.ultimaMensagem?.id;
  if (emDia && !estado.naoLidas[userId]) return null;

  const snapshot = await db.collection(MENSAGENS_EQUIPE_COLLECTION).get();
  const mensagens = snapshot.docs
    .map((doc) => lerMensagem(doc.id, doc.data()))
    .filter((mensagem) => mensagem !== undefined)
    .sort((a, b) => a.criadaEm.localeCompare(b.criadaEm));

  if (estado.naoLidas[userId]) {
    await db.runTransaction(async (tx) => {
      const ref = refEstado(db);
      const snap = await tx.get(ref);
      const agora = lerEstado(snap.exists ? snap.data() : undefined);
      // Chegou outra enquanto esta leitura acontecia: ela continua não lida,
      // e a próxima consulta resolve.
      if (!mensagens.some(({ id }) => id === agora.ultimaMensagem?.id)) return;
      const naoLidas = { ...agora.naoLidas };
      delete naoLidas[userId];
      tx.set(ref, { ...agora, naoLidas });
    });
  }
  return mensagens;
}

export async function definirParticipante(
  db: AppDb,
  userId: string,
  participa: boolean,
): Promise<EstadoEquipe> {
  return db.runTransaction(async (tx) => {
    const ref = refEstado(db);
    const snap = await tx.get(ref);
    const estado = lerEstado(snap.exists ? snap.data() : undefined);
    const fora = estado.fora.filter((id) => id !== userId);
    const naoLidas = { ...estado.naoLidas };
    if (!participa) {
      fora.push(userId);
      delete naoLidas[userId];
    }
    const novo = { ...estado, fora, naoLidas };
    tx.set(ref, novo);
    return novo;
  });
}
