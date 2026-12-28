"use client";

import type { ReactNode } from "react";

import { marcaDoBotao, type AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { dataDe, folhaDoMes, luaDeHoje, type DiaIso } from "../calendario";
import type { Fase } from "../lua";
import { linkDoWhatsapp } from "../mensagem";
import { useHoje } from "./hoje";

const comUtc = (idioma: string, opcoes: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(idioma, { ...opcoes, timeZone: "UTC" });

/** A lua como se vê do hemisfério sul: a crescente acende do lado esquerdo. */
export function Lua({ fase }: { fase: Fase }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="bb-lua" data-fase={fase}>
      <circle cx="10" cy="10" r="8.6" className="bb-lua-fundo" />
      {fase === 2 && <circle cx="10" cy="10" r="8.6" className="bb-lua-luz" />}
      {fase === 1 && <path d="M10 1.4A8.6 8.6 0 0 0 10 18.6Z" className="bb-lua-luz" />}
      {fase === 3 && <path d="M10 1.4A8.6 8.6 0 0 1 10 18.6Z" className="bb-lua-luz" />}
    </svg>
  );
}

/** O bloco do mês. Dia que ainda não passou é um pedido de horário pronto. */
export function Mes({ hoje: doServidor, idioma, digitos, mensagem, agenda }: {
  hoje: DiaIso;
  idioma: string;
  digitos: string;
  mensagem: string;
  agenda?: AgendaNaSkin;
}) {
  const { hoje, fuso } = useHoje(doServidor);
  const celulas = folhaDoMes(hoje, idioma, fuso);
  const inteiro = comUtc(idioma, { weekday: "long", day: "numeric", month: "long" });
  const semana = comUtc(idioma, { weekday: "narrow" });
  return (
    <div className="bb-mes">
      <p className="bb-mes-nome">
        <b>{comUtc(idioma, { month: "long" }).format(dataDe(hoje))}</b> <span>{hoje.slice(0, 4)}</span>
      </p>
      <ul className="bb-semana" aria-hidden="true">
        {celulas.slice(0, 7).map((c) => (
          <li key={c.dia} data-domingo={c.domingo || undefined}>{semana.format(dataDe(c.dia))}</li>
        ))}
      </ul>
      <ul className="bb-dias">
        {celulas.map((c) => {
          const nome = inteiro.format(dataDe(c.dia));
          const miolo: ReactNode = (
            <>
              {c.numero}
              {c.lua !== undefined && <Lua fase={c.lua} />}
            </>
          );
          return (
            <li
              key={c.dia}
              data-fora={!c.doMes || undefined}
              data-domingo={c.domingo || undefined}
              data-passado={c.passado || undefined}
              data-hoje={c.hoje || undefined}
            >
              {digitos && !c.passado ? (
                <a {...marcaDoBotao(agenda, "https://wa.me/")} href={linkDoWhatsapp(digitos, mensagem, nome)} aria-label={nome} aria-current={c.hoje ? "date" : undefined} target="_blank" rel="noopener noreferrer">
                  {miolo}
                </a>
              ) : (
                <span aria-current={c.hoje ? "date" : undefined}>{miolo}</span>
              )}
              {c.hoje && (
                <svg viewBox="0 0 60 50" aria-hidden="true" className="bb-circulo">
                  <path pathLength={1} d="M41 6C24 0 5 9 4 26c-1 14 14 21 29 20 15-2 25-12 23-25C54 9 38 3 22 8" />
                </svg>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Cabeçalho de cada fase na seção da lua: o desenho e o dia em que ela entra. */
export function FaseDaLua({ fase, hoje: doServidor, idioma }: { fase: Fase; hoje: DiaIso; idioma: string }) {
  const { hoje, fuso } = useHoje(doServidor);
  const { atual, datas } = luaDeHoje(hoje, fuso);
  return (
    <p className="bb-fase" data-atual={atual === fase || undefined}>
      <Lua fase={fase} />
      <span>
        {atual === fase
          ? new Intl.RelativeTimeFormat(idioma, { numeric: "auto" }).format(0, "day")
          : comUtc(idioma, { day: "numeric", month: "short" }).format(dataDe(datas[fase]))}
      </span>
    </p>
  );
}
