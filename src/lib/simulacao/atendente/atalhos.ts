import type { Falas } from "../falas";
import type { ConfigSessao, EstadoApresentacao, ModuloId } from "../tipos";
import type { ContextoAtendente } from "./responder";

/** Módulos que a conversa oferece num botão, em vez de resolver por mensagem. */
export type ModuloDeAtalho = Extract<ModuloId, "pedido">;

const TEXTOS: Record<ModuloDeAtalho, (f: Falas) => { chamada: string; convite: string; peloSite: string }> = {
  pedido: (f) => f.ped,
};

export const ehAtalho = (modulo: ModuloId): modulo is ModuloDeAtalho => Object.hasOwn(TEXTOS, modulo);

/** Como a conversa convida para outro módulo: no botão, na fala e por texto. */
export const textosDoAtalho = (modulo: ModuloDeAtalho, f: Falas) => TEXTOS[modulo](f);

export const atalhosDe = ({ modulos }: Pick<ConfigSessao, "modulos">): ModuloDeAtalho[] =>
  modulos.filter(ehAtalho);

/** O que o atendente sabe da sessão, fora o fio da conversa. */
export function contextoDaSessao({
  config,
  modulos,
}: Pick<EstadoApresentacao, "config" | "modulos">): Omit<ContextoAtendente, "agora" | "naAgenda"> {
  return {
    config: config.conversa!,
    agenda: config.agendamento,
    lista: modulos.agendamento?.lista ?? [],
    pagamento: modulos.pagamento && config.pagamento,
    ...(!modulos.agendamento && { semMarcar: true as const }),
    atalhos: atalhosDe(config),
    pedido: modulos.pedido?.pedidos.at(-1),
    ...(modulos.pedido?.pausado && { pausado: true as const }),
  };
}
