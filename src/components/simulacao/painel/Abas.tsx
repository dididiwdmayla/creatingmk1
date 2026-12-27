"use client";

import type { ReactNode } from "react";

import type { Falas } from "@/lib/simulacao/falas";

export const ABAS = ["hoje", "agenda", "clientes", "caixa", "site", "ajustes"] as const;
export type Aba = (typeof ABAS)[number];

const TRACO = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const ICONES: Record<Aba, ReactNode> = {
  hoje: (
    <svg {...TRACO}>
      <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
    </svg>
  ),
  agenda: (
    <svg {...TRACO}>
      <path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10.5h16M8.5 3.5v4M15.5 3.5v4" />
    </svg>
  ),
  clientes: (
    <svg {...TRACO}>
      <path d="M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.8 19.5c.5-3 3-5 6.2-5s5.7 2 6.2 5M16 4.9a3.5 3.5 0 0 1 0 6.2M18 14.9c1.7.7 2.9 2.3 3.2 4.6" />
    </svg>
  ),
  caixa: (
    <svg {...TRACO}>
      <path d="M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 0a2 2 0 0 1 2-2h11M20 11h-4a2 2 0 0 0 0 4h4" />
    </svg>
  ),
  site: (
    <svg {...TRACO}>
      <path d="M8 3h8a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 16 21H8a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 8 3zM6.5 10.5h11M9.5 14h5M9.5 17h3" />
    </svg>
  ),
  ajustes: (
    <svg {...TRACO}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
    </svg>
  ),
};

/** A barra de baixo, sempre ao alcance do polegar. */
export function Abas({
  abas,
  atual,
  avisos,
  f,
  aoMudar,
}: {
  abas: readonly Aba[];
  atual: Aba;
  /** Quantas coisas esperam em cada aba. */
  avisos: Partial<Record<Aba, number>>;
  f: Falas["ges"];
  aoMudar(aba: Aba): void;
}) {
  const nomes: Record<Aba, string> = {
    hoje: f.abaHoje,
    agenda: f.abaAgenda,
    clientes: f.abaClientes,
    caixa: f.abaCaixa,
    site: f.abaSite,
    ajustes: f.abaAjustes,
  };
  return (
    <nav className="apx-abas">
      {abas.map((aba) => (
        <button key={aba} type="button" aria-current={aba === atual ? "page" : undefined} onClick={() => aoMudar(aba)}>
          <span>
            {ICONES[aba]}
            {!!avisos[aba] && <i>{avisos[aba]}</i>}
          </span>
          {nomes[aba]}
        </button>
      ))}
    </nav>
  );
}
