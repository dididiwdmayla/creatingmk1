import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const SCRIPT = resolve("scripts/manual-em-dia.mjs");
const SKIN = "src/components/demos/barbearia/Skin.tsx";

let repo: string;
const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], {
    cwd: repo,
    encoding: "utf8",
  });
function commitar(arquivos: string[], mensagem = "muda") {
  for (const arquivo of arquivos) {
    mkdirSync(dirname(join(repo, arquivo)), { recursive: true });
    writeFileSync(join(repo, arquivo), mensagem);
  }
  git("add", "-A");
  git("commit", "-qm", mensagem);
}
const conferir = () => spawnSync("node", [SCRIPT, "base"], { cwd: repo, encoding: "utf8" });

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "manual-"));
  git("init", "-qb", "base");
  commitar(["README.md"], "começo");
  git("checkout", "-qb", "trabalho");
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

describe("manual-em-dia.mjs", () => {
  it("tela, componente e skin sem texto novo no manual: falha e lista", () => {
    commitar([SKIN, "src/app/(app)/leads/page.tsx", "src/lib/costs/usage.ts"]);
    const { status, stderr } = conferir();
    expect(status).toBe(1);
    expect(stderr).toContain(SKIN);
    expect(stderr).toContain("src/app/(app)/leads/page.tsx");
    expect(stderr).not.toContain("usage.ts");
  });

  it("com um texto do manual no mesmo PR, passa", () => {
    commitar([SKIN]);
    commitar(["src/lib/manual/textos/mudancas.ts"]);
    expect(conferir().status).toBe(0);
  });

  it("a linha de dispensa vale sozinha na linha, não citada no meio de uma frase", () => {
    commitar([SKIN], "tentei Manual: nada muda para quem usa");
    expect(conferir().status).toBe(1);
    commitar([SKIN], "Troca o nome de uma função\n\nManual: nada muda para quem usa");
    expect(conferir().status).toBe(0);
  });

  it("rota, teste e regra interna não pedem manual", () => {
    commitar(["src/app/api/leads/route.ts", "src/components/__tests__/Nav.test.tsx", "src/lib/errors.ts"]);
    expect(conferir().status).toBe(0);
  });

  it("o que entrou na base depois não conta para a branch", () => {
    git("checkout", "-q", "base");
    commitar([SKIN]);
    git("checkout", "-q", "trabalho");
    commitar(["src/lib/errors.ts"]);
    expect(conferir().status).toBe(0);
  });
});
