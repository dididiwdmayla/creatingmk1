import type { MicrocopiaSimulacao } from "@/lib/demos/microcopy";

import type { AparenciaSimulacao } from "./aparencia";
import type { EstadoApresentacao, RotulosRecursos } from "./tipos";

/**
 * O que o servidor entrega à camada (site do cliente) e ao painel. Tudo
 * pronto e serializável: textos no idioma certo, cores conferidas e o estado
 * sem nada que o aparelho não precise.
 */
export interface DadosDaCamada {
  segredo: string;
  estado: EstadoApresentacao;
  /** O outro celular já estava por perto quando a página saiu? */
  outro: boolean;
  textos: MicrocopiaSimulacao;
  idioma: string;
  negocio: string;
  foto?: string;
  aparencia: AparenciaSimulacao;
  /** O que o resumo final diz de cada recurso (definido em /config). */
  rotulos?: RotulosRecursos;
  /** Falta o id da cobrança no fim. Ausente no modo de um celular. */
  paginaPagar?: string;
}

export interface DadosDaApresentacao extends DadosDaCamada {
  /** Um celular só: nada sai deste aparelho. */
  um: boolean;
  /** As mudanças de "Meu site" que esta página já traz escritas. */
  sitePintado: string;
}
