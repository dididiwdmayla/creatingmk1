"use client";

import { useEffect, useState } from "react";

import { Conversa } from "@/components/mensagens/Conversa";
import { ApiError, api } from "@/lib/api-client";
import type { Mensagem } from "@/lib/mensagens/types";

/** A conversa de dois: só os dois leem, e o GET marca as recebidas como lidas. */
export function ConversaPrivada({
  meuId,
  com,
  pollMs,
  onVoltar,
}: {
  meuId: string;
  com: { id: string; nome: string; ativo: boolean };
  pollMs: number;
  onVoltar: () => void;
}) {
  const [mensagens, setMensagens] = useState<Mensagem[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    function carregar() {
      api
        .listConversa(com.id)
        .then(({ mensagens: novas }) => {
          if (ignore) return;
          setMensagens(novas);
          setErro(null);
        })
        .catch((error) => {
          if (!ignore) setErro(error instanceof ApiError ? error.message : "Falha ao carregar a conversa.");
        });
    }
    carregar();
    const timer = setInterval(carregar, pollMs);
    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [com.id, pollMs]);

  return (
    <Conversa
      titulo={com.nome}
      selo={com.ativo ? undefined : "desativado"}
      onVoltar={onVoltar}
      erro={erro}
      mensagens={
        mensagens?.map((m) => {
          const minha = m.deUserId === meuId;
          return { ...m, minha, lida: minha && Boolean(m.lidaEm) };
        }) ?? null
      }
      vazia="Nenhuma mensagem ainda. Puxe o assunto abaixo."
      onEnviar={async (texto) => {
        const { mensagem } = await api.enviarMensagem(com.id, texto);
        setMensagens((atuais) => [...(atuais ?? []), mensagem]);
      }}
    />
  );
}
