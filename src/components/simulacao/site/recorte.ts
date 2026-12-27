import { MAX_ARQUIVO_BYTES } from "@/lib/simulacao/arquivos";

/** Tudo do enquadramento que não é tela: abrir, mover, aproximar e recortar. */

export type FotoAberta = { ok: true; tela: HTMLCanvasElement } | { ok: false; motivo: "heic" | "naoAbre" };

/** Uma foto de 12 MB vira isto uma vez só: arrastar não pode pesar no celular. */
const LADO_DE_TRABALHO = 2_000;
const MARCAS_HEIC = /^ftyp(hei[cfxms]|hev[cxms]|mif1|msf1)/;

async function ehHeic(arquivo: File): Promise<boolean> {
  if (/hei[cf]/i.test(arquivo.type) || /\.hei[cf]$/i.test(arquivo.name)) return true;
  const inicio = new Uint8Array(await arquivo.slice(4, 12).arrayBuffer());
  return MARCAS_HEIC.test(String.fromCharCode(...inicio));
}

/** Abre a foto já em pé (a câmera grava deitada e anota o giro) e num tamanho bom de mexer. */
export async function abrirFoto(arquivo: File): Promise<FotoAberta> {
  const url = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    imagem.src = url;
    await imagem.decode();
    const { naturalWidth: l, naturalHeight: a } = imagem;
    const escala = Math.min(1, LADO_DE_TRABALHO / Math.max(l, a));
    const tela = document.createElement("canvas");
    tela.width = Math.max(1, Math.round(l * escala));
    tela.height = Math.max(1, Math.round(a * escala));
    const pincel = tela.getContext("2d");
    if (!l || !a || !pincel) throw new Error("vazia");
    // Recorte sem fundo vira JPEG: sem isto, o transparente sai preto.
    pincel.fillStyle = "#fff";
    pincel.fillRect(0, 0, tela.width, tela.height);
    pincel.drawImage(imagem, 0, 0, tela.width, tela.height);
    return { ok: true, tela };
  } catch {
    return { ok: false, motivo: (await ehHeic(arquivo).catch(() => false)) ? "heic" : "naoAbre" };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Centro do quadro na foto (0 a 1) e o quanto está aproximada. */
export interface Quadro {
  x: number;
  y: number;
  zoom: number;
}
export const MAX_ZOOM = 4;
export const CENTRO: Quadro = { x: 0.5, y: 0.5, zoom: 1 };

/** Que parte da foto cabe no quadro, em fração de cada lado. Sempre o cobre inteiro. */
export function parteVisivel(razaoDaFoto: number, razao: number, zoom: number): { l: number; a: number } {
  return razaoDaFoto > razao ? { l: razao / razaoDaFoto / zoom, a: 1 / zoom } : { l: 1 / zoom, a: razaoDaFoto / razao / zoom };
}

/** O quadro nunca sai da foto: não há como mandar uma borda vazia. */
export function ajustar(quadro: Quadro, razaoDaFoto: number, razao: number): Quadro {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, quadro.zoom));
  const { l, a } = parteVisivel(razaoDaFoto, razao, zoom);
  const dentro = (centro: number, parte: number) => Math.min(1 - parte / 2, Math.max(parte / 2, centro));
  return { zoom, x: dentro(quadro.x, l), y: dentro(quadro.y, a) };
}

const TENTATIVAS: readonly [lado: number, qualidade: number][] = [
  [1_200, 0.84],
  [1_200, 0.72],
  [1_000, 0.7],
  [800, 0.65],
  [640, 0.6],
  [480, 0.5],
];

async function emJpeg(razao: number, maior: number, desenhar: (pincel: CanvasRenderingContext2D, l: number, a: number) => void) {
  for (const [lado, qualidade] of TENTATIVAS) {
    const base = Math.min(lado, maior);
    const tela = document.createElement("canvas");
    tela.width = Math.max(1, Math.round(razao >= 1 ? base : base * razao));
    tela.height = Math.max(1, Math.round(razao >= 1 ? base / razao : base));
    const pincel = tela.getContext("2d");
    if (!pincel) return undefined;
    pincel.imageSmoothingQuality = "high";
    desenhar(pincel, tela.width, tela.height);
    const pronta = await new Promise<Blob | null>((r) => tela.toBlob(r, "image/jpeg", qualidade));
    if (pronta && pronta.size <= MAX_ARQUIVO_BYTES) return pronta;
  }
  return undefined;
}

/** O que está no quadro, na proporção do espaço, até 1200 px e 200 KB. */
export function recortar(foto: HTMLCanvasElement, quadro: Quadro, razao: number): Promise<Blob | undefined> {
  const { l, a } = parteVisivel(foto.width / foto.height, razao, quadro.zoom);
  const de = { l: l * foto.width, a: a * foto.height };
  return emJpeg(razao, Math.max(de.l, de.a), (pincel, largura, altura) =>
    pincel.drawImage(
      foto,
      (quadro.x - l / 2) * foto.width,
      (quadro.y - a / 2) * foto.height,
      de.l,
      de.a,
      0,
      0,
      largura,
      altura,
    ),
  );
}

/** O antes e o depois numa imagem só, com o nome de cada metade escrito. */
export async function juntarFotos(
  fotos: readonly [antes: Blob, depois: Blob],
  razao: number,
  nomes: readonly [string, string],
): Promise<Blob | undefined> {
  try {
    const imagens = await Promise.all(fotos.map((foto) => createImageBitmap(foto)));
    const deitada = razao >= 1;
    const vao = 0.006;
    const pronta = await emJpeg(razao, 1_200, (pincel, l, a) => {
      pincel.fillStyle = "#fff";
      pincel.fillRect(0, 0, l, a);
      const fresta = Math.max(l, a) * vao;
      const [cl, ca] = deitada ? [(l - fresta) / 2, a] : [l, (a - fresta) / 2];
      const letra = Math.max(18, Math.round(Math.min(cl, ca) * 0.075));
      pincel.font = `600 ${letra}px system-ui, sans-serif`;
      pincel.textBaseline = "middle";
      imagens.forEach((imagem, i) => {
        const [x, y] = deitada ? [i * (cl + fresta), 0] : [0, i * (ca + fresta)];
        const { l: pl, a: pa } = parteVisivel(imagem.width / imagem.height, cl / ca, 1);
        const [ol, oa] = [pl * imagem.width, pa * imagem.height];
        pincel.drawImage(imagem, (imagem.width - ol) / 2, (imagem.height - oa) / 2, ol, oa, x, y, cl, ca);
        const largura = pincel.measureText(nomes[i]).width + letra;
        pincel.fillStyle = "rgba(0,0,0,.72)";
        pincel.fillRect(x, y + ca - letra * 1.8, largura, letra * 1.8);
        pincel.fillStyle = "#fff";
        pincel.fillText(nomes[i], x + letra / 2, y + ca - letra * 0.88);
      });
    });
    imagens.forEach((i) => i.close());
    return pronta;
  } catch {
    return undefined;
  }
}
