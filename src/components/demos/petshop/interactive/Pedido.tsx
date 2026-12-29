"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { agendaPeloSite } from "@/lib/demos/agendaPor";
import { marcaDoBotao, type AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { SegueOPedido } from "../../SegueOPedido";
import { linkDoWhatsapp } from "../../barbearia3/mensagem";
import { frasesDoPet, type Bicho, type EscolhaDoPet, type Porte } from "../frases";

/**
 * O pedido de horário: bicho, porte e serviços. A escolha é UMA na página
 * inteira, onde quer que a identidade ponha os botões, e todo link de
 * WhatsApp da skin sai com ela escrita. Nada nasce marcado.
 *
 * Sem JavaScript as opções somem (a skin emite a regra num `<noscript>`) e
 * ficam o texto e o botão, com a mensagem geral.
 */
interface Estado {
  bicho?: Bicho;
  porte?: Porte;
  marcados: readonly number[];
  escolher: (grupo: "bicho" | "porte", valor: string) => void;
  alternar: (i: number) => void;
  /** Link com o que já foi escolhido; `servico` acrescenta o da linha tocada. */
  href: (servico?: number) => string;
  mensagem: string;
  /** O que foi tocado, para mostrar a quem agenda pelo site. */
  resumo: string;
  para: string;
  agenda?: AgendaNaSkin;
}

const Contexto = createContext<Estado | null>(null);

export function ProvedorDoPedido({
  servicos,
  digitos,
  telefone,
  idioma,
  agenda,
  children,
}: {
  servicos: readonly string[];
  digitos: string;
  /** Só quando não há WhatsApp: aí todo botão liga. */
  telefone?: string;
  idioma?: string;
  agenda?: AgendaNaSkin;
  children: ReactNode;
}) {
  const [bicho, setBicho] = useState<Bicho>();
  const [porte, setPorte] = useState<Porte>();
  const [marcados, setMarcados] = useState<readonly number[]>([]);

  const estado = useMemo<Estado>(() => {
    const frases = frasesDoPet(idioma);
    const escolha = (extra?: number): EscolhaDoPet => {
      const indices = extra === undefined || marcados.includes(extra) ? marcados : [...marcados, extra];
      return { bicho, porte, servicos: [...indices].sort((a, b) => a - b).map((i) => servicos[i]).filter(Boolean) };
    };
    return {
      bicho,
      porte,
      marcados,
      // Tocar de novo no que já está escolhido desfaz.
      escolher: (grupo, valor) =>
        grupo === "bicho"
          ? setBicho((antes) => (antes === valor ? undefined : (valor as Bicho)))
          : setPorte((antes) => (antes === valor ? undefined : (valor as Porte))),
      alternar: (i) => setMarcados((antes) => (antes.includes(i) ? antes.filter((x) => x !== i) : [...antes, i])),
      href: (servico) => telefone ?? linkDoWhatsapp(digitos, frases.mensagem(escolha(servico))),
      mensagem: frases.mensagem(escolha()),
      resumo: frases.resumo(escolha()),
      para: frases.para({ bicho, porte }),
      agenda,
    };
  }, [servicos, digitos, telefone, idioma, agenda, bicho, porte, marcados]);

  return <Contexto.Provider value={estado}>{children}</Contexto.Provider>;
}

/** Bicho ou porte. `lugar` separa os grupos de rádio que aparecem mais de uma vez na página. */
export function Opcao({ grupo, valor, lugar }: { grupo: "bicho" | "porte"; valor: string; lugar: string }) {
  const pedido = useContext(Contexto);
  return (
    <input
      type="radio"
      id={`pf-${lugar}-${valor}`}
      name={`pf-${lugar}-${grupo}`}
      className="pf-input"
      checked={pedido?.[grupo] === valor}
      onClick={() => pedido?.escolher(grupo, valor)}
      onChange={() => undefined}
    />
  );
}

/** Caixa de marcar de um serviço. O rótulo é o texto ao lado, ligado por `htmlFor={id}`. */
export function CaixaDoServico({ i, id }: { i: number; id: string }) {
  const pedido = useContext(Contexto);
  return (
    <input
      type="checkbox"
      id={id}
      className="pf-input"
      checked={pedido?.marcados.includes(i) ?? false}
      onChange={() => pedido?.alternar(i)}
    />
  );
}

/** Todo botão de agendar da skin. */
export function LinkDoPedido({
  slot,
  servico,
  classe = "pf-botao",
  rotulo,
  children,
}: {
  slot?: string;
  servico?: number;
  classe?: string;
  rotulo?: string;
  children: ReactNode;
}) {
  const pedido = useContext(Contexto);
  if (!pedido) return null;
  const href = pedido.href(servico);
  return (
    <a
      href={href}
      className={classe}
      data-demo-slot={slot}
      aria-label={rotulo}
      {...marcaDoBotao(pedido.agenda, href, slot)}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}

/** A mensagem que vai abrir no WhatsApp, à vista. */
export function MensagemDoPedido() {
  const pedido = useContext(Contexto);
  return (
    <p className="pf-mensagem" aria-live="polite">
      {agendaPeloSite(pedido?.agenda?.modo) ? pedido?.resumo || "…" : pedido?.mensagem}
    </p>
  );
}

/** "Para um cachorro de porte médio", acima dos serviços; some enquanto nada foi escolhido. */
export function ParaQuem() {
  const pedido = useContext(Contexto);
  return (
    <p className="pf-para-quem" aria-live="polite">
      {pedido?.para}
    </p>
  );
}

/** Os próximos horários, com o que já foi marcado dentro da mensagem. */
export function VistaDoPedido({ children }: { children: ReactNode }) {
  const pedido = useContext(Contexto);
  return <SegueOPedido href={pedido?.href()}>{children}</SegueOPedido>;
}
