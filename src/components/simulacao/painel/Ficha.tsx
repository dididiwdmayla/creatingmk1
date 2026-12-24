"use client";

import { useState } from "react";

import { diaDe, minutoLocal, semAntecedencia } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import { clienteDoHorario, ocupaHorario, type Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { contaDoHorario } from "@/lib/simulacao/modulos/pagamento";
import { preencher } from "@/lib/simulacao/texto";

import { textoDaRecusa, TopoDaFolha, useCanal, type PropsPainelModulo } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { precoDoHorario } from "../agendamento/preco";
import { SeletorHorario } from "../agendamento/SeletorHorario";
import { detalheDoHorario, Rosto, SelosDoHorario } from "./pecas";

/** Tudo sobre um horário, e tudo o que dá para fazer com ele. */
export function FichaDoHorario({
  id,
  canal,
  ambientacao,
  agora,
  aoConversar,
  aoFechar,
}: PropsPainelModulo & { id: string; aoConversar?: () => void; aoFechar(): void }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const f = falasDe(idioma).ges;
  const agenda = estado.config.agendamento!;
  const a = estado.modulos.agendamento!.lista.find((x) => x.id === id);
  if (!a) return null;

  const hoje = diaDe(minutoLocal(agora, agenda.offsetMin));
  const nome = clienteDoHorario(agenda, a);
  const conta = contaDoHorario(estado, a);
  const moeda = estado.config.pagamento;
  const pelaConversa = estado.modulos.conversa?.agendamentos.includes(a.id);
  const preco = precoDoHorario(estado, a);
  const linhas: [string, string][] = [
    ...(a.exemplo ? [] : [[f.origem, a.doDono ? f.porVoce : pelaConversa ? f.pelaConversa : f.peloSite] as [string, string]]),
    ...(preco ? [[f.valor, preco] as [string, string]] : []),
    ...(conta && moeda && conta.pagoCent > 0
      ? [
          [f.jaGastou, emDinheiro(conta.pagoCent, moeda)] as [string, string],
          ...(conta.faltaCent > 0 ? [[f.falta, emDinheiro(conta.faltaCent, moeda)] as [string, string]] : []),
        ]
      : []),
  ];

  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={f.atendimento} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <div className="apx-pessoa">
          <Rosto nome={nome} grande />
          <div>
            <p className="apx-nome">{nome}</p>
            <p className="apx-det">{detalheDoHorario(estado, a)}</p>
          </div>
        </div>
        <div>
          <p className="apx-quando">{formatarQuando(a.inicio, hoje, idioma, textos)}</p>
          {a.antes !== undefined && (
            <p className="apx-det">
              {preencher(textos.painel.antes, { quando: formatarQuando(a.antes, hoje, idioma, textos) })}
            </p>
          )}
          <SelosDoHorario estado={estado} agendamento={a} ambientacao={ambientacao} />
        </div>
        {linhas.length > 0 && (
          <dl className="apx-contas">
            {linhas.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {!a.exemplo && ocupaHorario(a) && (
        <div className="apx-pe apx-pilha">
          <AcoesDoHorario agendamento={a} canal={canal} ambientacao={ambientacao} agora={agora} />
          {aoConversar && !a.doDono && (
            <button type="button" className="apx-botao" data-leve="" onClick={aoConversar}>
              {f.mandarMensagem}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Um toque resolve; remarcar abre os horários livres ali mesmo. */
export function AcoesDoHorario({
  agendamento: a,
  canal,
  ambientacao: { textos, idioma },
  agora,
  semCaixa,
}: PropsPainelModulo & {
  agendamento: Agendamento;
  /** No cartão de "Precisa de você", só a decisão. */
  semCaixa?: boolean;
}) {
  const { estado } = useCanal(canal);
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const f = falasDe(idioma).ges;
  const [remarcando, setRemarcando] = useState(false);
  const [dia, setDia] = useState<number | null>(null);
  const [recusa, setRecusa] = useState<string | null>(null);
  const moeda = estado.config.pagamento;
  const falta = !semCaixa && moeda ? (contaDoHorario(estado, a)?.faltaCent ?? 0) : 0;

  async function mandar(modulo: "agendamento" | "pagamento", tipo: string, dados: Record<string, unknown>) {
    setRecusa(null);
    setRemarcando(false);
    const r = await canal.enviar(modulo, tipo, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, idioma));
  }

  if (remarcando) {
    return (
      <div className="apx-acoes" role="group" aria-label={textos.painel.novoHorario}>
        <SeletorHorario
          config={semAntecedencia(config)}
          lista={lista}
          agora={agora}
          dia={dia}
          hora={null}
          filtro={{ ignorar: a.id }}
          sem={a.inicio}
          aoEscolherDia={setDia}
          aoEscolherHora={(inicio) => mandar("agendamento", "remarcar", { id: a.id, inicio })}
          textos={textos}
          idioma={idioma}
        />
        <button type="button" className="apx-botao" data-leve="" onClick={() => setRemarcando(false)}>
          {textos.painel.cancelar}
        </button>
      </div>
    );
  }
  return (
    <div className="apx-pilha">
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      {a.status === "aguardando" && (
        <button type="button" className="apx-botao" onClick={() => mandar("agendamento", "confirmar", { id: a.id })}>
          {textos.painel.confirmar}
        </button>
      )}
      {falta > 0 && a.status !== "aguardando" && (
        <button type="button" className="apx-botao" onClick={() => mandar("pagamento", "receber", { agendamento: a.id })}>
          {preencher(f.receber, { valor: emDinheiro(falta, moeda!) })}
        </button>
      )}
      <div className="apx-botoes">
        <button type="button" className="apx-botao" data-leve="" onClick={() => setRemarcando(true)}>
          {textos.painel.remarcar}
        </button>
        <button type="button" className="apx-botao" data-leve="" onClick={() => mandar("agendamento", "recusar", { id: a.id })}>
          {a.status === "aguardando" ? textos.painel.recusar : textos.painel.cancelar}
        </button>
      </div>
    </div>
  );
}
