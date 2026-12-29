"use client";

import { useEffect, useEffectEvent, useState, type ComponentType } from "react";

import type { DadosPublicos } from "@/lib/simulacao/publico";

import { VistaEmDia } from "../VistaEmDia";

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

  return (
    <>
      {dados.aVista && <VistaQuePassa dados={dados} minutos={dados.aVista} />}
      {Camada && link && <Camada dados={dados} link={link} aoFechar={() => setLink(undefined)} />}
    </>
  );
}

/** A página ficou aberta: o horário que passou some do lugar dele. */
function VistaQuePassa({ dados, minutos }: { dados: DadosPublicos; minutos: readonly number[] }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  // A conta de `primeiroMinuto`, sem trazer a agenda inteira para a página.
  const { offsetMin, antecedenciaMin = 0 } = dados.config.agendamento!;
  const corte = Math.floor(agora / 60_000) + offsetMin + antecedenciaMin;
  return <VistaEmDia fora={minutos.filter((m) => m <= corte)} />;
}
