import { ValidationError } from "@/lib/errors";

/** Lê o corpo até o teto. `undefined` = passou dele (e o resto nem é lido). */
export async function corpoAte(req: Request, max: number): Promise<Buffer | undefined> {
  if (Number(req.headers.get("content-length") ?? 0) > max) return undefined;
  const leitor = req.body?.getReader();
  if (!leitor) return Buffer.alloc(0);
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await leitor.cancel();
      return undefined;
    }
    partes.push(value);
  }
  return Buffer.concat(partes);
}

/** De qual demo é o pedido, nas rotas de quem apresenta. */
export function alvoDoCorpo(corpo: Record<string, unknown>): { demoId: string; avulsa: boolean } {
  const { demoId, avulsa } = corpo;
  const problemas: string[] = [];
  if (typeof demoId !== "string" || !demoId || demoId.length > 200 || demoId.includes("/")) {
    problemas.push("demoId inválido");
  }
  if (typeof avulsa !== "boolean") problemas.push("avulsa deve ser booleano");
  if (problemas.length > 0) throw new ValidationError(problemas);
  return { demoId: demoId as string, avulsa: avulsa as boolean };
}
