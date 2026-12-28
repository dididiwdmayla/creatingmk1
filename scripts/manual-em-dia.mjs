#!/usr/bin/env node
/**
 * O manual está em dia? Compara a branch com a base: se mudou algo que quem usa
 * o Radar vê e nenhum texto do manual mudou, falha e lista os arquivos.
 *
 *   node scripts/manual-em-dia.mjs [base]
 *
 * A base padrão é a branch padrão do repositório. Vale o que está commitado.
 * Mudança que ninguém percebe passa com esta linha numa mensagem de commit:
 *
 *   Manual: nada muda para quem usa
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const BASE_PADRAO = "origin/claude/radar-architecture-setup-49czui";
export const DISPENSA = "Manual: nada muda para quem usa";

/** Telas, componentes, editor e skins. */
const VISIVEL = [
  /^src\/app\//,
  /^src\/components\//,
  /^src\/lib\/menu\.ts$/,
  /^src\/lib\/demos\/(registry|abasEditor)\.ts$/,
  /^public\/demos\//,
];
const INVISIVEL = [/^src\/app\/(api|interno)\//, /(^|\/)__tests__\//, /\.test\.tsx?$/];

const TEXTOS = /^src\/lib\/manual\/textos\//;

/** Os arquivos que pedem uma palavra no manual. Vazio = em dia. */
export function faltaNoManual(arquivos, mensagens) {
  if (arquivos.some((a) => TEXTOS.test(a))) return [];
  if (mensagens.split("\n").some((linha) => linha.trim() === DISPENSA)) return [];
  return arquivos.filter((a) => VISIVEL.some((r) => r.test(a)) && !INVISIVEL.some((r) => r.test(a)));
}

function main() {
  const base = process.argv[2] ?? BASE_PADRAO;
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const falta = faltaNoManual(
    git("diff", "--name-only", "--no-renames", "-z", `${base}...HEAD`).split("\0").filter(Boolean),
    git("log", "--format=%B", `${base}..HEAD`),
  );
  if (falta.length === 0) {
    console.log("Manual em dia.");
    return;
  }
  console.error(
    [
      "Mudou algo que quem usa o Radar vê, e o manual não mudou:",
      "",
      ...falta.map((a) => `  ${a}`),
      "",
      "Atualize o texto em src/lib/manual/textos/ e acrescente uma entrada em mudancas.ts.",
      "Se ninguém vai perceber a mudança, ponha esta linha numa mensagem de commit:",
      "",
      `  ${DISPENSA}`,
    ].join("\n"),
  );
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
