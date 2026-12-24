import variantes from "./variantes.json";

/**
 * Larguras disponíveis de cada foto de exemplo, geradas por
 * `scripts/variantes-foto.mjs`: `{ pasta: { slot: [original, ...menores] } }`.
 * O arquivo original fica onde sempre esteve
 * (`/demos/<pasta>/foto/<slot>.webp`, o caminho do contrato de cada skin) e
 * as versões menores ao lado, numa pasta por largura
 * (`/demos/<pasta>/foto/800/<slot>.webp`). Original 0 = pesado demais para
 * o pouco que acrescenta à maior versão: fica só no `src`.
 */
const VARIANTES: Record<string, Record<string, number[]>> = variantes;

const FOTO = /^\/demos\/([^/]+)\/foto\/([^/]+)\.webp$/;

function larguras(src: string): { pasta: string; slot: string; original: number; menores: number[] } | undefined {
  const partes = FOTO.exec(src);
  const lista = partes && VARIANTES[partes[1]]?.[partes[2]];
  if (!lista) return undefined;
  const [original, ...menores] = lista;
  return { pasta: partes[1], slot: partes[2], original, menores };
}

/** `srcSet` de uma foto de exemplo; `undefined` para qualquer outra imagem. */
export function srcSetDaFoto(src: string): string | undefined {
  const foto = larguras(src);
  if (!foto) return undefined;
  return [
    ...foto.menores.map((w) => `/demos/${foto.pasta}/foto/${w}/${foto.slot}.webp ${w}w`),
    ...(foto.original ? [`${src} ${foto.original}w`] : []),
  ].join(", ");
}

/**
 * O arquivo a usar onde não existe `srcSet` (fundo em CSS): a menor versão
 * com pelo menos `minimo` px, ou a própria `src` quando não há versão.
 */
export function fotoParaFundo(src: string, minimo: number): string {
  const foto = larguras(src);
  const w = foto?.menores.find((l) => l >= minimo);
  return foto && w ? `/demos/${foto.pasta}/foto/${w}/${foto.slot}.webp` : src;
}
