"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/Button";
import { ABERTURA, formatoDe, type Composicao, type ComposicaoDaSkin } from "@/lib/demos/composicao";
import { MSG_PREVIEW, MSG_PRONTO, MSG_SECAO } from "@/lib/demos/mensagensPrevia";

const LETRAS = ["A", "B", "C"];

/**
 * Três combinações lado a lado, em tela larga: a abertura e as duas seções
 * seguintes de cada uma, paradas. Tocar na página ou no botão escolhe.
 */
export function CompararTres({
  decl,
  tres,
  estadoDe,
  onEscolher,
  onOutras,
  onFechar,
}: {
  decl: ComposicaoDaSkin;
  tres: Composicao[];
  /** O estado que a prévia desenha para uma composição (o mesmo do editor). */
  estadoDe: (composicao: Composicao) => object;
  onEscolher: (composicao: Composicao) => void;
  onOutras: () => void;
  onFechar: () => void;
}) {
  const quadros = useRef<(HTMLIFrameElement | null)[]>([]);
  const fecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fecharRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir; `onFechar` é refeita a cada render e só fecha.
  }, []);

  useEffect(() => {
    const enviar = (i: number) =>
      tres[i] &&
      quadros.current[i]?.contentWindow?.postMessage(
        { tipo: MSG_PREVIEW, modo: "leve", ...estadoDe(tres[i]) },
        window.location.origin,
      );
    tres.forEach((_, i) => enviar(i));
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const i = quadros.current.findIndex((q) => q && q.contentWindow === event.source);
      if (i < 0 || !tres[i]) return;
      const msg = event.data as { tipo?: string; toque?: boolean };
      if (msg?.tipo === MSG_PRONTO) enviar(i);
      if (msg?.tipo === MSG_SECAO && msg.toque) onEscolher(tres[i]);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [tres, estadoDe, onEscolher]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Comparar três combinações"
      className="fixed inset-0 z-50 flex flex-col gap-3 bg-background p-4"
    >
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold text-foreground">Comparar três</h2>
        <p className="text-xs text-ink-muted">
          A abertura e as duas seções seguintes. Toque na página para usar.
        </p>
        <Button variant="secondary" onClick={onOutras} className="ml-auto min-h-11">
          Outras três
        </Button>
        <button
          ref={fecharRef}
          type="button"
          onClick={onFechar}
          className="min-h-11 rounded border border-line px-3 text-xs text-foreground hover:border-accent"
        >
          Fechar
        </button>
      </div>
      <ul className="grid min-h-0 flex-1 grid-cols-3 gap-4">
        {tres.map((c, i) => {
          const abertura = formatoDe(decl, ABERTURA, c.formatos[ABERTURA])?.nome;
          return (
            <li key={c.semente} className="flex min-h-0 flex-col items-center gap-2">
              <iframe
                ref={(el) => {
                  quadros.current[i] = el;
                }}
                src="/demo-preview"
                title={`Combinação ${LETRAS[i]}`}
                className="min-h-0 w-full max-w-[390px] flex-1 rounded-lg border border-line bg-surface"
              />
              <Button onClick={() => onEscolher(c)} className="min-h-11 w-full max-w-[390px]">
                Usar a {LETRAS[i]}
                {abertura && <span className="font-normal"> · {abertura}</span>}
              </Button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
