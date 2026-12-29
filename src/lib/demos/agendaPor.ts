import type { ModuloId } from "@/lib/simulacao/tipos";

/**
 * COMO O CLIENTE AGENDA: pelo site, pelo WhatsApp ou pelos dois. Um campo por
 * demo (`LeadDemo.agendaPor`), o mesmo na aba Estrutura, na aba Simulação, na
 * janela Apresentar e no painel do dono.
 *
 * Contrato e decisões em docs/plano-agendamento-site.md. Módulo puro: a skin
 * usa no desenho, o editor na escolha, o servidor ao salvar.
 */
export const MODOS_AGENDA = ["site", "whatsapp", "ambos"] as const;
export type ModoAgenda = (typeof MODOS_AGENDA)[number];

/** Vale para demo nova (o Config troca) e para a apresentação de quem não escolheu. */
export const MODO_AGENDA_PADRAO: ModoAgenda = "ambos";

export const modoAgendaValido = (valor: unknown): valor is ModoAgenda =>
  (MODOS_AGENDA as readonly unknown[]).includes(valor);

/** Neste modo, "Marcar horário" abre a ferramenta do site? */
export const agendaPeloSite = (modo: ModoAgenda | undefined): modo is "site" | "ambos" =>
  modo === "site" || modo === "ambos";

/** Não é ferramenta do site: é canal, cobrança, lembrete ou a área do dono. */
const SEM_FOLHA: readonly ModuloId[] = ["conversa", "pagamento", "tempo", "site"];

/**
 * O que "Pelo site" abre: a primeira ferramenta ligada, na ordem da aba
 * Simulação. O canal (conversa) nunca decide isto.
 */
export function ferramentaDoSite(modulos: readonly ModuloId[]): ModuloId | undefined {
  return modulos.find((m) => !SEM_FOLHA.includes(m));
}

/** As ferramentas que dá para escolher como primeira. */
export const ferramentasDoSite = (modulos: readonly ModuloId[]): ModuloId[] =>
  modulos.filter((m) => !SEM_FOLHA.includes(m));

const TITULOS = {
  agenda: "Como o cliente agenda",
  pede: "Como o cliente pede",
  fala: "Como o cliente fala com vocês",
} as const;

/** O nome do bloco, no ramo: quem vende lanche não "agenda", e advogado "fala". */
export function tituloDaEscolha(modulos: readonly ModuloId[]): string {
  const primeira = ferramentaDoSite(modulos);
  if (primeira === "pedido") return TITULOS.pede;
  if (primeira === "triagem") return TITULOS.fala;
  return TITULOS.agenda;
}

const FERRAMENTA: Partial<Record<ModuloId, string>> = {
  agendamento: "a agenda",
  pedido: "o pedido",
  triagem: "a triagem",
  orcamento: "o orçamento",
  proposta: "a proposta",
};

export interface OpcaoDeModo {
  modo: ModoAgenda;
  nome: string;
  nota: string;
}

/** As três opções, cada uma em uma frase, com a ferramenta que o ramo tem. */
export function opcoesDeModo(modulos: readonly ModuloId[]): OpcaoDeModo[] {
  const ferramenta = FERRAMENTA[ferramentaDoSite(modulos) ?? "agendamento"];
  return [
    { modo: "site", nome: "Pelo site", nota: `Os botões abrem ${ferramenta} do site, e o WhatsApp some.` },
    { modo: "whatsapp", nome: "Pelo WhatsApp", nota: "Todo botão abre o WhatsApp." },
    { modo: "ambos", nome: "Os dois", nota: `Os botões abrem ${ferramenta} do site, e o do WhatsApp abre o WhatsApp.` },
  ];
}

/**
 * O campo que um save grava. Quem salva sem falar do assunto mantém o que
 * estava: a automação e o lote salvam duas vezes, a segunda sem o campo. É do
 * comércio, não da skin: trocar de template não o apaga.
 */
export function agendaPorNoSave(
  nova: { agendaPor?: ModoAgenda },
  anterior?: { agendaPor?: ModoAgenda },
): { agendaPor?: ModoAgenda } {
  const agendaPor = nova.agendaPor ?? anterior?.agendaPor;
  return agendaPor ? { agendaPor } : {};
}

/**
 * O modo de uma demo ao salvar: o do corpo; o padrão da casa só quando ela
 * NASCE. Demo que já existe sem o campo segue sem ele, e a página pública dela
 * não muda.
 */
export const agendaAoSalvar = (
  entrada: { agendaPor?: ModoAgenda },
  jaExistia: boolean,
  padrao: ModoAgenda,
): ModoAgenda | undefined => entrada.agendaPor ?? (jaExistia ? undefined : padrao);

/** Texto que ainda manda o cliente para o WhatsApp? Só para AVISAR no editor. */
export const falaEmWhatsapp = (texto: string | undefined): boolean =>
  /whats\s?-?app|\bzap\b/i.test(texto ?? "");
