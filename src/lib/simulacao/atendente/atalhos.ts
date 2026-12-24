import { nomeDoCliente } from "../clientes";
import type { Falas } from "../falas";
import type { ConfigSessao, EstadoApresentacao, ModuloId } from "../tipos";
import type { ContextoAtendente } from "./responder";
import { normalizar } from "./texto";

/** Módulos que a conversa oferece num botão, em vez de resolver por mensagem. */
export type ModuloDeAtalho = Extract<ModuloId, "pedido" | "proposta" | "triagem" | "orcamento">;

const TEXTOS: Record<ModuloDeAtalho, (f: Falas) => { chamada: string; convite: string; peloSite: string }> = {
  pedido: (f) => f.ped,
  proposta: (f) => f.prop,
  triagem: (f) => f.tri,
  orcamento: (f) => f.orc,
};

export const ehAtalho = (modulo: ModuloId): modulo is ModuloDeAtalho => Object.hasOwn(TEXTOS, modulo);

/** Como a conversa convida para outro módulo: no botão, na fala e por texto. */
export const textosDoAtalho = (modulo: ModuloDeAtalho, f: Falas) => TEXTOS[modulo](f);

export const atalhosDe = ({ modulos }: Pick<ConfigSessao, "modulos">): ModuloDeAtalho[] =>
  modulos.filter(ehAtalho);

/** As palavras que pedem cada um, nas sete línguas, já sem acento e sem caixa. */
const PEDE: Record<ModuloDeAtalho, RegExp> = {
  pedido: /\b(pedido|pedidos|pedir|delivery|order|orders|commande|commander|bestellen|bestellung|ordinare|ordine|bestelling)\b/,
  proposta: /\b(proposta|oferta|desconto|negociar|negocia|offer|discount|negotiate|descuento|offre|remise|negocier|rabatt|verhandeln|offerta|sconto|trattare|bod|korting|onderhandelen)\b/,
  triagem: /\b(meu caso|minha situacao|um problema|my case|my situation|mi caso|mi situacion|mon cas|ma situation|mein fall|mein anliegen|mio caso|mia situazione|mijn zaak|mijn situatie)\b/,
  orcamento: /\b(orcamento|orcamentos|orcar|quote|estimate|presupuesto|devis|kostenvoranschlag|preventivo|offerte)\b/,
};

/** Qual destes a pessoa pediu com todas as letras, numa mensagem ou no botão do site. */
export function atalhoPedido(texto: string, modulos: readonly ModuloId[]): ModuloDeAtalho | undefined {
  const limpo = normalizar(texto);
  return modulos.filter(ehAtalho).find((m) => PEDE[m].test(limpo));
}

/** O que o atendente sabe da sessão, fora o fio da conversa. */
export function contextoDaSessao({
  config,
  modulos,
}: Pick<EstadoApresentacao, "config" | "modulos">): Omit<ContextoAtendente, "agora" | "naAgenda"> {
  return {
    config: config.conversa!,
    agenda: config.agendamento,
    lista: modulos.agendamento?.lista ?? [],
    pagamento: modulos.pagamento && !config.pagamento?.desligado ? config.pagamento : undefined,
    nomeDoCliente: nomeDoCliente({ modulos }),
    ...(!modulos.agendamento && { semMarcar: true as const }),
    atalhos: atalhosDe(config),
    pedido: modulos.pedido?.pedidos.at(-1),
    ...(modulos.pedido?.pausado && { pausado: true as const }),
  };
}
