import { normalizar } from "./atendente/texto";
import { clienteDoHorario, ocupaHorario, type Agendamento } from "./modulos/agendamento";
import { contaDoHorario } from "./modulos/pagamento";
import type { Pedido } from "./modulos/pedido";
import type { EstadoApresentacao } from "./tipos";

/**
 * OS CLIENTES DO NEGÓCIO, tirados do que já aconteceu na sessão. Não há
 * cadastro à parte para sair do passo: quem marcou, pediu ou pagou é cliente.
 */

export interface ClienteDoNegocio {
  /** O nome sem acento nem caixa: "marina duarte" escrita de dois jeitos é uma só. */
  chave: string;
  nome: string;
  /** Só tem horário de exemplo. */
  exemplo: boolean;
  /** Do mais novo para o mais antigo. */
  horarios: Agendamento[];
  /** Do mais novo para o mais antigo. */
  pedidos: Pedido[];
  pagoCent: number;
  /** Último sinal de vida (epoch ms). */
  em: number;
}

interface Registro {
  cliente?: string;
  em: number;
}

function registrosDoCliente({ modulos }: Pick<EstadoApresentacao, "modulos">): Registro[] {
  return [
    ...(modulos.agendamento?.lista.filter((a) => !a.exemplo && !a.doDono) ?? []),
    ...(modulos.pedido?.pedidos ?? []),
    ...(modulos.orcamento?.orcamentos ?? []),
    ...(modulos.triagem?.fichas ?? []),
    ...(modulos.proposta?.negociacoes.map(({ cliente, lances }) => ({ cliente, em: lances[0].em })) ?? []),
  ];
}

/** O último nome que a pessoa com o celular do cliente disse. */
export function nomeDoCliente(estado: Pick<EstadoApresentacao, "modulos">): string | undefined {
  return registrosDoCliente(estado)
    .filter((r) => r.cliente)
    .sort((a, b) => a.em - b.em)
    .at(-1)?.cliente;
}

/** O mesmo, com o "Cliente teste" para quem ainda não disse. */
export function comoChamar(estado: Pick<EstadoApresentacao, "config" | "modulos">): string {
  return nomeDoCliente(estado) ?? estado.config.agendamento?.cliente ?? "";
}

export function clientesDoNegocio(estado: EstadoApresentacao): ClienteDoNegocio[] {
  const agenda = estado.config.agendamento;
  if (!agenda) return [];
  const todos = new Map<string, ClienteDoNegocio>();
  const de = (nome: string, em: number): ClienteDoNegocio => {
    const chave = normalizar(nome);
    const atual = todos.get(chave) ?? { chave, nome, exemplo: true, horarios: [], pedidos: [], pagoCent: 0, em };
    todos.set(chave, atual);
    atual.em = Math.max(atual.em, em);
    return atual;
  };
  const semNome = comoChamar(estado);

  for (const a of estado.modulos.agendamento?.lista ?? []) {
    // Exemplo de sessão antiga, sem nome: não é ninguém.
    if (a.exemplo && !a.nome && !a.cliente) continue;
    const c = de(a.exemplo || a.doDono ? clienteDoHorario(agenda, a) : (a.cliente ?? semNome), a.em);
    c.horarios.push(a);
    if (!a.exemplo) {
      c.exemplo = false;
      c.pagoCent += contaDoHorario(estado, a)?.pagoCent ?? 0;
    }
  }
  for (const p of estado.modulos.pedido?.pedidos ?? []) {
    const c = de(p.cliente ?? semNome, p.em);
    c.exemplo = false;
    c.pedidos.unshift(p);
    const paga = estado.modulos.pagamento?.cobrancas.some((x) => x.agendamento === p.id && x.status === "aprovado");
    if (paga) c.pagoCent += p.totalCent;
  }
  for (const r of registrosDoCliente(estado)) de(r.cliente ?? semNome, r.em).exemplo = false;

  for (const c of todos.values()) c.horarios.sort((a, b) => b.inicio - a.inicio);
  // Quem é de verdade primeiro, e quem mexeu por último no alto.
  return [...todos.values()].sort(
    (a, b) => Number(a.exemplo) - Number(b.exemplo) || b.em - a.em || a.nome.localeCompare(b.nome),
  );
}

/** O próximo horário desta pessoa, se há um pela frente. */
export function proximoDoCliente({ horarios }: ClienteDoNegocio, corte: number): Agendamento | undefined {
  return horarios.filter((a) => ocupaHorario(a) && a.inicio > corte).at(-1);
}
