"use client";

import { useState } from "react";

import { ferramentaDoSite, MODO_AGENDA_PADRAO } from "@/lib/demos/agendaPor";
import { ANTECEDENCIAS, type Ajustes } from "@/lib/simulacao/ajustes";
import { falasDe, type Falas } from "@/lib/simulacao/falas";
import { tiposDeCobranca } from "@/lib/simulacao/modulos/pagamento";
import { preencher } from "@/lib/simulacao/texto";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";

const PERCENTUAIS = [10, 20, 30, 50];

interface Escolha<V> {
  valor: V;
  titulo: string;
  nota: string;
}

/** Cada opção diz o que ela é E o que acontece na prática: ninguém adivinha. */
function Escolhas<V extends string>({
  titulo,
  atual,
  opcoes,
  aoEscolher,
}: {
  titulo: string;
  atual: V;
  opcoes: readonly Escolha<V>[];
  aoEscolher(valor: V): void;
}) {
  return (
    <section>
      <h2 className="apx-h2">{titulo}</h2>
      <div className="apx-escolhas" role="radiogroup" aria-label={titulo}>
        {opcoes.map((o) => (
          <button key={o.valor} type="button" role="radio" aria-checked={o.valor === atual} onClick={() => aoEscolher(o.valor)}>
            <i aria-hidden="true" />
            <span>
              <b>{o.titulo}</b>
              <small>{o.nota}</small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const emTempo = (min: number, f: Falas["ges"]) => (min === 0 ? f.semAntecedencia : min >= 1_440 ? f.umDia : `${min / 60} h`);

/** Como o negócio trabalha, mudando na frente do cliente. */
export function AbaAjustes({
  canal,
  ambientacao,
  aoVerResumo,
}: Omit<PropsPainelModulo, "agora"> & { aoVerResumo(): void }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const falas = falasDe(idioma);
  const f = falas.ges;
  const [recusa, setRecusa] = useState<string>();
  const { agendamento: agenda, pagamento, modulos } = estado.config;
  // Só há o que escolher quando o site tem ferramenta E conversa.
  const ferramenta = modulos.includes("conversa") ? ferramentaDoSite(modulos) : undefined;
  const marca = !!estado.modulos.agendamento;

  async function mudar(novo: Ajustes) {
    setRecusa(undefined);
    const r = await canal.enviar("site", "ajustar", { ...novo });
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, idioma));
  }

  const cobranca = pagamento?.desligado ? "nada" : (pagamento?.cobranca ?? "escolhe");
  const usaSinal = !!pagamento && cobranca !== "nada" && tiposDeCobranca(pagamento).includes("sinal");
  const pct = pagamento?.percentual ?? 0;

  return (
    <>
      <p className="apx-det">
        {f.valeNaHora} {f.soAqui}
      </p>
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      {ferramenta && (
        <Escolhas
          titulo={ferramenta === "pedido" ? f.comoPede : ferramenta === "triagem" ? f.comoFala : f.comoAgenda}
          atual={estado.config.agendaPor ?? MODO_AGENDA_PADRAO}
          opcoes={[
            { valor: "site", titulo: f.canalSite, nota: f.canalSiteNota },
            { valor: "whatsapp", titulo: f.canalZap, nota: f.canalZapNota },
            { valor: "ambos", titulo: f.canalDois, nota: f.canalDoisNota },
          ]}
          aoEscolher={(agendaPor) => mudar({ agendaPor })}
        />
      )}
      {marca && (
        <Escolhas
          titulo={f.quemConfirma}
          atual={agenda!.confirmacao ?? "dono"}
          opcoes={[
            { valor: "dono", titulo: f.donoConfirma, nota: f.donoConfirmaNota },
            { valor: "hora", titulo: f.naHora, nota: f.naHoraNota },
            ...(pagamento ? [{ valor: "pago" as const, titulo: f.aoPagar, nota: f.aoPagarNota }] : []),
          ]}
          aoEscolher={(confirmacao) =>
            // "Confirma quando pagar" com a cobrança desligada não faria nada: liga junto.
            mudar({ confirmacao, ...(confirmacao === "pago" && cobranca === "nada" && { cobranca: "sinal" }) })
          }
        />
      )}
      {pagamento && marca && (
        <Escolhas
          titulo={f.cobrarNoSite}
          atual={cobranca}
          opcoes={[
            { valor: "nada", titulo: f.naoCobrar, nota: f.naoCobrarNota },
            { valor: "sinal", titulo: f.soSinal, nota: preencher(f.soSinalNota, { pct }) },
            { valor: "total", titulo: f.valorInteiro, nota: f.valorInteiroNota },
            { valor: "escolhe", titulo: f.clienteEscolhe, nota: f.clienteEscolheNota },
          ]}
          aoEscolher={(nova) => mudar({ cobranca: nova })}
        />
      )}
      {usaSinal && marca && (
        <section>
          <h2 className="apx-rotulo">{f.tamanhoDoSinal}</h2>
          <div className="apx-tres" data-quatro="">
            {[...new Set([...PERCENTUAIS, pct])]
              .sort((a, b) => a - b)
              .map((n) => (
                <button key={n} type="button" className="apx-opcao" aria-pressed={n === pct} onClick={() => mudar({ sinalPct: n })}>
                  {n}%
                </button>
              ))}
          </div>
        </section>
      )}
      {pagamento && cobranca !== "nada" && (pagamento.possiveis?.length ?? 0) > 1 && (
        <section>
          <h2 className="apx-rotulo">{f.formas}</h2>
          <div className="apx-botoes">
            {pagamento.possiveis!.map((m) => {
              const ligado = pagamento.metodos.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  className="apx-opcao apx-metade"
                  aria-pressed={ligado}
                  // Alguma forma tem de sobrar.
                  disabled={ligado && pagamento.metodos.length === 1}
                  onClick={() =>
                    mudar({ metodos: ligado ? pagamento.metodos.filter((x) => x !== m) : [...pagamento.metodos, m] })
                  }
                >
                  {falas.pag[m]}
                </button>
              );
            })}
          </div>
        </section>
      )}
      {marca && (
        <section>
          <h2 className="apx-rotulo">{f.antecedencia}</h2>
          <p className="apx-det apx-sob">{f.antecedenciaNota}</p>
          <div className="apx-trilho">
            {ANTECEDENCIAS.map((min) => (
              <button
                key={min}
                type="button"
                className="apx-opcao"
                aria-pressed={(agenda!.antecedenciaMin ?? 0) === min}
                onClick={() => mudar({ antecedenciaMin: min })}
              >
                {emTempo(min, f)}
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="apx-pilha" aria-label={f.mais}>
        <button type="button" className="apx-botao" data-leve="" onClick={aoVerResumo}>
          {falas.res.botao}
        </button>
      </section>
    </>
  );
}
