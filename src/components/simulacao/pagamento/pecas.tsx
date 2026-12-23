"use client";

import { useEffect, type ReactNode } from "react";

import { formatarValorMoeda } from "@/lib/demos/precos";
import type { Falas } from "@/lib/simulacao/falas";
import {
  PROCESSAMENTO_MS,
  type Cobranca,
  type ConfigPagamento,
  type SituacaoCobranca,
} from "@/lib/simulacao/modulos/pagamento";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

/**
 * As peças das telas de pagamento. Regra da casa: nenhum campo de digitação,
 * em lugar nenhum desta pasta, e o aviso de demonstração DENTRO do quadro, ao
 * lado do valor — quem recortar o print leva o aviso junto.
 */

export const emDinheiro = (cent: number, { idioma, moeda }: Pick<ConfigPagamento, "idioma" | "moeda">) =>
  formatarValorMoeda(cent / 100, idioma, moeda);

/** O quadro principal de toda tela de pagamento. */
export function Quadro({ f, children }: { f: Falas["pag"]; children: ReactNode }) {
  return (
    <div className="apx-cartao apx-paga">
      {children}
      <p className="apx-paga-aviso">{f.aviso}</p>
    </div>
  );
}

export function Valor({ rotulo, valor, negocio, f }: { rotulo: string; valor: string; negocio: string; f: Falas["pag"] }) {
  return (
    <div>
      <p className="apx-det">{rotulo}</p>
      <p className="apx-valor">{valor}</p>
      <p className="apx-det">{f.pagaPara.replace("{negocio}", negocio)}</p>
    </div>
  );
}

const STATUS_VISUAL: Record<SituacaoCobranca, string> = {
  aguardando: "aguardando",
  processando: "aguardando",
  aprovado: "confirmado",
  recusado: "recusado",
  vencido: "recusado",
};

export function Situacao({ situacao, f }: { situacao: SituacaoCobranca; f: Falas["pag"] }) {
  return (
    <div aria-live="polite">
      <p key={situacao} className="apx-status apx-muda" data-s={STATUS_VISUAL[situacao]}>
        <i />
        {f[situacao]}
      </p>
    </div>
  );
}

/** Um desenho. Já vem pronto e nada nele se edita. */
export function CartaoDemo({ f }: { f: Falas["pag"] }) {
  return (
    <div className="apx-plastico" role="img" aria-label={f.cartaoDemo}>
      <span>{f.cartaoDemo}</span>
      <i />
      <b>•••• •••• •••• ••••</b>
      <span>{f.titular}</span>
    </div>
  );
}

export function Aprovado() {
  return (
    <svg className="apx-certo" viewBox="0 0 64 64" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="var(--d)" stroke="var(--c)" strokeWidth="2" />
      <path d="M19 33l9 9 18-20" stroke="var(--i)" />
    </svg>
  );
}

/**
 * Quem vê "Processando" conclui. O celular que pagou é o primeiro; os outros
 * esperam `folga` a mais e só agem se ele tiver fechado a página.
 */
export function useConcluir(canal: CanalSimulacao, cobranca: Cobranca | undefined, folga: number): void {
  const id = cobranca?.status === "processando" ? cobranca.id : undefined;
  useEffect(() => {
    if (!id) return;
    const relogio = setTimeout(
      () => void canal.enviar("pagamento", "concluir", { id }),
      PROCESSAMENTO_MS + folga,
    );
    return () => clearTimeout(relogio);
  }, [canal, id, folga]);
}
