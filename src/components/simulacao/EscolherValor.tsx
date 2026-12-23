"use client";

import type { Falas } from "@/lib/simulacao/falas";
import { preencher } from "@/lib/simulacao/texto";

import { emDinheiro } from "./pagamento/pecas";

/** Passo redondo, perto de 1% do valor: R$ 500 num carro de 60 mil, R$ 5 num serviço de 400. */
export function passoDoValor(cent: number): number {
  const alvo = Math.max(100, cent / 100);
  const base = 10 ** Math.floor(Math.log10(alvo));
  const fator = [5, 2, 1].find((f) => f * base <= alvo) ?? 1;
  return fator * base;
}

/** Valor alto é redondo, e sem os centavos cabe numa linha: "R$ 450.000". */
export function emDinheiroRedondo(cent: number, moeda: { idioma: string; moeda: string }): string {
  if (cent < 1_000_00 || cent % 100 !== 0) return emDinheiro(cent, moeda);
  return new Intl.NumberFormat(moeda.idioma, { style: "currency", currency: moeda.moeda, maximumFractionDigits: 0 }).format(
    cent / 100,
  );
}

const DESCONTOS = [0, 5, 10, 15] as const;

/** Um valor sem teclado: atalhos em cima do anunciado, e um passo para cada lado. */
export function EscolherValor({
  cent,
  aoMudar,
  limites: { min, max },
  anunciado,
  moeda,
  f,
}: {
  cent: number;
  aoMudar(cent: number): void;
  limites: { min: number; max: number };
  /** O preço do anúncio, quando a conversa gira em torno dele. */
  anunciado?: number;
  moeda: { idioma: string; moeda: string };
  f: Falas["prop"];
}) {
  const passo = passoDoValor(anunciado ?? cent);
  const mudar = (novo: number) => aoMudar(Math.min(max, Math.max(min, novo)));
  const redondo = (alvo: number) => Math.round(alvo / passo) * passo;
  const diferenca = anunciado ? diferencaEmTexto(cent, anunciado, f, moeda.idioma) : undefined;
  return (
    <div className="apx-valores">
      <div className="apx-ajuste">
        <button type="button" aria-label={f.diminuir} disabled={cent <= min} onClick={() => mudar(redondo(cent - passo))}>
          −
        </button>
        <p className="apx-valor" aria-live="polite">
          {emDinheiroRedondo(cent, moeda)}
        </p>
        <button type="button" aria-label={f.aumentar} disabled={cent >= max} onClick={() => mudar(redondo(cent + passo))}>
          +
        </button>
      </div>
      {anunciado && (
        <>
          <p className="apx-det">{diferenca}</p>
          <div className="apx-trilho">
            {DESCONTOS.map((pct) => {
              const valor = pct === 0 ? anunciado : redondo(anunciado * (1 - pct / 100));
              return (
                <button key={pct} type="button" className="apx-opcao" aria-pressed={cent === valor} onClick={() => mudar(valor)}>
                  {pct === 0 ? f.cheio : `−${pct}%`}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/** "8% abaixo do anunciado"; no mesmo valor, é o anunciado. */
export function diferencaEmTexto(cent: number, anunciado: number, f: Falas["prop"], idioma: string): string {
  const pct = Math.round((Math.abs(cent - anunciado) / anunciado) * 1000) / 10;
  if (pct === 0) return f.cheio;
  return preencher(cent < anunciado ? f.abaixo : f.acima, {
    pct: new Intl.NumberFormat(idioma).format(pct),
  });
}
