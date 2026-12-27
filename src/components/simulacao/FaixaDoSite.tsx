"use client";

import { useLayoutEffect, useRef } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { diaPorExtenso } from "@/lib/simulacao/formato";
import { faixaDoHorario } from "@/lib/simulacao/mudancas";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import { ATRIBUTO_CAMADA } from "./interceptacao";

/** O que o site avisa no alto da página agora, do mais urgente ao menos. */
export function avisosDoSite(
  { config, modulos }: Pick<EstadoApresentacao, "config" | "modulos">,
  /** Relógio da sessão: o que vale só hoje some quando o dia vira. */
  agora: number,
): string[] {
  const avisos: string[] = [];
  if (config.pedido && modulos.pedido?.pausado) {
    const f = falasDe(config.pedido.idioma).ped;
    avisos.push(`${f.pausadoTitulo}. ${f.pausadoTexto}`);
  }
  if (config.site && modulos.site) {
    const { idioma } = config.site;
    const { aviso, aberto, horario, agendaDesde, espera, folga } = modulos.site;
    const f = falasDe(idioma);
    if (aviso) avisos.push(aviso);
    const hoje = diaDe(minutoLocal(agora, config.agendamento?.offsetMin ?? 0));
    if (horario?.dia === hoje) avisos.push(faixaDoHorario(horario, idioma));
    if (agendaDesde) avisos.push(f.gestor.mesFaixa.replace("{dia}", diaPorExtenso(agendaDesde, idioma)));
    for (const quem of folga?.dia === hoje ? folga.quem : []) {
      avisos.push(f.gestor.folgaDe.replace("{nome}", () => config.agendamento?.profissionais[quem] ?? ""));
    }
    if (espera && !modulos.pedido?.pausado && aberto !== false) avisos.push(f.gestor.esperaFaixa.replace("{n}", String(espera)));
    if (aberto === true) avisos.push(f.site.abertoAgora);
    // Pausado já diz que não dá para pedir.
    if (aberto === false && avisos.length < 2) avisos.push(config.pedido ? f.ped.fechadoTexto : f.site.fechadoAgora);
  }
  // Mais que isto cobriria o começo do site.
  return avisos.slice(0, MAX_LINHAS);
}

const MAX_LINHAS = 3;

/**
 * A faixa no alto do site. É fixa, e a página ganha a altura dela no topo,
 * com a rolagem corrigida no mesmo quadro: nada do que está à vista se
 * desloca, e nada fica escondido embaixo. O que a skin prende no alto desce
 * junto.
 */
export function FaixaDoSite({ avisos }: { avisos: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const texto = avisos.join("\n");
  useLayoutEffect(() => {
    if (!texto || !ref.current) return;
    return abrirEspaco(ref.current.offsetHeight);
  }, [texto]);

  if (!texto) return null;
  return (
    <div ref={ref} className="apx-anuncio" role="status">
      {avisos.map((a) => (
        <p key={a}>{a}</p>
      ))}
    </div>
  );
}

function abrirEspaco(altura: number): () => void {
  const corpo = document.body;
  const noTopo = window.scrollY < altura;
  const presos = presosNoAlto();
  for (const { el, position, top } of presos) {
    if (position === "sticky") el.style.top = `${top + altura}px`;
    else el.style.translate = `0 ${altura}px`;
  }
  empurrar(altura);
  // No alto da página, o conteúdo desce para o que ficou sob a faixa aparecer.
  if (noTopo) window.scrollTo({ top: 0, behavior: "smooth" });
  return () => {
    for (const { el, position } of presos) el.style[position === "sticky" ? "top" : "translate"] = "";
    empurrar(-altura);
  };

  function empurrar(px: number) {
    const y = window.scrollY;
    // A correção é nossa: a âncora do navegador somaria a dela (e o Safari não tem).
    corpo.style.overflowAnchor = "none";
    corpo.style.paddingTop = px > 0 ? `${px}px` : "";
    window.scrollTo({ top: Math.max(0, y + px), behavior: "instant" });
    requestAnimationFrame(() => (corpo.style.overflowAnchor = ""));
  }
}

/** O que a skin prende no alto da tela, do lado de fora da camada. */
function presosNoAlto() {
  const achados: { el: HTMLElement; position: string; top: number }[] = [];
  for (const el of document.body.querySelectorAll<HTMLElement>("header,nav,div,section,button,a")) {
    if (el.closest(`[${ATRIBUTO_CAMADA}]`) || achados.some((a) => a.el.contains(el))) continue;
    const { position, top } = getComputedStyle(el);
    if (position !== "fixed" && position !== "sticky") continue;
    const { height } = el.getBoundingClientRect();
    const distancia = Number.parseFloat(top);
    // Só a barra do alto: a lateral inteira e o fundo de tela cheia ficam.
    if (height > 0 && height < window.innerHeight / 2 && distancia >= 0 && distancia < 100) {
      achados.push({ el, position, top: distancia });
    }
  }
  return achados;
}
