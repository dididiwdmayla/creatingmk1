import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa, PapelApresentacao } from "../tipos";

/**
 * O que um módulo de simulação precisa saber fazer. Tudo puro: roda dentro
 * da transação do servidor e dentro do navegador, com o mesmo resultado.
 */
export interface ModuloSimulacao<Config, Estado> {
  /** Eventos aceitos e quem pode mandar cada um. Fora daqui, recusado. */
  eventos: Record<string, readonly PapelApresentacao[]>;
  /** Estado de partida. `semente` dá exemplos variados e repetíveis. */
  iniciar(config: Config, agora: number, semente: string): Estado;
  /**
   * Valida `evento.dados` por inteiro e aplica. Nunca muta o que recebeu.
   * `evento.em` já é a hora da SESSÃO. `sessao` é o todo, só para leitura;
   * `outros` leva o que mudou em outro módulo no mesmo gesto (agendar pela
   * conversa). O que é consequência, e não gesto, mora em ./ligacoes.ts.
   */
  aplicar(
    config: Config,
    estado: Estado,
    evento: EventoSimulacao,
    sessao: EstadoApresentacao,
  ):
    | { ok: true; estado: Estado; outros?: EstadoApresentacao["modulos"] }
    | { ok: false; motivo: MotivoRecusa };
}
