"use client";

import { useEffect, useState } from "react";

import { ConversaEquipe } from "@/components/mensagens/ConversaEquipe";
import { ConversaPrivada } from "@/components/mensagens/ConversaPrivada";
import { SkeletonRows } from "@/components/Skeleton";
import { ApiError, api, type MensagensResumoResponse } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";

/**
 * O chat do time: a conversa da EQUIPE, fixa no topo, e as de dois, que só os
 * dois leem. Atualização por POLLING leve (sem websocket): a conversa aberta
 * a cada 5s, a lista a cada 10s.
 */

const POLL_CONVERSA_MS = 5_000;
const POLL_LISTA_MS = 10_000;

type Aberta = { tipo: "equipe" } | { tipo: "privada"; com: string };

export default function MensagensPage() {
  const [eu, setEu] = useState<{ id: string; admin: boolean } | null>(null);
  const [resumo, setResumo] = useState<MensagensResumoResponse | null>(null);
  const [aberta, setAberta] = useState<Aberta | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    api
      .me()
      .then(({ usuario }) => {
        if (!ignore) setEu({ id: usuario.id, admin: usuario.papel === "admin" });
      })
      .catch(() => {
        if (!ignore) setErro("Falha ao identificar a sessão.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Lista de conversas: carga + polling enquanto nenhuma conversa aberta.
  useEffect(() => {
    if (aberta) return;
    let ignore = false;
    function carregar() {
      api
        .mensagensResumo()
        .then((data) => {
          if (ignore) return;
          setResumo(data);
          setErro(null);
        })
        .catch((error) => {
          if (!ignore) setErro(error instanceof ApiError ? error.message : "Falha ao carregar as conversas.");
        });
    }
    carregar();
    const timer = setInterval(carregar, POLL_LISTA_MS);
    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [aberta]);

  const voltar = () => setAberta(null);

  if (eu && aberta?.tipo === "equipe") {
    return (
      <ConversaEquipe meuId={eu.id} admin={eu.admin} pollMs={POLL_CONVERSA_MS} onVoltar={voltar} />
    );
  }
  if (eu && aberta?.tipo === "privada") {
    const com = resumo?.usuarios.find((u) => u.id === aberta.com);
    return (
      <ConversaPrivada
        meuId={eu.id}
        com={com ?? { id: aberta.com, nome: "usuário removido", ativo: true }}
        pollMs={POLL_CONVERSA_MS}
        onVoltar={voltar}
      />
    );
  }

  const nomeDe = (id: string) =>
    id === eu?.id ? "Você" : (resumo?.usuarios.find((u) => u.id === id)?.nome ?? "usuário removido");
  const pronto = resumo !== null && eu !== null;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-lg font-bold text-foreground">Mensagens</h1>
        <p className="text-xs text-ink-muted">
          &quot;Equipe&quot; é de todo o time. As outras conversas são só dos dois: ninguém mais lê,
          nem o admin.
        </p>
      </div>

      {erro && (
        <p className="rounded border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
          {erro}
        </p>
      )}

      {!pronto && !erro && (
        <SkeletonRows count={3} className="h-[60px] rounded-lg border border-line" />
      )}

      {pronto && (
        <ul className="flex flex-col gap-2">
          {/* O admin que está fora ainda vê a linha: é por ela que ele volta. */}
          {(resumo.equipe.participa || eu.admin) && (
            <LinhaConversa
              nome="Equipe"
              inicial="E"
              destaque
              previa={
                !resumo.equipe.participa
                  ? "Você está fora desta conversa"
                  : resumo.equipe.ultimaMensagem
                    ? `${nomeDe(resumo.equipe.ultimaMensagem.deUserId)}: ${resumo.equipe.ultimaMensagem.texto}`
                    : "A conversa de todo o time"
              }
              em={resumo.equipe.ultimaMensagem?.criadaEm}
              naoLidas={resumo.equipe.naoLidas}
              onAbrir={() => setAberta({ tipo: "equipe" })}
            />
          )}
          {resumo.conversas.map((conversa) => {
            const usuario = resumo.usuarios.find((u) => u.id === conversa.comUserId);
            const ultima = conversa.ultimaMensagem;
            const nome = usuario?.nome ?? "usuário removido";
            return (
              <LinhaConversa
                key={conversa.comUserId}
                nome={nome}
                inicial={nome.slice(0, 1)}
                selo={usuario && !usuario.ativo ? "desativado" : undefined}
                previa={
                  ultima
                    ? `${ultima.deUserId === eu.id ? "Você: " : ""}${ultima.texto}`
                    : "Sem mensagens ainda"
                }
                em={ultima?.criadaEm}
                naoLidas={conversa.naoLidas}
                onAbrir={() => setAberta({ tipo: "privada", com: conversa.comUserId })}
              />
            );
          })}
        </ul>
      )}
    </div>
  );
}

function LinhaConversa({
  nome,
  inicial,
  selo,
  previa,
  em,
  naoLidas,
  destaque = false,
  onAbrir,
}: {
  nome: string;
  inicial: string;
  selo?: string;
  previa: string;
  em?: string;
  naoLidas: number;
  destaque?: boolean;
  onAbrir: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onAbrir}
        className={`card-lift flex w-full items-center gap-3 rounded-lg border bg-surface p-3 text-left ${
          destaque ? "border-accent/50" : "border-line"
        }`}
      >
        <span
          aria-hidden
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold uppercase ${
            destaque ? "bg-accent text-accent-ink" : "bg-surface-2 text-accent"
          }`}
        >
          {inicial}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-foreground">{nome}</span>
            {selo && (
              <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink-muted">
                {selo}
              </span>
            )}
          </span>
          <span className="block truncate text-xs text-ink-muted">{previa}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {em && <span className="text-[10px] text-ink-muted">{formatDateTime(em)}</span>}
          {naoLidas > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-accent-ink">
              {naoLidas}
              <span className="sr-only"> não lida{naoLidas > 1 ? "s" : ""}</span>
            </span>
          )}
        </span>
      </button>
    </li>
  );
}
