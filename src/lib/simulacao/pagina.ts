import type { MicrocopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";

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
  /** O site como o cliente vê, para o dono abrir de dentro do painel. */
  paginaVer?: string;
  /** As miniaturas de "A cara do seu site". Falta o número da versão no fim. */
  paginaCara?: string;
}

export interface DadosDaApresentacao extends DadosDaCamada {
  /** Um celular só: nada sai deste aparelho. */
  um: boolean;
  /** O dono olhando o site pelo painel: a camada mostra as mudanças e nada abre. */
  ver?: true;
  /** Os horários que a página mostra: a camada some com o tomado e o que passou. */
  aVista?: readonly number[];
  /** As mudanças de "Meu site" que esta página já traz escritas. */
  sitePintado: string;
}
