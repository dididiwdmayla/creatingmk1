import { faixasDoFuncionamento } from "../config";
import type { ConfigAgendamento, ItemAgenda } from "../modulos/agendamento";
import type { ConfigConversa } from "../modulos/conversa";
import { iniciarEstado } from "../nucleo";
import type { ConfigSessao, EstadoApresentacao, EventoSimulacao, PapelApresentacao } from "../tipos";

/** Terça, 6 de janeiro de 2026, 10h em Brasília (13h UTC). */
export const AGORA = Date.UTC(2026, 0, 6, 13, 0);
/** Minuto local de meia-noite daquela terça. */
export const TERCA = Date.UTC(2026, 0, 6) / 60_000;
export const H = 60;
export const DIA = 1_440;

export function config(extra: Partial<ConfigAgendamento> = {}): ConfigSessao {
  return {
    modulos: ["agendamento"],
    agendamento: {
      vocabulario: "horario",
      itens: [{ nome: "Corte" }, { nome: "Barba" }, { nome: "Corte + barba" }],
      profissionais: [],
      duracaoMin: 60,
      faixas: faixasDoFuncionamento({ dias: [1, 2, 3, 4, 5, 6], abre: "09:00", fecha: "18:00" }),
      offsetMin: -180,
      cliente: "Cliente teste",
      ...extra,
    },
  };
}

/** Sessão recém-aberta com a agenda LIMPA — os exemplos têm teste próprio. */
export function sessao(extra: Partial<ConfigAgendamento> = {}): EstadoApresentacao {
  const estado = iniciarEstado(config(extra), {
    agora: AGORA,
    expiraEm: AGORA + 12 * 60 * 60_000,
    semente: "teste",
  });
  return { ...estado, modulos: { agendamento: { lista: [] } } };
}

/** Uma barbearia com preço em tudo, menos na sobrancelha. */
export const ITENS: ItemAgenda[] = [
  { nome: "Corte", preco: "R$\u00a045,00", valorCent: 4_500 },
  { nome: "Barba", preco: "R$\u00a035,00", valorCent: 3_500 },
  { nome: "Corte + barba", preco: "R$\u00a070,00", valorCent: 7_000 },
  { nome: "Corte infantil", preco: "R$\u00a040,00", valorCent: 4_000 },
  { nome: "Sobrancelha" },
];

export const CONVERSA: ConfigConversa = {
  negocio: "Barbearia do Teste",
  idioma: "pt-BR",
  moeda: "BRL",
  palavras: { hoje: "Hoje", amanha: "Amanhã" },
  endereco: "Rua das Flores, 120, Centro",
};

/** Sessão com os quatro módulos e a agenda limpa. */
export function sessaoCompleta(
  extra: Partial<ConfigAgendamento> = {},
  conversa: Partial<ConfigConversa> = {},
): EstadoApresentacao {
  const base: ConfigSessao = {
    ...config({ itens: ITENS, ...extra }),
    modulos: ["conversa", "agendamento", "pagamento", "tempo"],
    conversa: { ...CONVERSA, ...conversa },
    pagamento: {
      percentual: 30,
      metodos: ["pix", "cartao"],
      idioma: "pt-BR",
      moeda: "BRL",
      negocio: CONVERSA.negocio,
    },
    tempo: { idioma: "pt-BR" },
  };
  const estado = iniciarEstado(base, {
    agora: AGORA,
    expiraEm: AGORA + 12 * 60 * 60_000,
    semente: "teste",
  });
  return { ...estado, modulos: { ...estado.modulos, agendamento: { lista: [] } } };
}

let contador = 0;
export function evento(
  autor: PapelApresentacao,
  tipo: string,
  dados: Record<string, unknown>,
  extra: Partial<EventoSimulacao> = {},
): EventoSimulacao {
  contador += 1;
  return {
    id: `evento${String(contador).padStart(8, "0")}`,
    modulo: "agendamento",
    tipo,
    dados,
    autor,
    em: AGORA,
    ...extra,
  };
}
