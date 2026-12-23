import { createHash, randomBytes } from "node:crypto";

/**
 * Os segredos da apresentação. Cada um é `id do documento + 128 bits
 * aleatórios`, em hexadecimal: o id na frente deixa a rota achar o documento
 * com UMA leitura (sem índice nem varredura), e os 32 caracteres de trás são
 * o segredo de verdade. Hexadecimal porque o link passa por conversa e por
 * QR, onde `-` e `_` no fim costumam ficar para trás.
 */
const TAMANHO_ID = 24;
const BYTES_SEGREDO = 16;
const FORMATO = new RegExp(`^[0-9a-f]{${TAMANHO_ID + BYTES_SEGREDO * 2}}$`);

/**
 * Um documento por DEMO, não por sessão aberta: começar outra apresentação
 * reescreve este documento, e os segredos da anterior deixam de bater na
 * mesma gravação. Sem segundo documento para manter em dia.
 */
export function idDaApresentacao(demoId: string, avulsa: boolean): string {
  return createHash("sha256")
    .update(`${avulsa ? "avulsa" : "lead"}:${demoId}`)
    .digest("hex")
    .slice(0, TAMANHO_ID);
}

export function gerarSegredo(id: string): string {
  return id + randomBytes(BYTES_SEGREDO).toString("hex");
}

/** O id do documento dentro de um segredo bem formado; `undefined` no resto. */
export function idDoSegredo(segredo: unknown): string | undefined {
  return typeof segredo === "string" && FORMATO.test(segredo)
    ? segredo.slice(0, TAMANHO_ID)
    : undefined;
}
