import { NextResponse } from "next/server";

import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { eventoValido, visaoPublica } from "@/lib/simulacao/nucleo";
import { consultar, registrarEvento } from "@/lib/simulacao/servidor/repo";

/**
 * /api/demo-apresentacao — rota PÚBLICA do modo Apresentação (exceção no
 * proxy, como /api/demo-visita): o segundo celular pode ser o do próprio
 * dono do negócio, sem login. Quem abre a porta é o segredo, conferido aqui
 * em tempo constante; o PAPEL (cliente ou painel) sai dele, e nenhum campo
 * da requisição o muda.
 *
 * GET  — a consulta de 1,5 s. Segredo no cabeçalho `x-apresentacao` (fora da
 *        URL, que fica em log). `?visto=` é o último número visto; sem
 *        novidade, 204 sem corpo. Uma leitura de documento, no máximo.
 * POST — um evento: `{ segredo, evento: { id, modulo, tipo, dados } }`.
 *        200 aplicado (ou repetido), 409 recusado, os dois com o estado novo.
 *
 * Segredo errado, mal formado ou de apresentação inexistente: 404 com o
 * mesmo corpo. Encerrada ou vencida, com o segredo CERTO: 410.
 */

const CORPO_MAX_BYTES = 4 * 1024;
const SEM_CACHE = { "Cache-Control": "no-store" };

const naoEncontrada = () => jsonError(404, "not_found", "Apresentação não encontrada.");
const foiEncerrada = () => jsonError(410, "encerrada", "Apresentação encerrada.");

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const resposta = await consultar(getDb(), req.headers.get("x-apresentacao"));
    if (!resposta) return naoEncontrada();
    if (resposta.encerrada) return foiEncerrada();

    const { estado } = resposta.apresentacao;
    const nadaMudou =
      params.get("visto") === String(estado.seq) && params.get("outro") === (resposta.outro ? "1" : "0");
    if (nadaMudou) return new NextResponse(null, { status: 204, headers: SEM_CACHE });
    return NextResponse.json(
      { ...visaoPublica(estado), outro: resposta.outro },
      { headers: SEM_CACHE },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: Request) {
  try {
    const texto = await corpoAte(req, CORPO_MAX_BYTES);
    if (texto === undefined) return jsonError(413, "corpo_grande", "Corpo acima de 4 KB.");

    const corpo = lerCorpo(texto);
    if (!corpo) return jsonError(400, "validation_error", "Evento inválido.");

    const resposta = await registrarEvento(getDb(), corpo.segredo, corpo.evento);
    if (!resposta) return naoEncontrada();
    if (resposta.encerrada) return foiEncerrada();

    const { resultado, apresentacao, outro } = resposta;
    const visao = { ...visaoPublica(apresentacao.estado), outro };
    return resultado.ok
      ? NextResponse.json({ ok: true, visao }, { headers: SEM_CACHE })
      : NextResponse.json(
          { ok: false, motivo: resultado.motivo, visao },
          { status: 409, headers: SEM_CACHE },
        );
  } catch (error) {
    return handleRouteError(error);
  }
}

/** Lê o corpo até o teto. `undefined` = passou dele (e o resto nem é lido). */
async function corpoAte(req: Request, max: number): Promise<string | undefined> {
  if (Number(req.headers.get("content-length") ?? 0) > max) return undefined;
  const leitor = req.body?.getReader();
  if (!leitor) return "";
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await leitor.cancel();
      return undefined;
    }
    partes.push(value);
  }
  return Buffer.concat(partes).toString("utf8");
}

function lerCorpo(texto: string) {
  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return undefined;
  }
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) return undefined;
  const { segredo, evento, ...resto } = corpo as Record<string, unknown>;
  if (Object.keys(resto).length > 0 || !eventoValido(evento)) return undefined;
  return { segredo, evento };
}
