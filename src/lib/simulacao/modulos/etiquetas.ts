import type { EstadoApresentacao } from "../tipos";
import { ocupaHorario } from "./agendamento";
import { horariosDoCliente } from "./tempo";

/** A situação do cliente em uma palavra. Ninguém marca: ela sai da sessão. */
export type Etiqueta = "precisa" | "sinalPago" | "agendado" | "novoCliente";

export function etiquetaDoCliente(sessao: Pick<EstadoApresentacao, "modulos">): Etiqueta {
  const { conversa, pagamento } = sessao.modulos;
  if (conversa?.chamou && conversa.modo === "auto") return "precisa";
  const vivos = new Set(horariosDoCliente(sessao).filter(ocupaHorario).map((a) => a.id));
  if (pagamento?.cobrancas.some((c) => c.status === "aprovado" && vivos.has(c.agendamento))) {
    return "sinalPago";
  }
  return vivos.size > 0 ? "agendado" : "novoCliente";
}
