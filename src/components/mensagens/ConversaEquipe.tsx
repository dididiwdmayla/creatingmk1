"use client";

import { useEffect, useRef, useState } from "react";

import { Conversa } from "@/components/mensagens/Conversa";
import { ApiError, api, type ConversaEquipeResponse } from "@/lib/api-client";
import type { MensagemEquipe } from "@/lib/mensagens/types";

/** A conversa da equipe. O admin põe e tira participante aqui mesmo. */
export function ConversaEquipe({
  meuId,
  admin,
  pollMs,
  onVoltar,
}: {
  meuId: string;
  admin: boolean;
  pollMs: number;
  onVoltar: () => void;
}) {
  const [conversa, setConversa] = useState<Omit<ConversaEquipeResponse, "mensagens"> | null>(null);
  const [mensagens, setMensagens] = useState<MensagemEquipe[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [vendoParticipantes, setVendoParticipantes] = useState(false);
  const [mudando, setMudando] = useState<string | null>(null);
  // Volta a carregar do zero (o admin entrou de novo: a conversa apareceu).
  const [rodada, setRodada] = useState(0);
  const ultimaRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    let ignore = false;
    function carregar() {
      api
        .conversaEquipe(ultimaRef.current)
        .then(({ mensagens: novas, ...resto }) => {
          if (ignore) return;
          setConversa(resto);
          setErro(null);
          if (!novas) return;
          ultimaRef.current = novas.at(-1)?.id;
          setMensagens(novas);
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
  }, [pollMs, rodada]);

  async function mudarParticipante(userId: string, participa: boolean) {
    setMudando(userId);
    setErro(null);
    try {
      const { participantes } = await api.definirParticipanteEquipe(userId, participa);
      setConversa((atual) => atual && { ...atual, participantes });
      if (userId === meuId) {
        ultimaRef.current = undefined;
        setRodada((n) => n + 1);
      }
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Falha ao mudar os participantes.");
    } finally {
      setMudando(null);
    }
  }

  const dentro = conversa?.participantes.filter((p) => p.participa) ?? [];
  const nome = (id: string) => (id === meuId ? "Você" : (conversa?.nomes[id] ?? "usuário removido"));

  return (
    <Conversa
      titulo="Equipe"
      onVoltar={onVoltar}
      erro={erro}
      acao={
        conversa && (
          <button
            type="button"
            onClick={() => setVendoParticipantes((v) => !v)}
            aria-expanded={vendoParticipantes}
            className="text-xs font-medium text-accent hover:underline"
          >
            Participantes ({dentro.length})
          </button>
        )
      }
      aviso={
        conversa &&
        vendoParticipantes && (
          <ul className="shrink-0 border-b border-line bg-surface-2 px-4 py-2">
            {conversa.participantes.map((pessoa) => (
              <li key={pessoa.id} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                <span className={pessoa.participa ? "text-foreground" : "text-ink-muted"}>
                  {pessoa.nome}
                  {pessoa.id === meuId && " (você)"}
                  {!pessoa.participa && ", fora da conversa"}
                </span>
                {admin && (pessoa.id !== meuId || !pessoa.participa) && (
                  <button
                    type="button"
                    disabled={mudando !== null}
                    onClick={() => mudarParticipante(pessoa.id, !pessoa.participa)}
                    aria-label={`${pessoa.participa ? "Tirar" : "Pôr"} ${pessoa.nome}`}
                    className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
                  >
                    {pessoa.participa ? "Tirar" : "Pôr"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )
      }
      mensagens={
        conversa && mensagens
          ? mensagens.map((m) => ({ ...m, minha: m.deUserId === meuId, autor: nome(m.deUserId) }))
          : null
      }
      vazia={
        conversa?.participa === false
          ? "Você está fora desta conversa. Abra Participantes para entrar."
          : "Nenhuma mensagem ainda. Escreva a primeira."
      }
      onEnviar={
        conversa?.participa
          ? async (texto) => {
              const { mensagem } = await api.enviarParaEquipe(texto);
              setMensagens((atuais) => [...(atuais ?? []), mensagem]);
            }
          : undefined
      }
    />
  );
}
