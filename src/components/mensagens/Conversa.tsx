"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/Button";
import { TextoComLinks } from "@/components/mensagens/TextoComLinks";
import { ApiError } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { MENSAGEM_TEXTO_MAX } from "@/lib/mensagens/types";

export interface MensagemNaTela {
  id: string;
  texto: string;
  criadaEm: string;
  minha: boolean;
  /** Quem escreveu, na conversa de vários. Ausente = conversa de dois. */
  autor?: string;
  lida?: boolean;
}

/**
 * Uma conversa aberta, a de dois ou a da equipe: título, mensagens e o campo
 * de envio. Quem carrega e envia é o caller.
 *
 * Estilo WhatsApp, mas SEM sair do fluxo normal (sem position:fixed): o
 * cabeçalho e a barra inferior do app (Nav.tsx) continuam visíveis e intocados;
 * este bloco só ocupa, dentro do <main> do AppLayout, a altura exata que sobra
 * entre os dois — 100dvh (viewport DINÂMICA, não 100vh) menos as alturas fixas
 * de Nav.tsx e MetaFaixa.tsx (--app-*-h, ver globals.css) e a faixa de
 * segurança do notch. As margens negativas cancelam o padding do <main> (px-4
 * pt-4 pb-20) pra este bloco ficar coladinho no cabeçalho em cima e na nav
 * embaixo.
 *
 * Como a altura do bloco é exata, o formulário de envio não precisa de
 * position:fixed: último item de uma coluna flex com altura fechada, ele
 * encosta no topo da nav. O teclado do celular empurra ele pra cima porque
 * interactiveWidget:"resizes-content" (ver app/layout.tsx) encolhe o 100dvh.
 */
export function Conversa({
  titulo,
  selo,
  acao,
  aviso,
  erro,
  mensagens,
  vazia,
  onVoltar,
  onEnviar,
}: {
  titulo: string;
  selo?: string;
  /** Controle no canto do título (os participantes da equipe). */
  acao?: React.ReactNode;
  /** Bloco entre o título e as mensagens. */
  aviso?: React.ReactNode;
  erro: string | null;
  mensagens: MensagemNaTela[] | null;
  vazia: string;
  onVoltar: () => void;
  /** Ausente = quem está vendo não pode escrever. */
  onEnviar?: (texto: string) => Promise<void>;
}) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const fimRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef(0);

  // Rola pro fim quando chega mensagem nova (inclusive a recém-enviada).
  useEffect(() => {
    const total = mensagens?.length ?? 0;
    if (total > totalRef.current) fimRef.current?.scrollIntoView({ block: "end" });
    totalRef.current = total;
  }, [mensagens]);

  async function handleEnviar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onEnviar || !texto.trim() || enviando) return;
    setEnviando(true);
    setErroEnvio(null);
    try {
      await onEnviar(texto);
      setTexto("");
    } catch (error) {
      setErroEnvio(error instanceof ApiError ? error.message : "Falha ao enviar a mensagem.");
    } finally {
      setEnviando(false);
    }
  }

  const problema = erroEnvio ?? erro;
  return (
    <div
      className="-mx-4 -mt-4 -mb-20 flex flex-col overflow-hidden"
      style={{
        height: "calc(100dvh - var(--app-meta-h) - var(--app-header-h) - var(--app-nav-h) - env(safe-area-inset-bottom))",
      }}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-4 py-3">
        <button
          type="button"
          onClick={onVoltar}
          className="shrink-0 text-xs text-ink-muted hover:text-foreground"
        >
          ← Conversas
        </button>
        <h1 className="min-w-0 truncate font-display text-base font-bold text-foreground">{titulo}</h1>
        {selo && (
          <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-ink-muted">
            {selo}
          </span>
        )}
        {acao && <span className="ml-auto shrink-0">{acao}</span>}
      </div>

      {aviso}

      {problema && (
        <p
          role="alert"
          className="mx-4 mt-2 shrink-0 rounded border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical"
        >
          {problema}
        </p>
      )}

      {/* `mt-auto` na lista, e não `justify-end` na caixa: histórico curto fica
          ancorado embaixo do mesmo jeito, e o longo continua alcançável pela
          rolagem (com `justify-end` o que passa do topo fica fora dela). */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-3">
        <ol aria-label="Mensagens" className="mt-auto flex flex-col gap-2">
          {mensagens?.map((mensagem) => (
            <li
              key={mensagem.id}
              className={`flex flex-col ${mensagem.minha ? "items-end" : "items-start"}`}
            >
              {mensagem.autor && (
                <span className="mb-0.5 text-xs font-semibold text-ink-secondary">
                  {mensagem.autor}
                </span>
              )}
              <div
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ${
                  mensagem.minha
                    ? "bg-accent text-accent-ink"
                    : "border border-line bg-surface text-foreground"
                }`}
              >
                {/* As mensagens só existem depois do fetch, no navegador. */}
                <TextoComLinks texto={mensagem.texto} origem={window.location.origin} />
              </div>
              <span className="mt-0.5 text-[10px] text-ink-muted">
                {formatDateTime(mensagem.criadaEm)}
                {mensagem.lida ? " · lida" : ""}
              </span>
            </li>
          ))}
        </ol>
        {mensagens === null && !problema && <p className="text-sm text-ink-muted">Carregando…</p>}
        {mensagens?.length === 0 && <p className="text-sm text-ink-muted">{vazia}</p>}
        <div ref={fimRef} />
      </div>

      {onEnviar && (
        <form onSubmit={handleEnviar} className="shrink-0 border-t border-line bg-surface px-4 py-2">
          <div className="flex items-center gap-2">
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={MENSAGEM_TEXTO_MAX}
              aria-label={`Mensagem para ${titulo}`}
              placeholder="Escreva uma mensagem…"
              className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
            <Button type="submit" loading={enviando} disabled={!texto.trim()}>
              Enviar
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
