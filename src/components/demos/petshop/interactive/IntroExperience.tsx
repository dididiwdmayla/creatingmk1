import type { ReactNode } from "react";

import { Splash } from "@/lib/demos/animacao/Splash";
import { estiloDaAbertura } from "@/lib/demos/animacao/abertura";

// Fiel ao timing do material bruto (assets/js/transitions.js: playIntro):
// "au au" entra aos 100ms, "miau miau" aos 500ms, a cortina sobe aos 1550ms.
const PALAVRA_2_DELAY_MS = 400;
const SAIDA_DELAY_MS = 1450;
const SAIDA_DURACAO_MS = 500;

const PALAVRA =
  "font-[family-name:var(--d-display)] text-[clamp(3.5rem,13vw,9.5rem)] italic";

function salto(atrasoMs = 0) {
  return estiloDaAbertura({
    de: "translateY(50px) scale(0.3)",
    duracaoMs: 500,
    atrasoMs,
    curva: "cubic-bezier(0.34,1.56,0.64,1)",
  });
}

/**
 * Splash de sessão (Theme.intro) — porte fiel do overlay "au au / miau
 * miau" do material bruto (fundo roxo cheio de tela, duas palavras
 * saltitantes em sequência, depois a cortina sobe revelando a página).
 * "au au"/"miau miau" são flavor de marca do template (como o "ROLE" da
 * lancheria ou o "FEITO COM OBSESSÃO" do rodapé dela) — chrome decorativo,
 * não dado do lead. Uma vez por sessão, e a cortina sobe sozinha mesmo sem
 * JavaScript (ver src/lib/demos/animacao/Splash.tsx): esta é a única skin
 * com a splash LIGADA de fábrica, e antes quem abria a demo sem o script
 * carregado via só o fundo roxo.
 */
export function IntroExperience({
  fundo,
  palavra1Cor,
  palavra2Cor,
  ativa,
  children,
}: {
  /** Cor de fundo do overlay (fiel ao original: acentoSecundario). */
  fundo: string;
  /** Cor de "au au" (fiel ao original: acentoTerciario). */
  palavra1Cor: string;
  /** Cor de "miau miau" (fiel ao original: destaque). */
  palavra2Cor: string;
  ativa: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <Splash
        chave="demo-petshop-intro-vista"
        ativa={ativa}
        permanenciaMs={SAIDA_DELAY_MS}
        saidaMs={SAIDA_DURACAO_MS}
        saida="sobe"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden text-center leading-[0.95]"
        style={{ backgroundColor: fundo }}
      >
        <span className={PALAVRA} style={{ color: palavra1Cor, ...salto() }}>
          au au
        </span>
        <span className={PALAVRA} style={{ color: palavra2Cor, ...salto(PALAVRA_2_DELAY_MS) }}>
          miau miau
        </span>
      </Splash>
      {children}
    </>
  );
}
