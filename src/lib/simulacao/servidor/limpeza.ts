import type { AppDb } from "@/lib/firestore-like";

/** Áudio e foto da conversa (ver ./arquivos.ts). Morrem com a sessão. */
export const ARQUIVOS_COLLECTION = "apresentacoesArquivos";

/** Códigos e remetentes do WhatsApp de verdade (ver ./zap.ts). */
export const ZAP_COLLECTION = "apresentacoesZap";

/** Encerrou ou recomeçou: o código deixa de abrir e o hash do número some. */
export async function apagarZap(
  db: AppDb,
  sessao: { id: string; estado: { zap?: { codigo: string } }; zapRemetentes?: readonly string[] } | undefined,
): Promise<void> {
  const codigo = sessao?.estado.zap?.codigo;
  const ids = [...(codigo ? [`cod-${codigo}`] : []), ...(sessao?.zapRemetentes ?? [])];
  await Promise.all(
    ids.map(async (id) => {
      const ref = db.collection(ZAP_COLLECTION).doc(id);
      // O remetente pode já estar em outra apresentação: o elo de lá fica.
      if ((await ref.get()).data()?.sessao === sessao?.id) await ref.delete();
    }),
  );
}

export function idDoArquivo(sessao: string, id: string): string {
  return `${sessao}-${id}`;
}

/** A sessão acabou, ou deu lugar a outra: os arquivos dela vão junto. */
export async function apagarArquivos(
  db: AppDb,
  sessao: string,
  arquivos: readonly { id: string }[] = [],
): Promise<void> {
  await Promise.all(
    arquivos.map(({ id }) => db.collection(ARQUIVOS_COLLECTION).doc(idDoArquivo(sessao, id)).delete()),
  );
}
