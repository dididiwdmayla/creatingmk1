import { MAX_ARQUIVO_BYTES } from "@/lib/simulacao/arquivos";

/**
 * A foto sai do aparelho sempre redesenhada: cabe em 200 KB, vira JPEG em
 * qualquer celular e perde a localização e o resto dos dados da câmera.
 */
const TENTATIVAS: readonly [lado: number, qualidade: number][] = [
  [1_280, 0.8],
  [1_280, 0.6],
  [960, 0.6],
  [720, 0.5],
  [480, 0.4],
];

export async function prepararFoto(arquivo: Blob): Promise<Blob | undefined> {
  try {
    const imagem = await createImageBitmap(arquivo);
    try {
      for (const [lado, qualidade] of TENTATIVAS) {
        const escala = Math.min(1, lado / Math.max(imagem.width, imagem.height));
        const tela = document.createElement("canvas");
        tela.width = Math.max(1, Math.round(imagem.width * escala));
        tela.height = Math.max(1, Math.round(imagem.height * escala));
        tela.getContext("2d")?.drawImage(imagem, 0, 0, tela.width, tela.height);
        const pronta = await new Promise<Blob | null>((r) => tela.toBlob(r, "image/jpeg", qualidade));
        if (pronta && pronta.size <= MAX_ARQUIVO_BYTES) return pronta;
      }
    } finally {
      imagem.close();
    }
  } catch {
    // Não era imagem, ou o navegador não lê este formato.
  }
  return undefined;
}
