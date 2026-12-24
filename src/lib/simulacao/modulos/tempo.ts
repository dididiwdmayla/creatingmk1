import { minutoLocal, vagaEm } from "../agenda";
import { falasDe } from "../falas";
import type { EstadoApresentacao, EventoSimulacao } from "../tipos";
import { ocupaHorario, type Agendamento } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";

/**
 * AVANÇAR NO TEMPO — o que o sistema faz sozinho, em dois passos: um dia
 * antes do horário e depois do atendimento. Aqui só anda o relógio da sessão;
 * a mensagem que o cliente recebe sai de ./ligacoes.ts.
 */

export interface ConfigTempo {
  /** Para o nome de quem está na lista de espera de exemplo. */
  idioma: string;
}

export interface EstadoTempo {
  /** Quanto a hora da sessão está à frente da de verdade. Nunca diminui. */
  avancoMs: number;
  /** O horário que o último avanço mirou, e o que ele fez. */
  ultimo?: { passo: Passo; agendamento: string };
}

export type Passo = "antes" | "depois";

export interface ProximoPasso {
  passo: Passo;
  agendamento: Agendamento;
  /** Para onde vai o relógio (minuto local). */
  ate: number;
  /** Faltava menos de um dia: o lembrete sai pouco antes. */
  perto?: true;
}

const DIA_MIN = 24 * 60;
const POUCO_ANTES_MIN = 60;
/** Quanto depois de acabar o atendimento sai o agradecimento. */
const DEPOIS_MIN = 60;

/** Os horários do próprio cliente da sessão, do mais novo ao mais velho. */
export function horariosDoCliente(sessao: Pick<EstadoApresentacao, "modulos">): Agendamento[] {
  return (sessao.modulos.agendamento?.lista ?? [])
    .filter((a) => !a.exemplo && !a.doDono)
    .reverse();
}

/** O que o botão vai fazer agora, ou `undefined` quando não há horário marcado. */
export function proximoPasso(
  sessao: Pick<EstadoApresentacao, "modulos" | "config">,
  agora: number,
): ProximoPasso | undefined {
  const agenda = sessao.config.agendamento;
  const estado = sessao.modulos.tempo;
  if (!agenda || !estado) return undefined;
  const minuto = minutoLocal(agora, agenda.offsetMin);
  const vivos = horariosDoCliente(sessao).filter(ocupaHorario);
  const { ultimo } = estado;

  const alvo = ultimo && vivos.find((a) => a.id === ultimo.agendamento);
  // Remarcou para outra semana depois do lembrete: vale lembrar de novo.
  if (alvo && ultimo.passo === "antes" && alvo.inicio - minuto <= DIA_MIN) {
    return {
      passo: "depois",
      agendamento: alvo,
      ate: Math.max(minuto, alvo.inicio + agenda.duracaoMin + DEPOIS_MIN),
    };
  }
  const proximo = vivos.find((a) => a.inicio > minuto);
  if (!proximo) return undefined;
  const umDiaAntes = proximo.inicio - DIA_MIN;
  return umDiaAntes >= minuto
    ? { passo: "antes", agendamento: proximo, ate: umDiaAntes }
    : {
        passo: "antes",
        agendamento: proximo,
        ate: Math.max(minuto, proximo.inicio - POUCO_ANTES_MIN),
        perto: true,
      };
}

/** O horário que o cliente devolveu e ainda ninguém pegou. */
export function vagaLiberada(
  sessao: Pick<EstadoApresentacao, "modulos" | "config">,
  agora: number,
): Agendamento | undefined {
  const agenda = sessao.config.agendamento;
  if (!agenda || !sessao.modulos.tempo) return undefined;
  const lista = sessao.modulos.agendamento?.lista ?? [];
  const minuto = minutoLocal(agora, agenda.offsetMin);
  return horariosDoCliente(sessao).find(
    (a) => a.status === "cancelado" && a.inicio > minuto && vagaEm(agenda, lista, a.inicio) !== undefined,
  );
}

type Resultado = ReturnType<ModuloSimulacao<ConfigTempo, EstadoTempo>["aplicar"]>;

function avancar(estado: EstadoTempo, evento: EventoSimulacao, sessao: EstadoApresentacao): Resultado {
  const passo = proximoPasso(sessao, evento.em);
  const offset = sessao.config.agendamento?.offsetMin ?? 0;
  if (!passo || Object.keys(evento.dados).length > 0) return { ok: false, motivo: "invalido" };
  const falta = Math.max(0, (passo.ate - offset) * 60_000 - evento.em);
  return {
    ok: true,
    estado: {
      avancoMs: estado.avancoMs + falta,
      ultimo: { passo: passo.passo, agendamento: passo.agendamento.id },
    },
  };
}

function oferecerVaga(
  config: ConfigTempo,
  estado: EstadoTempo,
  evento: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  const vaga = vagaLiberada(sessao, evento.em);
  const agenda = sessao.config.agendamento;
  const lista = sessao.modulos.agendamento?.lista;
  if (!vaga || !agenda || !lista || evento.dados.id !== vaga.id || Object.keys(evento.dados).length > 1) {
    return { ok: false, motivo: "invalido" };
  }
  const cadeira = vagaEm(agenda, lista, vaga.inicio, { preferido: vaga.profissional });
  const novo: Agendamento = {
    id: `${evento.id}v`,
    item: vaga.item,
    ...(agenda.profissionais.length > 0 && { profissional: cadeira }),
    inicio: vaga.inicio,
    status: "confirmado",
    em: evento.em,
    nome: falasDe(config.idioma).tempo.nomeEspera,
    exemplo: true,
  };
  return { ok: true, estado, outros: { agendamento: { lista: [...lista, novo] } } };
}

export const tempo: ModuloSimulacao<ConfigTempo, EstadoTempo> = {
  eventos: { avancar: ["painel"], oferecerVaga: ["painel"] },
  iniciar: () => ({ avancoMs: 0 }),
  aplicar: (config, estado, evento, sessao) =>
    evento.tipo === "avancar"
      ? avancar(estado, evento, sessao)
      : oferecerVaga(config, estado, evento, sessao),
};
