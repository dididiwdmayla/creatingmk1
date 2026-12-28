import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, jsonError } from "@/lib/http";
import { corpoAte } from "@/lib/simulacao/servidor/corpo";
import { registrarUsoLocal } from "@/lib/simulacao/servidor/repo";

/**
 * POST /api/demo-apresentacao/uso: rota PÚBLICA do modo de UM CELULAR, em que
 * a sessão mora no aparelho. Recebe só a contagem (`{ segredo, duracaoMs,
 * toques, cara? }`), para a ficha do lead saber que houve apresentação e o
 * editor saber que versão do site o dono escolheu. Nada do que foi marcado ou escrito sai do aparelho. Segredo errado: 404.
 */
const CORPO_MAX_BYTES = 1024;

export async function POST(req: Request) {
  try {
    const bytes = await corpoAte(req, CORPO_MAX_BYTES);
    if (bytes === undefined) return jsonError(413, "corpo_grande", "Corpo acima de 1 KB.");
    let corpo: Record<string, unknown> | null;
    try {
      corpo = JSON.parse(bytes.toString("utf8"));
    } catch {
      corpo = null;
    }
    const resultado = await registrarUsoLocal(getDb(), corpo?.segredo, corpo);
    if (resultado === "invalido") return jsonError(400, "validation_error", "Uso inválido.");
    if (resultado === "nao_encontrada") return jsonError(404, "not_found", "Apresentação não encontrada.");
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleRouteError(error);
  }
}
