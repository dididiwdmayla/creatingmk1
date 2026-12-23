import { NextResponse } from "next/server";

import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { eventoValido, visaoPublica } from "@/lib/simulacao/nucleo";
import { corpoAte } from "@/lib/simulacao/servidor/corpo";
import { consultar, registrarEvento } from "@/lib/simulacao/servidor/repo";
import { resumoDosSinais } from "@/lib/simulacao/sincronia";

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
 *        `lido=` e `fazendo=` contam ao outro celular que a conversa está
 *        aberta aqui e que alguém digita ou grava; `sinais=` é o que este já
 *        sabe do outro. Nada disso é evento: não gasta o limite da sessão.
 * POST — um evento: `{ segredo, evento: { id, modulo, tipo, dados } }`.
 *        200 aplicado (ou repetido), 409 recusado, os dois com o estado novo.
 *
 * Segredo errado, mal formado ou de apresentação inexistente: 404 com o
 * mesmo corpo. Encerrada ou vencida, com o segredo CERTO: 410.
 */

const CORPO_MAX_BYTES = 4 * 1024;
const SEM_CACHE = { "Cache-Control": "no-store" };

const SEM_SINAIS = resumoDosSinais({ recebido: 0, lido: 0 });
const numero = (valor: string | null) => (valor === null ? undefined : Number(valor));

const naoEncontrada = () => jsonError(404, "not_found", "Apresentação não encontrada.");
const foiEncerrada = () => jsonError(410, "encerrada", "Apresentação encerrada.");

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const resposta = await consultar(getDb(), req.headers.get("x-apresentacao"), {
      recebido: numero(params.get("visto")),
      lido: numero(params.get("lido")),
      fazendo: params.get("fazendo") ?? undefined,
    });
    if (!resposta) return naoEncontrada();
    if (resposta.encerrada) return foiEncerrada();

    const { estado } = resposta.apresentacao;
    const nadaMudou =
      params.get("visto") === String(estado.seq) &&
      params.get("outro") === (resposta.outro ? "1" : "0") &&
      (params.get("sinais") ?? SEM_SINAIS) === resumoDosSinais(resposta.sinais);
    if (nadaMudou) return new NextResponse(null, { status: 204, headers: SEM_CACHE });
    return NextResponse.json(
      { ...visaoPublica(estado), outro: resposta.outro, sinais: resposta.sinais },
      { headers: SEM_CACHE },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: Request) {
  try {
    const bytes = await corpoAte(req, CORPO_MAX_BYTES);
    if (bytes === undefined) return jsonError(413, "corpo_grande", "Corpo acima de 4 KB.");

    const corpo = lerCorpo(bytes.toString("utf8"));
    if (!corpo) return jsonError(400, "validation_error", "Evento inválido.");

    const resposta = await registrarEvento(getDb(), corpo.segredo, corpo.evento);
    if (!resposta) return naoEncontrada();
    if (resposta.encerrada) return foiEncerrada();

    const { resultado, apresentacao, outro, sinais } = resposta;
    const visao = { ...visaoPublica(apresentacao.estado), outro, sinais };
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
