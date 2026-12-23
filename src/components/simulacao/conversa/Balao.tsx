"use client";

import { memo, useEffect, useRef, useState } from "react";

import type { Falas } from "@/lib/simulacao/falas";
import type { ItemAgenda } from "@/lib/simulacao/modulos/agendamento";
import type { Mensagem } from "@/lib/simulacao/modulos/conversa";
import type { ArquivosDoCanal } from "@/lib/simulacao/arquivos";

import { Pausar, Tocar } from "./icones";

export interface PropsBalao {
  mensagem: Mensagem;
  /** Como saiu no aplicativo de verdade, com as opções numeradas. */
  textoPuro?: string;
  meu: boolean;
  primeira: boolean;
  ultima: boolean;
  /** Chegou com a tela aberta: entra com movimento. */
  nova: boolean;
  hora: string;
  /** "Resposta automática", no lado do negócio. */
  autor?: string;
  /** A mensagem respondida: quem disse e o quê. Textos soltos, por causa do `memo`. */
  citadaDe?: string;
  citada?: string;
  /** "Entregue", "Lido"… só na última que saiu daqui. */
  estado?: string;
  itens: readonly ItemAgenda[];
  /** Do negócio; é o destino do "ver no mapa". */
  endereco?: string;
  arquivos: ArquivosDoCanal;
  falas: Falas["app"];
  aoResponder?(id: string): void;
  aoSegurar?(id: string, linha: HTMLElement): void;
}

const ARRASTO_MAX = 72;
const ARRASTO_VALE = 46;
const SEGURAR_MS = 420;

/** Uma mensagem. `memo`: numa conversa de cem, só a nova desenha. */
export const Balao = memo(function Balao({
  mensagem,
  textoPuro,
  meu,
  primeira,
  ultima,
  nova,
  hora,
  autor,
  citadaDe,
  citada,
  estado,
  itens,
  endereco,
  arquivos,
  falas,
  aoResponder,
  aoSegurar,
}: PropsBalao) {
  const linha = useRef<HTMLDivElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const gesto = useRef<{ x: number; y: number; dx: number; preso: boolean; relogio: number } | null>(null);

  function mover(dx: number, solto = false) {
    const el = corpo.current;
    if (!el) return;
    el.style.transition = solto ? "transform .18s ease-out" : "none";
    el.style.transform = dx ? `translateX(${dx}px)` : "";
  }
  function largar() {
    if (!gesto.current) return;
    clearTimeout(gesto.current.relogio);
    if (gesto.current.preso) mover(0, true);
    if (gesto.current.dx >= ARRASTO_VALE) aoResponder?.(mensagem.id);
    gesto.current = null;
  }

  const { anexo, servico, local, texto = "", reacoes } = { ...mensagem, texto: textoPuro ?? mensagem.texto };
  const item = servico === undefined ? undefined : itens[servico];
  const marcadas = [reacoes?.cliente, reacoes?.painel].filter(Boolean);
  const temMidia = anexo?.tipo === "foto" || local || item;

  return (
    <div
      ref={linha}
      className="msg-linha"
      data-meu={meu ? "" : undefined}
      data-primeira={primeira ? "" : undefined}
      data-ultima={ultima ? "" : undefined}
      data-nova={nova ? "" : undefined}
      onContextMenu={(e) => {
        if (!aoSegurar) return;
        e.preventDefault();
        aoSegurar(mensagem.id, e.currentTarget);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest("button,a")) return;
        gesto.current = {
          x: e.clientX,
          y: e.clientY,
          dx: 0,
          preso: false,
          relogio: window.setTimeout(() => {
            gesto.current = null;
            if (linha.current) aoSegurar?.(mensagem.id, linha.current);
          }, SEGURAR_MS),
        };
      }}
      onPointerMove={(e) => {
        const g = gesto.current;
        if (!g) return;
        const dx = e.clientX - g.x;
        const dy = Math.abs(e.clientY - g.y);
        if (Math.abs(dx) > 8 || dy > 8) clearTimeout(g.relogio);
        if (!aoResponder) return;
        if (!g.preso && dx > 10 && dx > dy * 1.6) {
          g.preso = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (g.preso) {
          g.dx = Math.max(0, Math.min(ARRASTO_MAX, dx));
          mover(g.dx);
        }
      }}
      onPointerUp={largar}
      onPointerCancel={largar}
    >
      {autor && <span className="msg-autor">{autor}</span>}
      <div className="msg-arrasta" ref={corpo}>
        <div className="msg-balao" data-midia={temMidia ? "" : undefined}>
          {citadaDe && (
            <span className="msg-cita">
              <b>{citadaDe}</b>
              {citada}
            </span>
          )}
          {anexo?.tipo === "foto" && <Imagem id={anexo.arquivo} arquivos={arquivos} falas={falas} />}
          {anexo?.tipo === "audio" && (
            <Audio id={anexo.arquivo} segundos={anexo.segundos ?? 0} arquivos={arquivos} falas={falas} />
          )}
          {item && (
            <span className="msg-cartao">
              <b>{item.nome}</b>
              {item.preco && <span>{item.preco}</span>}
            </span>
          )}
          {local && <Mapa />}
          {texto && (local ? <span className="msg-legenda">{texto}</span> : texto)}
          {local && endereco && (
            <a
              className="msg-elo"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`}
            >
              {falas.verMapa}
            </a>
          )}
          <time className="msg-hora">{hora}</time>
        </div>
      </div>
      {marcadas.length > 0 && (
        <div className="msg-reacoes">
          {marcadas.map((r, i) => (
            <span key={i}>{r}</span>
          ))}
        </div>
      )}
      {estado && <span className="msg-estado">{estado}</span>}
    </div>
  );
});

function Imagem({ id, arquivos, falas }: { id: string; arquivos: ArquivosDoCanal; falas: Falas["app"] }) {
  const url = useArquivo(id, arquivos);
  if (url === null) return <span className="msg-espera">{falas.arquivoSumiu}</span>;
  if (!url) return <span className="msg-espera" />;
  // eslint-disable-next-line @next/next/no-img-element -- endereço local (blob:), sem otimizador
  return <img className="msg-imagem" src={url} alt={falas.foto} draggable={false} />;
}

/** `undefined` = buscando; `null` = não existe mais. */
function useArquivo(id: string, arquivos: ArquivosDoCanal): string | null | undefined {
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let vivo = true;
    void arquivos.abrir(id).then((u) => vivo && setUrl(u ?? null));
    return () => {
      vivo = false;
    };
  }, [id, arquivos]);
  return url;
}

const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`;

function Audio({
  id,
  segundos,
  arquivos,
  falas,
}: {
  id: string;
  segundos: number;
  arquivos: ArquivosDoCanal;
  falas: Falas["app"];
}) {
  const url = useArquivo(id, arquivos);
  const som = useRef<HTMLAudioElement>(null);
  const [tocando, setTocando] = useState(false);
  const [em, setEm] = useState(0);
  if (url === null) return <span className="msg-legenda">{falas.arquivoSumiu}</span>;
  return (
    <span className="msg-audio">
      <button
        type="button"
        disabled={!url}
        aria-label={tocando ? falas.pausar : falas.tocar}
        onClick={() => (tocando ? som.current?.pause() : void som.current?.play().catch(() => {}))}
      >
        {tocando ? <Pausar /> : <Tocar />}
      </button>
      <span className="msg-trilha">
        <i style={{ transform: `scaleX(${segundos ? Math.min(1, em / segundos) : 0})` }} />
      </span>
      <span className="msg-tempo">{relogio(tocando || em > 0 ? em : segundos)}</span>
      {url && (
        <audio
          ref={som}
          src={url}
          preload="auto"
          onPlay={() => setTocando(true)}
          onPause={() => setTocando(false)}
          onEnded={() => {
            setTocando(false);
            setEm(0);
          }}
          onTimeUpdate={(e) => setEm(e.currentTarget.currentTime)}
        />
      )}
    </span>
  );
}

/** Um mapa que é só desenho: não busca nada nem finge ser a rua certa. */
function Mapa() {
  return (
    <span className="msg-mapa" aria-hidden="true">
      <svg viewBox="0 0 240 112" preserveAspectRatio="xMidYMid slice">
        <rect width="240" height="112" fill="#e9e4dc" />
        <path d="M0 0h84v40H0ZM150 72h90v40h-90Z" fill="#d3e0c8" />
        <g fill="none" stroke="#fff">
          <path d="M-10 58L250 30M96-10l22 132" strokeWidth="13" />
          <path d="M-10 92l260-22M40-10l18 132M176-10l22 132" strokeWidth="7" />
        </g>
        <path d="M120 66s-15-13.400-15-24.600a15 15 0 0 1 30 0C135 52.600 120 66 120 66Z" fill="#7a2e5d" />
        <circle cx="120" cy="41.500" r="5.400" fill="#fff" />
      </svg>
    </span>
  );
}
