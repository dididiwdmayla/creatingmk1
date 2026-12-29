import type { ModuloId } from "@/lib/simulacao/tipos";

import type { ModoAgenda } from "./agendaPor";

/**
 * CADA BOTÃO FAZ O QUE DIZ: a marca que separa o botão de AGENDAR do botão de
 * WHATSAPP, posta pela skin onde ela desenha o botão. Nunca pelo texto, que a
 * pessoa edita e a IA traduz.
 *
 * Módulo sem dependência: vai no JavaScript das skins.
 */
export type ClasseDoBotao = "agendar" | "zap";

/** O que a skin recebe quando a página tem modo a aplicar (`SkinProps.agenda`). */
export interface AgendaNaSkin {
  modo: ModoAgenda;
  /** Slots de botão que são do WhatsApp nesta personalidade (`AgendaDaVariante.botoesZap`). */
  zap: readonly string[];
  /** Slots que abrem uma ferramenta certa, e não a primeira (`AgendaDaVariante.abre`). */
  abre?: Readonly<Record<string, ModuloId>>;
  /** Só nas skins com `agendaAVista`, e só se o ramo tem agenda. */
  vista?: AgendaAVista;
}

/** Os próximos horários, prontos do servidor (ver lib/simulacao/aVista.ts). */
export interface AgendaAVista {
  /** Vazio: não se sabe quando o comércio abre, e a página só oferece o botão. */
  dias: readonly DiaAVista[];
  titulo: string;
  outroDia: string;
  escolher: string;
}

export interface DiaAVista {
  /** "Hoje", "Amanhã" ou "Quinta". */
  nome: string;
  /** "8 de jan." */
  data: string;
  horas: readonly { minuto: number; texto: string; rotulo: string; frase: string }[];
}

export const ATRIBUTO_AGENDA = "data-ag";
/** A ferramenta que ESTE botão abre, quando ela não é a primeira do ramo. */
export const ATRIBUTO_ABRE = "data-ag-abre";
/** Horário da agenda à vista: o minuto local em que ele começa. */
export const ATRIBUTO_MINUTO = "data-ag-min";
/**
 * Tudo o que é do WhatsApp na página: some em "Pelo site". A `lancheria-2`
 * vem pronta do pacote, e a linha do rodapé dela se acha pelo endereço.
 */
export const SELETOR_ZAP =
  '[data-ag="zap"],[data-lancheria-app] #rodape a[href^="https://wa.me/"]';

export type MarcaDoBotao = { "data-ag"?: ClasseDoBotao; "data-ag-abre"?: ModuloId };

const CONTATO = /^(https?:\/\/(wa\.me|(api|web)\.whatsapp\.com)([/?#]|$)|whatsapp:|tel:)/i;

/**
 * Os atributos do botão. Sem `agenda` (demo que ninguém escolheu, ou captura)
 * não sai nada, e a página é a mesma de sempre, byte a byte. Botão que não
 * leva a contato nenhum (âncora, mapa) também não ganha marca.
 *
 * `slot` é de onde vem o texto (`secao.cta`); `"zap"` é a peça que é sempre do
 * WhatsApp, como a linha dele no contato.
 */
export function marcaDoBotao(
  agenda: AgendaNaSkin | undefined,
  href: string | undefined,
  slot?: string,
): MarcaDoBotao {
  if (!agenda || !href || !CONTATO.test(href)) return {};
  const nome = slot?.replace(/^secoes\./, "");
  if (nome === "zap" || (nome && agenda.zap.includes(nome))) return { "data-ag": "zap" };
  const abre = nome ? agenda.abre?.[nome] : undefined;
  return { "data-ag": "agendar", ...(abre && { "data-ag-abre": abre }) };
}

/** Só as marcas, para um componente de cliente: os horários já foram no HTML. */
export const soMarcas = (agenda: AgendaNaSkin | undefined): AgendaNaSkin | undefined =>
  agenda?.vista ? { ...agenda, vista: undefined } : agenda;
