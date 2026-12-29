import { modulosDaSessao } from "@/lib/simulacao/config";
import { modulosDaDemo } from "@/lib/simulacao/nichos";
import type { SimulacaoDemo } from "@/lib/simulacao/tipos";

import { agendaPeloSite, falaEmWhatsapp, ferramentaDoSite, type ModoAgenda } from "./agendaPor";
import { SELETOR_ZAP, type AgendaNaSkin } from "./marcaAgenda";
import type { DemoData, SkinDefinition } from "./types";
import { agendaDaVariante } from "./variantes";

/** O que a página aplica em cada modo. Puro: a rota, a prévia do editor e o harness usam igual. */

const digitos = (numero: string | undefined) => (numero ?? "").replace(/\D/g, "");

/** Por onde o pedido chega ao comércio na página pública. */
export function contatoDaPagina({ whatsapp, telefone }: Pick<DemoData, "whatsapp" | "telefone">): "whatsapp" | "telefone" | undefined {
  if (digitos(whatsapp)) return "whatsapp";
  return digitos(telefone) ? "telefone" : undefined;
}

/** Esta demo tem alguma ferramenta do site para abrir? */
export const temFerramentaDoSite = (
  skin: SkinDefinition,
  simulacao: Pick<SimulacaoDemo, "modulos"> | undefined,
  data: DemoData,
  local: { idioma: string; moeda: string },
): boolean => ferramentaDoSite(modulosDaSessao({ nicho: skin.nicho, semPreco: skin.semPreco, simulacao, data, ...local })) !== undefined;

/** O que falta ao comércio para a escolha aparecer inteira na página pública: vai embaixo dela, no editor. */
export function faltaParaAgendar(
  skin: Pick<SkinDefinition, "agendaAVista">,
  modo: ModoAgenda | undefined,
  data: Pick<DemoData, "whatsapp" | "telefone">,
  temHorario: boolean,
): string | undefined {
  if (!agendaPeloSite(modo)) return undefined;
  if (!contatoDaPagina(data))
    return "Falta o WhatsApp ou o telefone, na aba Conteúdo. Sem contato, os botões da página pública ficam como estavam; na apresentação, tudo funciona.";
  if (skin.agendaAVista && !temHorario)
    return "Falta o horário de funcionamento, na aba Simulação. Sem ele, a página não mostra os próximos horários, e o cliente escolhe só o dia e o período.";
  return undefined;
}

/** A prop `agenda` da skin: sai em toda demo com modo do site, e sempre na apresentação. */
export function agendaParaSkin(
  skin: SkinDefinition,
  themeId: string | undefined,
  modo: ModoAgenda | undefined,
  simulacao?: Pick<SimulacaoDemo, "modulos">,
): AgendaNaSkin | undefined {
  if (!modo) return undefined;
  const { botoesZap = [], abre } = agendaDaVariante(skin, themeId) ?? {};
  // Quem trocou a primeira ferramenta na aba Simulação decidiu por todos os botões.
  const primeira = (s?: typeof simulacao) => ferramentaDoSite(modulosDaDemo(skin.nicho, s));
  return { modo, zap: botoesZap, ...(abre && primeira(simulacao) === primeira() && { abre }) };
}

/** O modo como a página PÚBLICA o aplica: só muda alguma coisa quando é do site. */
export const modoNaPublica = (modo: ModoAgenda | undefined): ModoAgenda | undefined =>
  agendaPeloSite(modo) ? modo : undefined;

/** "Pelo site": tudo o que é do WhatsApp some, na folha do servidor e sem JavaScript. */
export const CSS_SEM_ZAP = `:is(${SELETOR_ZAP}){display:none!important}`;

/**
 * O aviso do editor: texto que a pessoa escreveu (ou que veio de tradução) e
 * ainda manda o cliente para o WhatsApp numa demo que atende pelo site. O
 * botão que É do WhatsApp pode dizer isso à vontade.
 */
export function avisoDeWhatsapp(
  skin: SkinDefinition,
  themeId: string | undefined,
  modo: ModoAgenda | undefined,
  slot: string,
  valor: string | undefined,
): string | undefined {
  if (!agendaPeloSite(modo) || !falaEmWhatsapp(valor)) return undefined;
  if (agendaDaVariante(skin, themeId)?.botoesZap?.includes(slot.replace(/^secoes\./, ""))) return undefined;
  return "Este texto ainda fala em WhatsApp, e aqui o cliente agenda pelo site.";
}
