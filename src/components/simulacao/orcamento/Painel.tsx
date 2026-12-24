"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora, formatarQuando } from "@/lib/simulacao/formato";
import { valorSugerido, type Orcamento } from "@/lib/simulacao/modulos/orcamento";
import { preencher } from "@/lib/simulacao/texto";

import { SeletorHorario } from "../agendamento/SeletorHorario";
import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { EscolherValor } from "../EscolherValor";
import { emDinheiro } from "../pagamento/pecas";
import { Foto, nomeDoPorte } from "./pecas";

/** Os pedidos de orçamento: a foto grande, e a resposta com valor e horário. */
export function PainelOrcamento(props: PropsPainelModulo) {
  const { estado } = useCanal(props.canal);
  const config = estado.config.orcamento!;
  const { itens, offsetMin } = estado.config.agendamento!;
  const { orcamentos } = estado.modulos.orcamento!;
  const f = falasDe(config.idioma).orc;
  const vivos = orcamentos.filter((o) => o.status === "pedido" || o.status === "respondido");
  const fechados = orcamentos.filter((o) => !vivos.includes(o)).reverse();

  return (
    <section aria-label={f.novos} className="apx-pilha">
      <p className="apx-numero" aria-live="polite">
        <b key={orcamentos.length} className="apx-muda">
          {orcamentos.length}
        </b>
        <span>{orcamentos.length === 1 ? f.novo : f.novos}</span>
      </p>
      {orcamentos.length === 0 && <p className="apx-nota">{f.vazio}</p>}
      {vivos.map((o) => (
        <Pedido key={o.id} orcamento={o} {...props} />
      ))}
      {fechados.map((o) => (
        <div key={o.id} className="apx-linha">
          <time>{formatarHora(minutoLocal(o.em, offsetMin), props.ambientacao.idioma)}</time>
          <div>
            <p className="apx-oque">{o.servicos.map((i) => itens[i].nome).join(" + ")}</p>
            <p className="apx-det">
              {[o.status === "aceito" ? f.aceito : f.recusado, o.valorCent !== undefined && emDinheiro(o.valorCent, config)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Pedido({ orcamento, canal, ambientacao, agora }: PropsPainelModulo & { orcamento: Orcamento }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.orcamento!;
  const agenda = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const falas = falasDe(config.idioma);
  const f = falas.orc;
  const [valor, setValor] = useState(() => valorSugerido(orcamento, agenda.itens));
  const [dia, setDia] = useState<number | null>(null);
  const [hora, setHora] = useState<number | null>(null);
  const [mudando, setMudando] = useState(false);
  const [recusa, setRecusa] = useState<string>();
  const respondido = orcamento.status === "respondido" && !mudando;

  async function mandar(tipo: string, dados: Record<string, unknown> = {}) {
    setRecusa(undefined);
    const r = await canal.enviar("orcamento", tipo, { id: orcamento.id, ...dados });
    if (r.tipo === "recusado") {
      setHora(null);
      return setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
    }
    setMudando(false);
  }

  return (
    <article className="apx-cartao apx-novo apx-pilha">
      <p className="apx-oque">{orcamento.servicos.map((i) => agenda.itens[i].nome).join(" + ")}</p>
      <p className="apx-det">{[nomeDoPorte(orcamento.porte, config, f), orcamento.cliente ?? agenda.cliente].join(" · ")}</p>
      {orcamento.foto && <Foto id={orcamento.foto} arquivos={canal.arquivos} falas={falas} />}
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      {respondido ? (
        <>
          <p className="apx-quando">
            {emDinheiro(orcamento.valorCent!, config)},{" "}
            {formatarQuando(orcamento.inicio!, diaDe(minutoLocal(agora, agenda.offsetMin)), idioma, textos)}
          </p>
          <p className="apx-status apx-muda" data-s="aguardando">
            <i />
            {f.mandado}
          </p>
          <div className="apx-links">
            <button type="button" onClick={() => setMudando(true)}>
              {f.mudar}
            </button>
          </div>
        </>
      ) : (
        <div className="apx-acoes">
          <EscolherValor cent={valor} aoMudar={setValor} limites={{ min: 100, max: 1_000_000_00 }} moeda={config} f={falas.prop} />
          <SeletorHorario
            config={agenda}
            lista={lista}
            agora={agora}
            dia={dia}
            hora={hora}
            filtro={{}}
            aoEscolherDia={(novo) => {
              setDia(novo);
              setHora(null);
            }}
            aoEscolherHora={setHora}
            textos={textos}
            idioma={idioma}
          />
          <button
            type="button"
            className="apx-botao"
            disabled={hora === null}
            onClick={() => mandar("responder", { valorCent: valor, inicio: hora })}
          >
            {hora === null ? f.escolhaHora : preencher(f.responder, { valor: emDinheiro(valor, config) })}
          </button>
          <div className="apx-links">
            <button type="button" onClick={() => mandar("recusar")}>
              {f.naoPosso}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
