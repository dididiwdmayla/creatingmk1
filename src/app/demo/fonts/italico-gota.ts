import { Newsreader } from "next/font/google";

/** O itálico da Newsreader, para o título inclinado da Gota (`automotiva-reflexo`). */
const newsreaderItalico = Newsreader({
  variable: "--font-ea-italico",
  subsets: ["latin"],
  preload: false,
  weight: "300",
  style: "italic",
});

export const italicoGotaClassName = newsreaderItalico.variable;
