"use client";

import { useEffect, useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { PROCESSAMENTO_MS, type Metodo, type SituacaoCobranca } from "@/lib/simulacao/modulos/pagamento";

import { Tarja } from "../comum";
import { Aprovado, CartaoDemo, Quadro, Situacao, Valor } from "./pecas";

export interface DadosDaPagina {
  token: string;
  idioma: string;
  negocio: string;
  /** Já formatado. */
  valor: string;
  /** O que está sendo pago: "Sinal de 30%" ou o serviço. */
  rotulo: string;
  metodo: Metodo;
  situacao: SituacaoCobranca;
  /** Quanto falta para vencer, contado na hora em que a página saiu. */
  restaMs: number;
  demonstracao: string;
}

async function mover(token: string, acao: "pagar" | "concluir"): Promise<SituacaoCobranca> {
  const res = await fetch("/api/demo-apresentacao/pagamento", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, acao }),
  });
  // Sessão encerrada ou cobrança trocada: este endereço não vale mais.
  if (res.status === 404) return "vencido";
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return ((await res.json()) as { situacao: SituacaoCobranca }).situacao;
}

/** A página que o QR abre: o valor e um botão. É o celular de quem paga. */
export function PaginaPagar({ dados }: { dados: DadosDaPagina }) {
  const { token, restaMs } = dados;
  const f = falasDe(dados.idioma).pag;
  const [situacao, setSituacao] = useState(dados.situacao);
  const [falhou, setFalhou] = useState(false);

  const andar = async (acao: "pagar" | "concluir") => {
    setFalhou(false);
    if (acao === "pagar") setSituacao("processando");
    try {
      setSituacao(await mover(token, acao));
    } catch {
      setSituacao("aguardando");
      setFalhou(true);
    }
  };

  useEffect(() => {
    if (situacao !== "processando") return;
    const relogio = setTimeout(() => {
      mover(token, "concluir").then(setSituacao, () => setFalhou(true));
    }, PROCESSAMENTO_MS);
    return () => clearTimeout(relogio);
  }, [situacao, token]);

  useEffect(() => {
    if (situacao !== "aguardando") return;
    const relogio = setTimeout(() => setSituacao("vencido"), Math.max(0, restaMs));
    return () => clearTimeout(relogio);
  }, [situacao, restaMs]);

  const acabou = situacao === "recusado" || situacao === "vencido";
  return (
    <div className="apx-painel apx-pagina">
      <Tarja />
      <header className="apx-topo">
        <div className="apx-barra">
          <span className="apx-etiqueta">{dados.demonstracao}</span>
        </div>
        <h1 className="apx-titulo">{dados.negocio}</h1>
      </header>
      <main className="apx-miolo">
        <Quadro f={f}>
          <Situacao situacao={situacao} f={f} />
          {situacao === "aprovado" && <Aprovado />}
          <Valor rotulo={dados.rotulo} valor={dados.valor} negocio={dados.negocio} f={f} />
          {dados.metodo === "cartao" && !acabou && situacao !== "aprovado" && <CartaoDemo f={f} />}
          {acabou && <p>{situacao === "recusado" ? f.recusadoTexto : f.vencidoTexto}</p>}
          {(acabou || situacao === "aprovado") && <p className="apx-det">{f.fechePagina}</p>}
        </Quadro>
        {(situacao === "aguardando" || situacao === "processando") && (
          <button
            type="button"
            className="apx-botao"
            disabled={situacao === "processando" && !falhou}
            onClick={() => andar(situacao === "processando" ? "concluir" : "pagar")}
          >
            {situacao === "processando" && !falhou ? f.processando : falhou ? f.tentarDeNovo : f.pagar}
          </button>
        )}
      </main>
    </div>
  );
}
