import { agendaPeloSite, type ModoAgenda } from "@/lib/demos/agendaPor";
import type { SkinDefinition } from "@/lib/demos/types";

/**
 * `SkinDefinition.regrasTexto` virando linhas de prompt. Skin sem o campo
 * devolve lista VAZIA — o prompt dela não ganha nem uma quebra de linha
 * (provado byte a byte em __tests__/prompts-inalterados.test.ts).
 */
type ComRegras = Pick<SkinDefinition, "regrasTexto">;

function linhas(regras: readonly string[]): string[] {
  return regras.map((regra) => `- ${regra}`);
}

/** Bloco da SUGESTÃO: vence tom do nicho, exemplos e dados do negócio. */
export function linhasRegrasSugestao(skin: ComRegras): string[] {
  if (!skin.regrasTexto?.length) return [];
  return [
    "",
    "RESTRIÇÕES OBRIGATÓRIAS DE TEXTO (vencem qualquer outra instrução acima, inclusive o tom, os exemplos e os dados do negócio; vale para TODOS os campos de texto):",
    ...linhas(skin.regrasTexto),
  ];
}

/**
 * Quem agenda pelo site não pode ler "mande mensagem" no texto que a IA
 * escreve. Só entra nesses modos: o prompt das outras demos não muda.
 */
export function linhasAgendaNoSite(modo: ModoAgenda | undefined): string[] {
  if (!agendaPeloSite(modo)) return [];
  return [
    "",
    "COMO O CLIENTE AGENDA: pelo próprio site. Ele toca no botão, escolhe na tela e termina ali. Em nenhum texto mande o cliente escrever, mandar mensagem, ligar ou chamar no WhatsApp para marcar, pedir ou visitar, em nenhum idioma. Botão de WhatsApp dos exemplos continua sendo de WhatsApp.",
  ];
}

/**
 * Bloco da TRADUÇÃO: o tradutor continua proibido de reescrever, então a
 * regra atua na ESCOLHA da formulação, nunca no conteúdo.
 */
export function linhasRegrasTraducao(skin: ComRegras | undefined): string[] {
  if (!skin?.regrasTexto?.length) return [];
  return [
    "",
    "RESTRIÇÕES OBRIGATÓRIAS DE TEXTO (a tradução não pode introduzir nada que as viole; entre duas traduções fiéis, use sempre a mais neutra):",
    ...linhas(skin.regrasTexto),
  ];
}
