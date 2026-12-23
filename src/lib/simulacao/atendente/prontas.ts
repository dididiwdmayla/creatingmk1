import { falasDe } from "../falas";
import { responderToque, type ContextoAtendente } from "./responder";

export interface RespostaPronta {
  titulo: string;
  texto: string;
}

/**
 * As respostas prontas com os dados DAQUELE negócio: um toque no painel, ou
 * copiar e colar quando o WhatsApp de verdade não respondeu sozinho. Saem do
 * mesmo atendente, então nunca dizem um preço que ele não diria.
 */
export function respostasProntas(
  contexto: Pick<ContextoAtendente, "config" | "agenda" | "lista" | "agora">,
): RespostaPronta[] {
  const { auto } = falasDe(contexto.config.idioma);
  const c: ContextoAtendente = {
    ...contexto,
    naAgenda: () => ({ ok: false, motivo: "invalido" }),
  };
  const dizer = (o: "agendar" | "preco" | "onde" | "funcionamento") => {
    const { falas, resolveu } = responderToque(c, { t: "perguntar", o });
    const [{ texto, opcoes }] = falas;
    if (o === "agendar") return opcoes ? [texto, ...opcoes.map((x) => `• ${x.rotulo}`)].join("\n") : undefined;
    return resolveu ? texto : undefined;
  };
  return [
    { titulo: auto.bVerHorarios, texto: dizer("agendar") },
    { titulo: auto.bPrecos, texto: dizer("preco") },
    { titulo: auto.bEndereco, texto: dizer("onde") },
    { titulo: auto.bFuncionamento, texto: dizer("funcionamento") },
  ].filter((p): p is RespostaPronta => p.texto !== undefined);
}
