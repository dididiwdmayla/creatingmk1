"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api-client";
import { MENU } from "@/lib/menu";
import { TemaSeletor } from "./TemaSeletor";

/** Cadência do polling do badge de não-lidas (leve, sem websocket). */
const NAO_LIDAS_POLL_MS = 30_000;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** `novidadesManual` vem do servidor: a contagem já está no primeiro desenho. */
export function Nav({ novidadesManual = 0 }: { novidadesManual?: number }) {
  const pathname = usePathname();
  // Abrir o manual é ler o que mudou: a contagem some dali em diante.
  const [manualAberto, setManualAberto] = useState(false);
  if (pathname === "/manual" && !manualAberto) setManualAberto(true);
  const [signingOut, setSigningOut] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);

  // Badge de não-lidas: polling leve + refetch ao trocar de página (sair
  // de /mensagens com a conversa lida zera o badge na hora).
  useEffect(() => {
    let ignore = false;
    function atualizar() {
      api
        .mensagensNaoLidas()
        .then(({ total }) => {
          if (!ignore) setNaoLidas(total);
        })
        .catch(() => {
          /* badge é acessório: falha de rede não pode quebrar a nav */
        });
    }
    atualizar();
    const timer = setInterval(atualizar, NAO_LIDAS_POLL_MS);
    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [pathname]);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await api.logout();
    } finally {
      window.location.href = "/login";
    }
  }

  return (
    <>
      {/* A superfície do cromo é SÓLIDA (bg-surface); a iridescência é só a
          linha de 1px do ::after — ver "Regra de legibilidade". */}
      <header className="cromo-linha cromo-linha-baixo relative flex h-14 shrink-0 items-center justify-between bg-surface px-4">
        <span className="flex items-center gap-2">
          {/* Halo ESTÁTICO. Este ponto tinha um `animate-ping` — uma animação
              infinita no cromo, no elemento que fica na tela o dia inteiro em
              todas as abas. O halo desenha a mesma ideia com um box-shadow
              parado, custo zero por quadro. Ver "Custo" em ARCHITECTURE.md. */}
          <span className="relative flex h-2 w-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-accent shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_22%,transparent)]" />
          </span>
          <span className="font-display text-base font-bold tracking-[0.15em] text-foreground">
            RADAR
          </span>
        </span>
        <span className="flex items-center gap-4">
          {MENU.filter((item) => item.lugar === "topo").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-1.5 text-xs font-medium ${
                isActive(pathname, item.href) ? "text-accent" : "text-ink-secondary hover:text-foreground"
              }`}
            >
              {item.label}
              {novidadesManual > 0 && !manualAberto && (
                <span
                  aria-label={`${novidadesManual} ${novidadesManual === 1 ? "novidade" : "novidades"}`}
                  className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-accent-ink"
                >
                  {novidadesManual}
                </span>
              )}
            </Link>
          ))}
          <TemaSeletor />
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="text-xs font-medium text-ink-muted hover:text-foreground disabled:opacity-50"
          >
            {signingOut ? "Saindo…" : "Sair"}
          </button>
        </span>
      </header>

      <nav className="cromo-linha cromo-linha-cima fixed inset-x-0 bottom-0 z-10 bg-surface pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex h-14 max-w-lg">
          {MENU.filter((item) => item.lugar === "barra").map((tab) => {
            const active = isActive(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                // A oitava aba (Mundo) não cabia em `text-sm` num celular de
                // 390px: 8 células de ~48px contra rótulos de ~48px deixavam
                // "Buscas"/"Demos" encostados e "Config" pela metade fora da
                // tela. `text-xs` até `sm` devolve a folga; do `sm` pra cima a
                // nav tem os 512px do `max-w-lg` e o tamanho de sempre vale.
                className={`relative flex flex-1 items-center justify-center text-[10px] font-medium transition-colors min-[360px]:text-xs sm:text-sm ${
                  active ? "text-accent" : "text-ink-muted hover:text-ink-secondary"
                }`}
              >
                <span className="relative inline-block">
                  {tab.label}
                  {tab.href === "/mensagens" && naoLidas > 0 && (
                    <span
                      aria-label={`${naoLidas} mensagem(ns) não lida(s)`}
                      className="absolute -right-3.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-accent-ink"
                    >
                      {naoLidas > 9 ? "9+" : naoLidas}
                    </span>
                  )}
                </span>
                {active && (
                  <span className="cromo-aba-ativa absolute inset-x-3 top-0 h-0.5 rounded-full shadow-[0_0_8px_color-mix(in_oklab,var(--accent)_60%,transparent)]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
