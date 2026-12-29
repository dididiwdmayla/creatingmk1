"use client";

import { useEffect, useEffectEvent, useState, type ComponentType } from "react";

import type { DadosPublicos } from "@/lib/simulacao/publico";

/**
 * Quem recebe o toque: busca a folha e a abre. Ela também é buscada quando a página fica ociosa, para o
 * toque já a encontrar pronta.
 */

export interface PropsCamadaPublica {
  dados: DadosPublicos;
  /** O botão tocado: dele saem o serviço e o horário. */
  link: HTMLAnchorElement;
  aoFechar(): void;
}

const buscar = () => import("./CamadaPublica").then((m) => m.default);

/** Depois de carregar e sossegar; nunca para quem pediu economia de dados. */
function quandoOciosa(fazer: () => void): () => void {
  const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (rede?.saveData) return () => {};
  let id = 0;
  const temOcioso = "requestIdleCallback" in window;
  const marcar = () => {
    id = temOcioso ? window.requestIdleCallback(fazer, { timeout: 5_000 }) : window.setTimeout(fazer, 2_500);
  };
  if (document.readyState === "complete") marcar();
  else window.addEventListener("load", marcar, { once: true });
  return () => {
    window.removeEventListener("load", marcar);
    if (temOcioso) window.cancelIdleCallback(id);
    else window.clearTimeout(id);
  };
}

export function AgendaSobDemanda({ dados }: { dados: DadosPublicos }) {
  const [Camada, setCamada] = useState<ComponentType<PropsCamadaPublica>>();
  const [link, setLink] = useState<HTMLAnchorElement>();

  const aoTocar = useEffectEvent(async (tocado: HTMLAnchorElement) => {
    if (link) return;
    tocado.setAttribute("aria-busy", "true");
    try {
      const pronta = Camada ?? (await buscar());
      setCamada(() => pronta);
      setLink(tocado);
    } catch {
      // Sem a folha, o botão faz o que sempre fez.
      window.location.href = tocado.href;
    } finally {
      tocado.removeAttribute("aria-busy");
    }
  });

  useEffect(() => {
    window.__radarAg?.((tocado) => void aoTocar(tocado));
    const parar = quandoOciosa(() => void buscar().catch(() => {}));
    return () => {
      parar();
      window.__radarAg?.(null);
    };
  }, []);

  return Camada && link ? <Camada dados={dados} link={link} aoFechar={() => setLink(undefined)} /> : null;
}
