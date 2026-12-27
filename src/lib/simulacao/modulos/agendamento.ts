import { agendaDeExemplo, semAntecedencia, situacaoDoHorario, vagaEm, type FaixaSemana } from "../agenda";
import type { ModoConfirmacao } from "../ajustes";
import { nomeDigitado } from "../nome";
import type { Marca } from "../ramos";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ModuloSimulacao } from "./contrato";
import { indiceDe, recusa, soTemChaves } from "./dados";
import type { HorarioDeHoje } from "./site";

/**
 * MÓDULO DE AGENDAMENTO — as regras. A agenda é uma lista só; "livre" é
 * sempre calculado dela (ver ../agenda.ts), nunca guardado à parte.
 */

/** Como o nicho chama o que está sendo marcado — muda os textos, não a regra. */
export const VOCABULARIOS = ["horario", "visita", "testdrive", "retirada", "consulta"] as const;
export type Vocabulario = (typeof VOCABULARIOS)[number];

export interface ItemAgenda {
  nome: string;
  /** Já formatado no idioma e na moeda da demo. */
  preco?: string;
  /** O mesmo preço em centavos; sem ele, não há o que cobrar. */
  valorCent?: number;
  /** Não se escolhe: o dono marcou na área do site. Sem `marca`, foi vendido. */
  vendido?: true;
  marca?: Exclude<Marca, "vendido">;
  /** Em oferta: o preço de antes, já formatado. */
  precoAntes?: string;
  /** Criado pelo dono nesta sessão. */
  novo?: true;
  /** Nem se lista: removido, ou criado só para a página. O índice continua valendo. */
  fora?: true;
}

export interface ConfigAgendamento {
  vocabulario: Vocabulario;
  /** Nunca vazia: sem serviço nenhum, entra um item genérico. */
  itens: ItemAgenda[];
  /** Vazia = o negócio não separa por pessoa (uma cadeira). */
  profissionais: string[];
  duracaoMin: number;
  faixas: FaixaSemana[];
  /** Fuso do negócio, em minutos à frente do UTC. */
  offsetMin: number;
  /** Como chamar quem não disse o nome. */
  cliente: string;
  /** Quem confirma. Ausente (sessão antiga): o dono. */
  confirmacao?: ModoConfirmacao;
  /** Perguntar o nome completo de quem marca. */
  pedirNome?: true;
  antecedenciaMin?: number;
  /** Respiro depois de cada atendimento. */
  folgaMin?: number;
  /** Nomes completos para os horários de exemplo. */
  exemplos?: string[];
  /** Começa sem exemplo nenhum. */
  vazia?: true;
  /** "Aberto agora" ou "fechado agora", dito pelo dono em "Meu site". */
  aberto?: boolean;
  /** Quem não atende neste dia. */
  folgaDoDia?: { dia: number; quem: number[] };
  /** Agenda fechada até este minuto. */
  desde?: number;
  /** Neste dia o horário é outro. */
  excecao?: HorarioDeHoje;
}

export type StatusAgendamento =
  | "aguardando"
  | "confirmado"
  | "remarcado"
  /** O negócio não pode. */
  | "recusado"
  /** O cliente desistiu. */
  | "cancelado";

/** Recusado e cancelado devolvem o horário: nenhum dos dois ocupa a agenda. */
export function ocupaHorario({ status }: Pick<Agendamento, "status">): boolean {
  return status !== "recusado" && status !== "cancelado";
}

export interface Agendamento {
  /** Id do evento que o criou — o cliente reconhece o próprio pedido por ele. */
  id: string;
  /** Índice em `ConfigAgendamento.itens`. */
  item: number;
  /** Os outros serviços do mesmo horário, quando nasceu de um orçamento. */
  tambem?: number[];
  /** O valor combinado no orçamento, no lugar do preço de tabela. */
  valorCent?: number;
  /** Índice em `ConfigAgendamento.profissionais`. */
  profissional?: number;
  /** Minuto local (ver ../agenda.ts). */
  inicio: number;
  status: StatusAgendamento;
  /** Quando entrou (epoch ms). */
  em: number;
  /** Horário anterior, depois de remarcado. */
  antes?: number;
  /** O cliente disse que vem, em resposta ao lembrete. */
  presenca?: true;
  /** De quem é, quando não é do cliente da sessão (lista de espera de exemplo). */
  nome?: string;
  /** O nome completo que a pessoa digitou, ou o do exemplo. */
  cliente?: string;
  /** O dono marcou pelo painel: ligou, passou no balcão. */
  doDono?: true;
  /** Já nasceu na agenda, para ela não parecer vazia. */
  exemplo?: true;
}

/** De quem é este horário, para ler na tela. */
export function clienteDoHorario(
  { cliente }: Pick<ConfigAgendamento, "cliente">,
  a: Pick<Agendamento, "nome" | "cliente">,
): string {
  return a.nome ?? a.cliente ?? cliente;
}

/** "Polimento + Higienização": tudo o que este horário inclui. */
export function nomeDoHorario({ itens }: Pick<ConfigAgendamento, "itens">, a: Pick<Agendamento, "item" | "tambem">): string {
  return [a.item, ...(a.tambem ?? [])].map((i) => itens[i]?.nome).filter(Boolean).join(" + ");
}

/** Quanto este horário vale: o combinado, ou o da tabela. */
export function valorDoHorario(
  { itens }: Pick<ConfigAgendamento, "itens">,
  a: Pick<Agendamento, "item" | "valorCent">,
): number | undefined {
  return a.valorCent ?? itens[a.item]?.valorCent;
}

export interface EstadoAgendamento {
  lista: Agendamento[];
}

type Resultado = { ok: true; estado: EstadoAgendamento } | { ok: false; motivo: MotivoRecusa };

function agendar(
  config: ConfigAgendamento,
  { lista }: EstadoAgendamento,
  { id, em, dados, tipo }: EventoSimulacao,
  { config: sessao }: EstadoApresentacao,
): Resultado {
  if (!soTemChaves(dados, ["item", "profissional", "inicio", "nome"])) return recusa("invalido");
  const { item, profissional, inicio } = dados;
  const doDono = tipo === "marcar";
  const cliente = nomeDigitado(dados.nome);
  // Quem marca pelo balcão tem de dizer para quem é.
  if (cliente === null || (doDono && !cliente)) return recusa("invalido");
  if (!indiceDe(item, config.itens.length) || !Number.isInteger(inicio)) return recusa("invalido");
  if (profissional !== undefined && !indiceDe(profissional, config.profissionais.length)) {
    return recusa("invalido");
  }

  // Vendido enquanto a pessoa escolhia o horário da visita.
  if (config.itens[item].vendido) return recusa("mudou");

  const horario = inicio as number;
  const situacao = situacaoDoHorario(doDono ? semAntecedencia(config) : config, horario, em);
  if (situacao !== "ok") return recusa(situacao);
  const vaga = vagaEm(config, lista, horario, { pedido: profissional });
  if (vaga === undefined) return recusa("ocupado");

  const cobra = !!sessao.pagamento && !sessao.pagamento.desligado && !!config.itens[item].valorCent;
  // "Confirma quando pagar" sem nada a pagar deixaria o cliente esperando
  // para sempre: aí confirma na hora.
  const jaVale = doDono || config.confirmacao === "hora" || (config.confirmacao === "pago" && !cobra);

  return {
    ok: true,
    estado: {
      lista: [
        ...lista,
        {
          id,
          item,
          ...(config.profissionais.length > 0 && { profissional: vaga }),
          ...(cliente && { cliente }),
          ...(doDono && { doDono: true as const }),
          inicio: horario,
          status: jaVale ? "confirmado" : "aguardando",
          em,
        },
      ],
    },
  };
}

/** Os que levam horário novo: o do painel e o do próprio cliente. */
const COM_HORARIO = ["remarcar", "trocar"];

/** A pessoa disse o nome depois de marcar (pela conversa). */
function identificar({ lista }: EstadoAgendamento, { dados }: EventoSimulacao): Resultado {
  const cliente = nomeDigitado(dados.nome);
  const alvo = lista.find((a) => a.id === dados.id);
  if (!soTemChaves(dados, ["id", "nome"]) || !cliente || !alvo || alvo.exemplo || alvo.doDono) return recusa("invalido");
  return { ok: true, estado: { lista: lista.map((a) => (a === alvo ? { ...a, cliente } : a)) } };
}

function responder(
  config: ConfigAgendamento,
  { lista }: EstadoAgendamento,
  { tipo, em, dados, autor }: EventoSimulacao,
): Resultado {
  if (!soTemChaves(dados, COM_HORARIO.includes(tipo) ? ["id", "inicio"] : ["id"])) {
    return recusa("invalido");
  }
  const alvo = lista.find((a) => a.id === dados.id);
  // Recusado e cancelado já devolveram o horário: voltar atrás poderia tomar
  // o de outro.
  if (!alvo || alvo.exemplo || !ocupaHorario(alvo)) return recusa("invalido");

  const trocar = (novo: Agendamento): Resultado => ({
    ok: true,
    estado: { lista: lista.map((a) => (a.id === alvo.id ? novo : a)) },
  });

  if (tipo === "confirmar") return trocar({ ...alvo, status: "confirmado" });
  if (tipo === "presenca") return trocar({ ...alvo, status: "confirmado", presenca: true });
  if (tipo === "recusar") return trocar({ ...alvo, status: "recusado" });
  if (tipo === "cancelar") return trocar({ ...alvo, status: "cancelado" });

  const { inicio } = dados;
  if (!Number.isInteger(inicio)) return recusa("invalido");
  const horario = inicio as number;
  if (horario === alvo.inicio) return recusa("invalido");
  const situacao = situacaoDoHorario(autor === "painel" ? semAntecedencia(config) : config, horario, em);
  if (situacao !== "ok") return recusa(situacao);
  const vaga = vagaEm(config, lista, horario, {
    preferido: alvo.profissional,
    ignorar: alvo.id,
  });
  if (vaga === undefined) return recusa("ocupado");
  const resto = { ...alvo };
  // Horário novo: a presença confirmada era do antigo.
  delete resto.presenca;
  return trocar({
    ...resto,
    ...(alvo.profissional !== undefined && { profissional: vaga }),
    inicio: horario,
    antes: alvo.inicio,
    status: "remarcado",
  });
}

export const agendamento: ModuloSimulacao<ConfigAgendamento, EstadoAgendamento> = {
  eventos: {
    agendar: ["cliente"],
    marcar: ["painel"],
    identificar: ["cliente"],
    confirmar: ["painel"],
    remarcar: ["painel"],
    recusar: ["painel"],
    presenca: ["cliente"],
    trocar: ["cliente"],
    cancelar: ["cliente"],
  },
  iniciar: (config, agora, semente) => ({ lista: agendaDeExemplo(config, agora, semente) }),
  aplicar: (config, estado, evento, sessao) =>
    evento.tipo === "agendar" || evento.tipo === "marcar"
      ? agendar(config, estado, evento, sessao)
      : evento.tipo === "identificar"
        ? identificar(estado, evento)
        : responder(config, estado, evento),
};
