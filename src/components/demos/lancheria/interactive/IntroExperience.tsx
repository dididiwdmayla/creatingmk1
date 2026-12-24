import type { ReactNode } from "react";

import { Splash } from "@/lib/demos/animacao/Splash";
import { estiloDaAbertura } from "@/lib/demos/animacao/abertura";

/**
 * Splash de abertura opcional (Theme.intro) — o material bruto não tinha
 * nenhuma (a página carrega direto no hero), então o toggle fica
 * desligado em todos os presets por padrão; se o editor ligar, mostra uma
 * revelação curta da marca (chrome fixo, sem dependência de dado do lead
 * além do nome). Uma vez por sessão, e sai sozinha mesmo sem JavaScript —
 * ver src/lib/demos/animacao/Splash.tsx.
 */
export function IntroExperience({
  nome,
  accent,
  ink,
  ativa,
  children,
}: {
  nome: string;
  accent: string;
  ink: string;
  ativa: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <Splash
        chave="demo-lancheria-intro-vista"
        ativa={ativa}
        permanenciaMs={1100}
        saidaMs={400}
        saida="dissolve"
        className="fixed inset-0 z-[100] flex items-center justify-center"
        style={{ backgroundColor: "var(--d-bg)" }}
      >
        <span
          className="rounded-full px-8 py-4 font-[family-name:var(--d-display)] text-2xl uppercase tracking-tight md:text-4xl"
          style={{
            backgroundColor: accent,
            color: ink,
            ...estiloDaAbertura({ de: "scale(0.85)", duracaoMs: 500, curva: "cubic-bezier(0.16,1,0.3,1)" }),
          }}
        >
          {nome}
        </span>
      </Splash>
      {children}
    </>
  );
}
