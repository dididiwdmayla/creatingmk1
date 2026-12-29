"use client";

import type { ReactNode } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";
import { clienteDoHorario, nomeDoHorario, type Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { iniciais } from "@/lib/simulacao/nome";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import type { Ambientacao } from "../comum";
import { precoDoHorario } from "../agendamento/preco";
import { seloDoPagamento, textoDoStatus, TOM_DO_STATUS, type TomDoSelo } from "../agendamento/situacao";

export function Selo({ tom = "neutro", children }: { tom?: TomDoSelo; children: ReactNode }) {
  return (
    <span className="apx-selo" data-tom={tom}>
      {children}
    </span>
  );
}

export function Rosto({ nome, grande }: { nome: string; grande?: boolean }) {
  return (
    <span className="apx-rosto" data-g={grande ? "" : undefined} aria-hidden="true">
      {iniciais(nome)}
    </span>
  );
}

/** Serviço e profissional: "Corte + barba · Léo". */
export function detalheDoHorario({ config }: EstadoApresentacao, a: Agendamento): string {
  const agenda = config.agendamento!;
  const quem = a.profissional === undefined ? undefined : agenda.profissionais[a.profissional];
  return [nomeDoHorario(agenda, a), quem].filter(Boolean).join(" · ");
}

/** Por onde o horário entrou. O de exemplo não veio de lugar nenhum. */
export function origemDoHorario({ modulos }: EstadoApresentacao, a: Agendamento): "dono" | "conversa" | "site" | undefined {
  if (a.exemplo) return undefined;
  if (a.doDono) return "dono";
  return modulos.conversa?.agendamentos.includes(a.id) ? "conversa" : "site";
}

export function SelosDoHorario({
  estado,
  agendamento: a,
  ambientacao,
}: {
  estado: EstadoApresentacao;
  agendamento: Agendamento;
  ambientacao: Ambientacao;
}) {
  const pagamento = seloDoPagamento(estado, a, ambientacao.idioma);
  const f = falasDe(ambientacao.idioma).ges;
  const origem = origemDoHorario(estado, a);
  return (
    <span className="apx-selos">
      <Selo tom={TOM_DO_STATUS[a.status]}>{textoDoStatus(estado, a, ambientacao)}</Selo>
      {pagamento && <Selo tom={pagamento.tom}>{pagamento.texto}</Selo>}
      {origem && <Selo>{{ dono: f.veioDoDono, conversa: f.veioDaConversa, site: f.veioDoSite }[origem]}</Selo>}
      {a.exemplo && <Selo>{ambientacao.textos.painel.exemplo}</Selo>}
    </span>
  );
}

/** Uma linha da agenda: a hora, a pessoa pelo nome completo, e como está. */
export function LinhaDoHorario({
  estado,
  agendamento: a,
  ambientacao,
  quando,
  aoAbrir,
}: {
  estado: EstadoApresentacao;
  agendamento: Agendamento;
  ambientacao: Ambientacao;
  /** Fora da agenda do dia, a data vai junto. */
  quando?: string;
  aoAbrir(id: string): void;
}) {
  return (
    <button type="button" className="apx-compromisso" data-exemplo={a.exemplo ? "" : undefined} onClick={() => aoAbrir(a.id)}>
      <time>{quando ?? formatarHora(a.inicio, ambientacao.idioma)}</time>
      <span>
        <b>{clienteDoHorario(estado.config.agendamento!, a)}</b>
        <span className="apx-det">
          {[detalheDoHorario(estado, a), precoDoHorario(estado, a)].filter(Boolean).join(" · ")}
        </span>
        <SelosDoHorario estado={estado} agendamento={a} ambientacao={ambientacao} />
      </span>
    </button>
  );
}
