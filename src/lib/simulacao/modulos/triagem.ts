import type { EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ModuloSimulacao } from "./contrato";
import { nomeDigitado } from "../nome";
import { indiceDe, recusa, soTemChaves, umDe } from "./dados";

/**
 * A TRIAGEM de quem atende por assunto: três toques do cliente viram uma
 * ficha no painel. Não há campo de texto (ninguém escreve o próprio caso
 * numa demonstração) nem preço, prazo ou promessa.
 */

export interface ConfigTriagem {
  idioma: string;
  /** A cidade do negócio, quando a demo diz qual é. */
  cidade?: string;
}

export const LUGARES = ["aqui", "perto", "longe"] as const;
export type Lugar = (typeof LUGARES)[number];
export const URGENCIAS = ["hoje", "semana", "calma"] as const;
export type Urgencia = (typeof URGENCIAS)[number];

export interface Ficha {
  /** Id do evento que a criou. */
  id: string;
  /** Índice em `ConfigAgendamento.itens`; ausente = outro assunto. */
  assunto?: number;
  cidade: Lugar;
  urgencia: Urgencia;
  em: number;
  lida?: true;
  cliente?: string;
}

export interface EstadoTriagem {
  fichas: Ficha[];
}

type Resultado = { ok: true; estado: EstadoTriagem } | { ok: false; motivo: MotivoRecusa };

function aplicar({ fichas }: EstadoTriagem, { id, tipo, em, dados }: EventoSimulacao, assuntos: number): Resultado {
  if (tipo === "ler") {
    const alvo = fichas.find((f) => f.id === dados.id);
    if (!alvo || !soTemChaves(dados, ["id"])) return recusa("invalido");
    if (alvo.lida) return recusa("mudou");
    return { ok: true, estado: { fichas: fichas.map((f) => (f === alvo ? { ...f, lida: true } : f)) } };
  }
  const { assunto } = dados;
  const cidade = umDe(dados.cidade, LUGARES);
  const urgencia = umDe(dados.urgencia, URGENCIAS);
  const certo =
    soTemChaves(dados, ["assunto", "cidade", "urgencia", "nome"]) && (assunto === undefined || indiceDe(assunto, assuntos));
  const cliente = nomeDigitado(dados.nome);
  if (!certo || !cidade || !urgencia || cliente === null) return recusa("invalido");
  return {
    ok: true,
    estado: { fichas: [...fichas, { id, ...(assunto !== undefined && { assunto }), cidade, urgencia, em, ...(cliente && { cliente }) }] },
  };
}

export const triagem: ModuloSimulacao<ConfigTriagem, EstadoTriagem> = {
  eventos: { enviar: ["cliente"], ler: ["painel"] },
  iniciar: () => ({ fichas: [] }),
  aplicar: (_config, estado, evento, sessao) =>
    aplicar(estado, evento, sessao.config.agendamento?.itens.length ?? 0),
};
