import type { ConfigPorModulo, EstadoPorModulo, ModuloId } from "../tipos";
import { agendamento } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";

/** Registro dos módulos de simulação — as REGRAS; a tela mora em components/simulacao. */
export const MODULOS: {
  [Id in ModuloId]: ModuloSimulacao<ConfigPorModulo[Id], EstadoPorModulo[Id]>;
} = {
  agendamento,
};
