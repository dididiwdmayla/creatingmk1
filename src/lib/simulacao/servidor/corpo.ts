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
