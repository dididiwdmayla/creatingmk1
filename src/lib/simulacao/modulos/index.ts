import type { ConfigPorModulo, EstadoPorModulo, ModuloId } from "../tipos";
import { agendamento } from "./agendamento";
import { conversa } from "./conversa";
import type { ModuloSimulacao } from "./contrato";
import { orcamento } from "./orcamento";
import { pagamento } from "./pagamento";
import { pedido } from "./pedido";
import { proposta } from "./proposta";
import { site } from "./site";
import { tempo } from "./tempo";
import { triagem } from "./triagem";

/** Registro dos módulos de simulação — as REGRAS; a tela mora em components/simulacao. */
export const MODULOS: {
  [Id in ModuloId]: ModuloSimulacao<ConfigPorModulo[Id], EstadoPorModulo[Id]>;
} = {
  conversa,
  agendamento,
  pedido,
  proposta,
  triagem,
  orcamento,
  pagamento,
  tempo,
  site,
};
