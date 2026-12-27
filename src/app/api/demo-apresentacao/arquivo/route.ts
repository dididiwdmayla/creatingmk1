import { NextResponse } from "next/server";

import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { MAX_ARQUIVO_BYTES } from "@/lib/simulacao/arquivos";
import { guardarArquivo, lerArquivo } from "@/lib/simulacao/servidor/arquivos";
import { corpoAte } from "@/lib/simulacao/servidor/corpo";

/**
 * /api/demo-apresentacao/arquivo — áudio e foto da conversa, e as fotos que
 * o dono põe no site (`&para=site`, só com o segredo do painel). Rota PÚBLICA
 * (exceção no proxy, como a dos eventos): quem abre é o segredo, no
 * cabeçalho `x-apresentacao`, nunca na URL. O corpo do POST é o arquivo cru.
 *
 * O formato sai dos primeiros bytes, não do que o aparelho declara; até
 * 200 KB cada, 20 na conversa e 12 no site. Sessão encerrada: não entra e não sai.
 */

const ERROS = {
  nao_encontrada: [404, "not_found", "Apresentação não encontrada."],
  encerrada: [410, "encerrada", "Apresentação encerrada."],
  grande: [413, "corpo_grande", "Arquivo acima de 200 KB."],
  formato: [415, "formato", "Só áudio e foto."],
  limite: [429, "limite", "Limite de arquivos desta apresentação."],
} as const;

function erro(qual: keyof typeof ERROS) {
  const [status, codigo, texto] = ERROS[qual];
  return jsonError(status, codigo, texto);
}

export async function GET(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get("id") ?? "";
    const arquivo = await lerArquivo(getDb(), req.headers.get("x-apresentacao"), id);
    if (!arquivo) return erro("nao_encontrada");
    return new NextResponse(new Uint8Array(arquivo.conteudo), {
      headers: {
        "Content-Type": arquivo.mime,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "attachment",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: Request) {
  try {
    const conteudo = await corpoAte(req, MAX_ARQUIVO_BYTES);
    if (!conteudo) return erro("grande");
    const { searchParams } = new URL(req.url);
    const resultado = await guardarArquivo(
      getDb(),
      req.headers.get("x-apresentacao"),
      searchParams.get("id") ?? "",
      conteudo,
      { para: searchParams.get("para") === "site" ? "site" : "conversa" },
    );
    return resultado === "ok" ? NextResponse.json({ ok: true }) : erro(resultado);
  } catch (error) {
    return handleRouteError(error);
  }
}
