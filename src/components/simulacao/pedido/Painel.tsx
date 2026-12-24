"use client";

import { useState } from "react";

import { minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";
import { cobrancaAprovada } from "@/lib/simulacao/modulos/pagamento";
import { pedidoVivo, proximaEtapa, type Pedido } from "@/lib/simulacao/modulos/pedido";
import { preencher } from "@/lib/simulacao/texto";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { nomeDoStatus } from "./pecas";

/** A COZINHA: cada pedido com o único toque que falta, e a pausa. */
export function PainelPedido({ canal, ambientacao }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.pedido!;
  const { pedidos, pausado } = estado.modulos.pedido!;
  const f = falasDe(config.idioma).ped;
  const [recusa, setRecusa] = useState<string>();
  const vivos = pedidos.filter(pedidoVivo);
  const prontos = pedidos.filter((p) => !pedidoVivo(p)).reverse();
  const offset = estado.config.agendamento?.offsetMin ?? 0;

  async function mandar(tipo: string, dados: Record<string, unknown> = {}) {
    setRecusa(undefined);
    const r = await canal.enviar("pedido", tipo, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
  }

  const cabeca = (p: Pedido) =>
    [
      preencher(f.numero, { n: p.numero }),
      p.cliente,
      f[p.modo],
      formatarHora(minutoLocal(p.em, offset), idioma),
      cobrancaAprovada(estado, p.id) && f.pago,
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <section aria-label={f.cozinha} className="apx-pilha">
      <p className="apx-numero" aria-live="polite">
        <b key={pedidos.length} className="apx-muda">
          {pedidos.length}
        </b>
        <span>{pedidos.length === 1 ? f.novo : f.novos}</span>
      </p>
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      {vivos.length === 0 && !pausado && <p className="apx-nota">{f.vazio}</p>}
      {vivos.map((p) => {
        const proxima = proximaEtapa(p);
        return (
          <article key={p.id} className="apx-cartao apx-novo apx-pilha">
            <p className="apx-det">{cabeca(p)}</p>
            <p key={p.status} className="apx-status apx-muda" data-s={p.status === "recebido" ? "aguardando" : "confirmado"}>
              <i />
              {nomeDoStatus(p, f)}
            </p>
            <ul className="apx-comanda">
              {p.linhas.map((l, i) => (
                <li key={i}>
                  <b>{l.qtd}×</b>
                  <span>
                    {l.nome}
                    {l.obs && <small>{l.obs}</small>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="apx-det">
              {emDinheiro(p.totalCent, config)}
              {p.modo === "entrega" && ` · ${f.endereco} (${f.enderecoNota.toLowerCase()})`}
            </p>
            {proxima && (
              <button type="button" className="apx-botao" onClick={() => mandar("andar", { id: p.id, para: proxima })}>
                {proxima === "preparo" ? f.comecar : nomeDoStatus({ status: proxima, modo: p.modo }, f)}
              </button>
            )}
            {p.status === "recebido" && (
              <div className="apx-links">
                <button type="button" onClick={() => mandar("recusar", { id: p.id })}>
                  {f.recusar}
                </button>
              </div>
            )}
          </article>
        );
      })}
      {prontos.map((p) => (
        <div key={p.id} className="apx-linha">
          <time>{formatarHora(minutoLocal(p.mudouEm, offset), idioma)}</time>
          <div>
            <p className="apx-oque">{nomeDoStatus(p, f)}</p>
            <p className="apx-det">
              {cabeca(p)} · {emDinheiro(p.totalCent, config)}
            </p>
          </div>
        </div>
      ))}
      {pausado && <p className="apx-alerta apx-muda">{f.avisando}</p>}
      <button type="button" className="apx-botao" data-leve={pausado ? undefined : ""} onClick={() => mandar(pausado ? "retomar" : "pausar")}>
        {pausado ? f.retomar : f.pausar}
      </button>
    </section>
  );
}
