import { agendaDeExemplo, situacaoDoHorario, vagaEm, type FaixaSemana } from "../agenda";
import type { EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ModuloSimulacao } from "./contrato";

/**
 * MÓDULO DE AGENDAMENTO — as regras. A agenda é uma lista só; "livre" é
 * sempre calculado dela (ver ../agenda.ts), nunca guardado à parte.
 */

/** Como o nicho chama o que está sendo marcado — muda os textos, não a regra. */
export const VOCABULARIOS = ["horario", "visita", "retirada", "consulta"] as const;
export type Vocabulario = (typeof VOCABULARIOS)[number];

export interface ItemAgenda {
  nome: string;
  /** Já formatado no idioma e na moeda da demo. */
  preco?: string;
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
  /** Nome fixo de quem agenda. Nunca é perguntado. */
  cliente: string;
}

export type StatusAgendamento = "aguardando" | "confirmado" | "remarcado" | "recusado";

export interface Agendamento {
  /** Id do evento que o criou — o cliente reconhece o próprio pedido por ele. */
  id: string;
  /** Índice em `ConfigAgendamento.itens`. */
  item: number;
  /** Índice em `ConfigAgendamento.profissionais`. */
  profissional?: number;
  /** Minuto local (ver ../agenda.ts). */
  inicio: number;
  status: StatusAgendamento;
  /** Quando entrou (epoch ms). */
  em: number;
  /** Horário anterior, depois de remarcado. */
  antes?: number;
  /** Já nasceu na agenda, para ela não parecer vazia. */
  exemplo?: true;
}

export interface EstadoAgendamento {
  lista: Agendamento[];
}

type Resultado = { ok: true; estado: EstadoAgendamento } | { ok: false; motivo: MotivoRecusa };

const recusa = (motivo: MotivoRecusa): Resultado => ({ ok: false, motivo });

function soTemChaves(dados: Record<string, unknown>, chaves: readonly string[]): boolean {
  return Object.keys(dados).every((chave) => chaves.includes(chave));
}

function indiceDe(valor: unknown, tamanho: number): valor is number {
  return Number.isInteger(valor) && (valor as number) >= 0 && (valor as number) < tamanho;
}

function agendar(
  config: ConfigAgendamento,
  { lista }: EstadoAgendamento,
  { id, em, dados }: EventoSimulacao,
): Resultado {
  if (!soTemChaves(dados, ["item", "profissional", "inicio"])) return recusa("invalido");
  const { item, profissional, inicio } = dados;
  if (!indiceDe(item, config.itens.length) || !Number.isInteger(inicio)) return recusa("invalido");
  if (profissional !== undefined && !indiceDe(profissional, config.profissionais.length)) {
    return recusa("invalido");
  }

  const horario = inicio as number;
  const situacao = situacaoDoHorario(config, horario, em);
  if (situacao !== "ok") return recusa(situacao);
  const vaga = vagaEm(config, lista, horario, { pedido: profissional });
  if (vaga === undefined) return recusa("ocupado");

  return {
    ok: true,
    estado: {
      lista: [
        ...lista,
        {
          id,
          item,
          ...(config.profissionais.length > 0 && { profissional: vaga }),
          inicio: horario,
          status: "aguardando",
          em,
        },
      ],
    },
  };
}

function responder(
  config: ConfigAgendamento,
  { lista }: EstadoAgendamento,
  { tipo, em, dados }: EventoSimulacao,
): Resultado {
  if (!soTemChaves(dados, tipo === "remarcar" ? ["id", "inicio"] : ["id"])) {
    return recusa("invalido");
  }
  const alvo = lista.find((a) => a.id === dados.id);
  // Recusado já devolveu o horário: voltar atrás poderia tomar o de outro.
  if (!alvo || alvo.exemplo || alvo.status === "recusado") return recusa("invalido");

  const trocar = (novo: Agendamento): Resultado => ({
    ok: true,
    estado: { lista: lista.map((a) => (a.id === alvo.id ? novo : a)) },
  });

  if (tipo === "confirmar") return trocar({ ...alvo, status: "confirmado" });
  if (tipo === "recusar") return trocar({ ...alvo, status: "recusado" });

  const { inicio } = dados;
  if (!Number.isInteger(inicio)) return recusa("invalido");
  const horario = inicio as number;
  if (horario === alvo.inicio) return recusa("invalido");
  const situacao = situacaoDoHorario(config, horario, em);
  if (situacao !== "ok") return recusa(situacao);
  const vaga = vagaEm(config, lista, horario, {
    preferido: alvo.profissional,
    ignorar: alvo.id,
  });
  if (vaga === undefined) return recusa("ocupado");
  return trocar({
    ...alvo,
    ...(alvo.profissional !== undefined && { profissional: vaga }),
    inicio: horario,
    antes: alvo.inicio,
    status: "remarcado",
  });
}

export const agendamento: ModuloSimulacao<ConfigAgendamento, EstadoAgendamento> = {
  eventos: {
    agendar: ["cliente"],
    confirmar: ["painel"],
    remarcar: ["painel"],
    recusar: ["painel"],
  },
  iniciar: (config, agora, semente) => ({ lista: agendaDeExemplo(config, agora, semente) }),
  aplicar: (config, estado, evento) =>
    evento.tipo === "agendar"
      ? agendar(config, estado, evento)
      : responder(config, estado, evento),
};
