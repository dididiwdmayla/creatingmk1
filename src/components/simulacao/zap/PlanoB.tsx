"use client";

import { useEffect, useState } from "react";

import { respostasProntas } from "@/lib/simulacao/atendente/prontas";
import { emTextoPuro } from "@/lib/simulacao/atendente/responder";
import { falasDe } from "@/lib/simulacao/falas";
import { situacaoDoZap } from "@/lib/simulacao/zap";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import { useAgoraDaSessao, useCanal } from "../comum";
import { tocarMensagem, vibrar } from "../som";

/**
 * O WhatsApp de verdade visto do painel: em que pé está, e o plano B. As
 * respostas prontas ficam sempre a um toque, e se abrem sozinhas (com som)
 * quando nada saiu a tempo.
 */
export function PlanoB({ canal }: { canal: CanalSimulacao }) {
  const { estado } = useCanal(canal);
  const agora = useAgoraDaSessao(canal, 1_000);
  const [aberto, setAberto] = useState(false);
  const [copiado, setCopiado] = useState<number>();
  const config = estado.config.conversa!;
  const { zap, app } = falasDe(config.idioma);
  const { conversa, agendamento } = estado.modulos;
  const situacao = situacaoDoZap(estado, agora);
  const alerta = situacao === "naoChegou" || situacao === "semResposta" || situacao === "limite";

  useEffect(() => {
    if (!alerta) return;
    tocarMensagem();
    vibrar();
  }, [alerta]);

  // O lembrete nasce sozinho na sessão, mas o sistema nunca começa conversa
  // no aplicativo: quem manda é a pessoa, copiando daqui.
  const ultima = conversa?.mensagens.at(-1);
  const pendente = ultima?.de === "auto" && !ultima.via && ultima.texto ? ultima : undefined;
  const lista = [
    ...(pendente
      ? [{ titulo: app.automatico, texto: emTextoPuro({ texto: pendente.texto!, opcoes: pendente.opcoes }, config.idioma) }]
      : []),
    ...respostasProntas({
      config,
      agenda: estado.config.agendamento,
      lista: agendamento?.lista ?? [],
      agora,
    }),
  ];
  const mostrar = aberto || alerta;
  return (
    <div className="msg-planob" data-alerta={alerta ? "" : undefined}>
      {situacao && <p role="status">{zap[situacao]}</p>}
      {!alerta && (
        <button type="button" className="msg-solto" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
          {zap.prontas}
        </button>
      )}
      {mostrar && (
        <ul>
          {lista.map((p, i) => (
            <li key={p.titulo}>
              <span>
                <b>{p.titulo}</b>
                {p.texto}
              </span>
              <button
                type="button"
                className="msg-chapa"
                aria-label={`${zap.copiar}: ${p.titulo}`}
                onClick={() =>
                  navigator.clipboard?.writeText(p.texto).then(
                    () => setCopiado(i),
                    // Sem permissão para copiar: o texto está na tela, dá para selecionar.
                    () => {},
                  )
                }
              >
                {copiado === i ? zap.copiado : zap.copiar}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
