"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import { proximoPasso, vagaLiberada } from "@/lib/simulacao/modulos/tempo";
import { preencher } from "@/lib/simulacao/texto";

import { useCanal, type PropsPainelModulo } from "../comum";

/** "Avançar no tempo": o que o sistema faz sozinho, um passo por toque. */
export function PainelTempo({ canal, ambientacao: { textos, idioma }, agora }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const [andando, setAndando] = useState(false);
  const agenda = estado.config.agendamento!;
  const { avancoMs, ultimo } = estado.modulos.tempo!;
  const f = falasDe(estado.config.tempo!.idioma).tempo;
  const lista = estado.modulos.agendamento?.lista ?? [];

  const minuto = minutoLocal(agora, agenda.offsetMin);
  const quando = (m: number) => formatarQuando(m, diaDe(minuto), idioma, textos);
  const passo = proximoPasso(estado, agora);
  const vaga = vagaLiberada(estado, agora);
  // Quem aceitou a última vaga oferecida.
  const encaixado = lista.findLast((a) => a.nome);
  const mandar = async (tipo: string, dados: Record<string, unknown> = {}) => {
    setAndando(true);
    await canal.enviar("tempo", tipo, dados);
    setAndando(false);
  };

  return (
    <section aria-label={f.titulo} className="apx-pilha">
      <h2 className="apx-h2">{f.titulo}</h2>
      {vaga && (
        <div className="apx-cartao apx-novo apx-pilha">
          <p className="apx-quando">{preencher(f.vagaLivre, { quando: quando(vaga.inicio) })}</p>
          <p className="apx-det">{preencher(f.naEspera, { nome: f.nomeEspera })}</p>
          <button
            type="button"
            className="apx-botao"
            disabled={andando}
            onClick={() => mandar("oferecerVaga", { id: vaga.id })}
          >
            {f.oferecer}
          </button>
        </div>
      )}
      {!vaga && encaixado && (
        <p className="apx-status apx-muda" data-s="confirmado" role="status">
          <i />
          {preencher(f.aceitou, { nome: encaixado.nome! })}
        </p>
      )}
      {avancoMs > 0 && (
        <p key={avancoMs} className="apx-muda" aria-live="polite">
          {preencher(f.agora, { quando: quando(minuto) })}
        </p>
      )}
      <p className="apx-nota">{passo ? f.texto : ultimo?.passo === "depois" ? f.fim : f.semHorario}</p>
      {passo && (
        <button type="button" className="apx-botao apx-avanca" disabled={andando} onClick={() => mandar("avancar")}>
          <span>{f.avancar}</span>
          <small>{passo.passo === "depois" ? f.depois : passo.perto ? f.poucoAntes : f.umDiaAntes}</small>
        </button>
      )}
    </section>
  );
}
