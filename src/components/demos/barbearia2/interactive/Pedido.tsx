"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { marcaDoBotao, type AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { formatarValorMoeda } from "@/lib/demos/precos";
import { SegueOPedido } from "../../SegueOPedido";
import { linkDoWhatsapp } from "../../barbearia3/mensagem";

/**
 * A variante `pedido`: a escolha feita na abertura e a da lista são a MESMA, e
 * segue até a barra de baixo. O que foi marcado vai escrito na mensagem do
 * WhatsApp. Sem JavaScript as caixas ainda marcam (a folha desenha pelo
 * `:checked`) e os botões levam a mensagem geral.
 */
export interface ServicoDoPedido {
  nome: string;
  /** Ausente quando o preço não é um número fechado: aí não há total a prometer. */
  valor?: number;
}

interface Estado {
  servicos: readonly ServicoDoPedido[];
  marcados: readonly number[];
  alternar: (i: number) => void;
  href: string;
  agenda?: AgendaNaSkin;
}

const Contexto = createContext<Estado | null>(null);

export function ProvedorDoPedido({
  servicos,
  digitos,
  mensagem,
  padrao,
  agenda,
  children,
}: {
  servicos: readonly ServicoDoPedido[];
  /** Vazio quando o canal não é o WhatsApp: o link fica o padrão. */
  digitos?: string;
  mensagem: string;
  padrao: string;
  agenda?: AgendaNaSkin;
  children: ReactNode;
}) {
  const [marcados, setMarcados] = useState<readonly number[]>([]);
  const estado = useMemo<Estado>(() => {
    const nomes = marcados.map((i) => servicos[i]?.nome).filter(Boolean);
    return {
      servicos,
      marcados,
      alternar: (i) =>
        setMarcados((antes) => (antes.includes(i) ? antes.filter((x) => x !== i) : [...antes, i].sort((a, b) => a - b))),
      href: digitos !== undefined && nomes.length > 0 ? linkDoWhatsapp(digitos, mensagem, nomes.join(" + ")) : padrao,
      agenda,
    };
  }, [servicos, marcados, digitos, mensagem, padrao, agenda]);
  return <Contexto.Provider value={estado}>{children}</Contexto.Provider>;
}

/** Caixa de marcar de um serviço. O rótulo é o texto ao lado, ligado por `htmlFor={id}`. */
export function CaixaDoServico({ i, id }: { i: number; id: string }) {
  const pedido = useContext(Contexto);
  return (
    <input
      type="checkbox"
      id={id}
      className="bs-caixa-servico"
      checked={pedido?.marcados.includes(i) ?? false}
      onChange={() => pedido?.alternar(i)}
    />
  );
}

/** Botão de agendar que leva o pedido junto. */
export function BotaoDoPedido({ slot, children }: { slot: string; children: ReactNode }) {
  const pedido = useContext(Contexto);
  if (!pedido) return null;
  return (
    <a
      href={pedido.href}
      data-demo-slot={slot}
      className="bs-botao"
      {...marcaDoBotao(pedido.agenda, pedido.href, slot)}
      {...(pedido.href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}

/** Barra de baixo: só existe depois do primeiro toque, então não ocupa nem tapa nada antes. */
export function BarraDoPedido({ cta, idioma, moeda }: { cta: string; idioma?: string; moeda?: string }) {
  const pedido = useContext(Contexto);
  if (!pedido || pedido.marcados.length === 0) return null;
  const escolhidos = pedido.marcados.map((i) => pedido.servicos[i]).filter(Boolean);
  const total = escolhidos.every((s) => s.valor !== undefined)
    ? escolhidos.reduce((soma, s) => soma + (s.valor ?? 0), 0)
    : undefined;
  return (
    <a
      href={pedido.href}
      className="bs-barra"
      {...marcaDoBotao(pedido.agenda, pedido.href)}
      {...(pedido.href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      <span className="bs-barra-itens">
        <span>{escolhidos.map((s) => s.nome).join(" + ")}</span>
        {total !== undefined && <strong>{formatarValorMoeda(total, idioma, moeda)}</strong>}
      </span>
      <span className="bs-barra-cta">{cta}</span>
    </a>
  );
}

/** Os próximos horários, com o que já foi marcado dentro da mensagem. */
export function VistaDoPedido({ children }: { children: ReactNode }) {
  const pedido = useContext(Contexto);
  return <SegueOPedido href={pedido?.href}>{children}</SegueOPedido>;
}
