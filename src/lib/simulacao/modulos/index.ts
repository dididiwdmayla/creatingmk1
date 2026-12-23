import type { ConfigPorModulo, EstadoPorModulo, ModuloId } from "../tipos";
import { agendamento } from "./agendamento";
import { conversa } from "./conversa";
import type { ModuloSimulacao } from "./contrato";
import { pagamento } from "./pagamento";
import { pedido } from "./pedido";
import { tempo } from "./tempo";

/** Registro dos módulos de simulação — as REGRAS; a tela mora em components/simulacao. */
export const MODULOS: {
  [Id in ModuloId]: ModuloSimulacao<ConfigPorModulo[Id], EstadoPorModulo[Id]>;
} = {
  conversa,
  agendamento,
  pedido,
  pagamento,
  tempo,
};
