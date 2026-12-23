import { falasDe } from "../falas";
import type { Mensagem } from "../modulos/conversa";
import { responderTexto, type ContextoAtendente } from "./responder";

export interface ConversaDeExemplo {
  id: string;
  nome: string;
  mensagens: Mensagem[];
}

/** Há quantos minutos cada exemplo aconteceu, do mais novo ao mais velho. */
const HA_MINUTOS = [38, 96, 171, 260];

/**
 * Quatro conversas já resolvidas, para a lista do painel não nascer vazia.
 * Quem respondeu foi o atendente de verdade, com os dados desta demo; nada
 * disto é guardado nem enviado.
 */
export function conversasDeExemplo(
  contexto: Pick<ContextoAtendente, "config" | "agenda" | "lista">,
  inicio: number,
): ConversaDeExemplo[] {
  const { equipe } = falasDe(contexto.config.idioma);
  return equipe.nomes.map((nome, i) => {
    const em = inicio - HA_MINUTOS[i] * 60_000;
    const { falas } = responderTexto(
      { ...contexto, agora: em, naAgenda: () => ({ ok: false, motivo: "invalido" }) },
      equipe.perguntas[i],
    );
    return {
      id: `exemplo${i}`,
      nome,
      mensagens: [
        { id: `exemplo${i}p`, de: "cliente", seq: 0, em, texto: equipe.perguntas[i] },
        ...falas.map((f, n): Mensagem => ({ id: `exemplo${i}r${n}`, de: "auto", seq: 0, em, ...f })),
      ],
    };
  });
}
