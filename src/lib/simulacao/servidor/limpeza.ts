import type { AppDb } from "@/lib/firestore-like";

/** Áudio e foto da conversa (ver ./arquivos.ts). Morrem com a sessão. */
export const ARQUIVOS_COLLECTION = "apresentacoesArquivos";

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
