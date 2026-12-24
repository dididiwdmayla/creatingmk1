"use client";

import { minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";

import { useCanal, type PropsPainelModulo } from "../comum";
import { nomeDoLugar } from "./pecas";

/** As fichas, juntas por assunto: quem atende lê de uma vez o que é da mesma área. */
export function PainelTriagem({ canal, ambientacao }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const config = estado.config.triagem!;
  const { itens, cliente, offsetMin } = estado.config.agendamento!;
  const { fichas } = estado.modulos.triagem!;
  const f = falasDe(config.idioma).tri;
  const assuntos = [...new Set(fichas.map((x) => x.assunto))];

  return (
    <section aria-label={f.novas} className="apx-pilha">
      <p className="apx-numero" aria-live="polite">
        <b key={fichas.length} className="apx-muda">
          {fichas.length}
        </b>
        <span>{fichas.length === 1 ? f.nova : f.novas}</span>
      </p>
      {fichas.length === 0 && <p className="apx-nota">{f.vazio}</p>}
      {assuntos.map((assunto) => {
        const doAssunto = fichas.filter((x) => x.assunto === assunto).reverse();
        const nome = assunto === undefined ? f.outro : itens[assunto].nome;
        return (
          <section key={assunto ?? "outro"} aria-label={nome} className="apx-pilha">
            <h2 className="apx-h2">{nome}</h2>
            {doAssunto.map((x) => (
              <article key={x.id} className={x.lida ? "apx-cartao apx-pilha" : "apx-cartao apx-novo apx-pilha"}>
                <p className="apx-quando">{f[x.urgencia]}</p>
                <p className="apx-det">
                  {[x.cliente ?? cliente, nomeDoLugar(x.cidade, config, f), formatarHora(minutoLocal(x.em, offsetMin), ambientacao.idioma)].join(
                    " · ",
                  )}
                </p>
                {x.lida ? (
                  <p className="apx-status apx-muda" data-s="confirmado">
                    <i />
                    {f.lida}
                  </p>
                ) : (
                  <button
                    type="button"
                    className="apx-botao"
                    data-leve=""
                    onClick={() => void canal.enviar("triagem", "ler", { id: x.id })}
                  >
                    {f.ler}
                  </button>
                )}
              </article>
            ))}
          </section>
        );
      })}
    </section>
  );
}
