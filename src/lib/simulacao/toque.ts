import { agendaPeloSite, ferramentaDoSite, type ModoAgenda } from "@/lib/demos/agendaPor";

import { atalhoPedido } from "./atendente/atalhos";
import type { ToqueNoSite } from "./itens";
import type { ModuloId } from "./tipos";

/**
 * O QUE CADA BOTÃO DO SITE ABRE. A classe vem marcada pela skin (`data-ag`,
 * ver lib/demos/marcaAgenda.ts); o modo é o da demo. Uma regra só, para a
 * apresentação e para a página pública.
 */

/** O que resolve o pedido de quem preenche um formulário, em ordem. */
const DE_FORMULARIO: readonly ModuloId[] = ["pedido", "triagem", "orcamento", "agendamento"];

/**
 * A tela que o toque abre. "conversa" quer dizer o WhatsApp: a simulação, ou o
 * aplicativo quando a apresentação está com o "WhatsApp de verdade".
 *
 * O carrinho da própria skin já é um pedido montado: na conversa, ele se
 * perderia, e por isso vai para o pedido em qualquer modo.
 */
export function moduloDoToque(
  { formulario, mensagem, botao, minuto, abre }: ToqueNoSite,
  modulos: readonly ModuloId[],
  modo: ModoAgenda,
): ModuloId {
  const tem = (m: ModuloId) => modulos.includes(m);
  if (minuto !== undefined && tem("agendamento")) return "agendamento";
  const carrinho = formulario && tem("pedido");
  if (tem("conversa") && !carrinho && (botao === "zap" || !agendaPeloSite(modo))) return "conversa";
  if (abre && tem(abre)) return abre;
  const doFormulario = formulario && DE_FORMULARIO.find(tem);
  return doFormulario || atalhoPedido(mensagem, modulos) || (ferramentaDoSite(modulos) ?? modulos[0]);
}
