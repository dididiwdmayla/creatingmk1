import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { formatarQuando } from "@/lib/simulacao/formato";
import { clienteDoHorario, nomeDoHorario, type Agendamento, type ConfigAgendamento } from "@/lib/simulacao/modulos/agendamento";

import type { ContextoRecado, Recado, TelaModulo } from "../comum";
import { HojeAgenda } from "../painel/Hoje";
import { FolhaAgendamento } from "./Folha";

function recado(
  titulo: string,
  agendamento: Agendamento,
  config: ConfigAgendamento,
  { textos, idioma, agora }: ContextoRecado,
): Recado {
  const { id, inicio } = agendamento;
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  return {
    id,
    titulo,
    texto: `${nomeDoHorario(config, agendamento)} · ${formatarQuando(inicio, hoje, idioma, textos)}`,
  };
}

/** Agendamento na tela: a folha, a seção do painel e os dois recados. */
export const telaAgendamento: TelaModulo<"agendamento"> = {
  Folha: FolhaAgendamento,
  // A agenda do dono é o próprio painel (../painel); aqui, só o resumo do dia.
  Painel: HojeAgenda,
  chegou(antes, { config, estado }, contexto) {
    const conhecidos = new Set(antes.estado.lista.map((a) => a.id));
    const novo = estado.lista.filter((a) => !a.exemplo && !a.doDono && !conhecidos.has(a.id)).pop();
    if (novo) return recado(clienteDoHorario(config, novo), novo, config, contexto);
    // Cancelar é só do cliente, e abre uma vaga: o dono precisa saber.
    const desistiu = estado.lista.find(
      (a) =>
        a.status === "cancelado" &&
        antes.estado.lista.some((v) => v.id === a.id && v.status !== "cancelado"),
    );
    return desistiu && recado(`${clienteDoHorario(config, desistiu)}: ${contexto.textos.cancelado}`, desistiu, config, contexto);
  },
  respondeu(antes, { config, estado }, contexto) {
    const mudou = estado.lista
      .filter((a) => {
        const velho = antes.estado.lista.find((v) => v.id === a.id);
        return velho && (velho.status !== a.status || velho.inicio !== a.inicio);
      })
      .pop();
    return mudou && recado(contexto.textos[mudou.status], mudou, config, contexto);
  },
};
