"use client";

import { minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";
import { naMesa, vezDe, type Negociacao } from "@/lib/simulacao/modulos/proposta";
import { preencher } from "@/lib/simulacao/texto";

import { useCanal, type PropsPainelModulo } from "../comum";
import { diferencaEmTexto, emDinheiroRedondo } from "../EscolherValor";
import { Lances, Responder } from "./Mesa";

/** As propostas no painel: o lance, a distância do anúncio, e a resposta. */
export function PainelProposta({ canal, ambientacao }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const config = estado.config.proposta!;
  const { itens, cliente, offsetMin } = estado.config.agendamento!;
  const { negociacoes } = estado.modulos.proposta!;
  const f = falasDe(config.idioma).prop;
  const abertas = negociacoes.filter((n) => n.status === "aberta");
  const fechadas = negociacoes.filter((n) => n.status !== "aberta").reverse();
  const doItem = (n: Negociacao) => itens[n.item];

  return (
    <section aria-label={f.novas} className="apx-pilha">
      <p className="apx-numero" aria-live="polite">
        <b key={negociacoes.length} className="apx-muda">
          {negociacoes.length}
        </b>
        <span>{negociacoes.length === 1 ? f.nova : f.novas}</span>
      </p>
      {negociacoes.length === 0 && <p className="apx-nota">{f.vazio}</p>}
      {abertas.map((n) => {
        const { preco, valorCent, nome } = doItem(n);
        const minhaVez = vezDe(n) === "painel";
        return (
          <article key={n.id} className="apx-cartao apx-novo apx-pilha">
            <p className="apx-oque">{nome}</p>
            <p className="apx-det">
              {[preco && preencher(f.anunciado, { valor: preco }), valorCent && diferencaEmTexto(naMesa(n).valorCent, valorCent, f, config.idioma)]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <Lances negociacao={n} papel="painel" nomes={{ cliente: n.cliente ?? cliente, painel: ambientacao.negocio }} canal={canal} />
            {minhaVez ? (
              <Responder key={n.lances.length} negociacao={n} papel="painel" canal={canal} ambientacao={ambientacao} />
            ) : (
              <p className="apx-status" data-s="aguardando">
                <i />
                {f.aguardando}
              </p>
            )}
          </article>
        );
      })}
      {fechadas.map((n) => (
        <div key={n.id} className="apx-linha">
          <time>{formatarHora(minutoLocal(naMesa(n).em, offsetMin), ambientacao.idioma)}</time>
          <div>
            <p className="apx-oque">{doItem(n).nome}</p>
            <p className="apx-det">
              {[n.status === "aceita" ? f.aceita : f.recusada, emDinheiroRedondo(naMesa(n).valorCent, config)].join(" · ")}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
