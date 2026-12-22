import localFont from "next/font/local";

/** Farol: uma família só, Archivo variável — larga no letreiro, normal no texto. */
const farolArchivo = localFont({
  src: "../../../../../../public/fontes/archivo-latin-standard-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-ea-display",
  display: "swap",
  preload: false,
});

const farolArchivoCorpo = localFont({
  src: "../../../../../../public/fontes/archivo-latin-standard-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--font-ea-corpo",
  display: "swap",
  preload: false,
});

export const automotivaFontClassName = `${farolArchivo.variable} ${farolArchivoCorpo.variable}`;
