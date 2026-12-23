import { linkWhatsApp } from "@/lib/wa";

import { falasDe } from "./falas";
import type { CanalZap, EstadoApresentacao } from "./tipos";

/**
 * O código que liga o WhatsApp do dono à sessão, e o link que os botões do
 * site abrem. Puro: a mesma leitura no aparelho e no servidor.
 */

/** Sem 0/O, 1/I/L: o código às vezes é lido em voz alta. */
export const ALFABETO_CODIGO = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const TAMANHO_CODIGO = 4;

/** "(cód. 7K2P)", com a palavra em qualquer das línguas; vale o último. */
const CODIGO = new RegExp(`\\(\\s*\\p{L}{3,8}\\.?\\s*([${ALFABETO_CODIGO}]{${TAMANHO_CODIGO}})\\s*\\)`, "giu");

export function codigoNaMensagem(texto: string): string | undefined {
  return [...texto.matchAll(CODIGO)].at(-1)?.[1].toUpperCase();
}

export function semCodigo(texto: string): string {
  return texto.replace(CODIGO, " ").trim();
}

/** A mensagem do botão do site, com o código no fim. */
export function mensagemComCodigo(pronta: string, codigo: string, idioma: string): string {
  const { zap } = falasDe(idioma);
  return `${pronta.trim() || zap.mensagem} (${zap.codigo} ${codigo})`;
}

/** O ÚNICO link de WhatsApp que a apresentação monta: sempre para o número dela. */
export function linkDaApresentacao({ numero, codigo }: CanalZap, pronta: string, idioma: string): string {
  return linkWhatsApp(mensagemComCodigo(pronta, codigo, idioma), numero);
}

/** Mensagem recebida e nada saiu neste tempo: é hora do plano B. */
export const SEM_RESPOSTA_MS = 6_000;
/**
 * Do toque no botão até a mensagem chegar aqui cabem abrir o aplicativo e
 * apertar enviar. O instante do envio não chega ao Radar, daí a folga.
 */
export const NAO_CHEGOU_MS = 20_000;

export type SituacaoZap = "esperando" | "abriu" | "naoChegou" | "semResposta" | "limite" | "assumirNota";

/** O que o painel diz do aplicativo de verdade; `undefined` = está andando. */
export function situacaoDoZap({ zap, modulos }: EstadoApresentacao, agora: number): SituacaoZap | undefined {
  const { conversa } = modulos;
  if (!zap || !conversa) return undefined;
  const doZap = conversa.mensagens.filter((m) => m.via);
  const ultima = doZap.at(-1);
  if (conversa.zapAberto && conversa.zapAberto > (ultima?.em ?? 0)) {
    return agora - conversa.zapAberto >= NAO_CHEGOU_MS ? "naoChegou" : "abriu";
  }
  if (!ultima) return "esperando";
  if ((zap.respostas ?? 0) >= MAX_RESPOSTAS_ZAP && ultima.de === "cliente") return "limite";
  if (conversa.modo === "pessoa") return "assumirNota";
  return ultima.de === "cliente" && agora - ultima.em >= SEM_RESPOSTA_MS ? "semResposta" : undefined;
}

/** Por sessão. Uma resposta por mensagem, nunca mais que isto. */
export const MAX_RESPOSTAS_ZAP = 40;
