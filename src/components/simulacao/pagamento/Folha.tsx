"use client";

import { useState } from "react";

import { QrCode } from "@/components/apresentar/QrCode";
import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import {
  alvoDaCobranca,
  situacaoCobranca,
  valorDaCobranca,
  type Metodo,
  type TipoCobranca,
} from "@/lib/simulacao/modulos/pagamento";
import { horariosDoCliente } from "@/lib/simulacao/modulos/tempo";
import { preencher } from "@/lib/simulacao/texto";

import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useAgoraDaSessao, useCanal, type PropsFolha } from "../comum";
import { Aprovado, CartaoDemo, emDinheiro, Quadro, Situacao, useConcluir, Valor } from "./pecas";

/** Quanto o celular do cliente espera a página do QR concluir sozinha. */
const FOLGA_CLIENTE_MS = 1_200;

/** O pagamento no celular do cliente: o valor, como pagar e o que aconteceu. */
export function FolhaPagamento({ canal, ambientacao, abertura, aoFechar }: PropsFolha) {
  const { estado, pendentes, situacao: conexao } = useCanal(canal);
  const agora = useAgoraDaSessao(canal, 1_000);
  const { textos, idioma, paginaPagar } = ambientacao;
  const config = estado.config.pagamento!;
  const agenda = estado.config.agendamento!;
  const f = falasDe(config.idioma).pag;

  const alvo = alvoDaCobranca(estado, "rever" in abertura ? abertura.rever : horariosDoCliente(estado)[0]?.id);
  const cobranca = estado.modulos.pagamento!.cobrancas.find((c) => c.agendamento === alvo?.id);
  const [tipo, setTipo] = useState<TipoCobranca>("sinal");
  const [refazer, setRefazer] = useState<string>();
  const [paguei, setPaguei] = useState(false);
  const [recusa, setRecusa] = useState<string>();
  useConcluir(canal, cobranca, paguei ? 0 : FOLGA_CLIENTE_MS);

  if (conexao === "encerrada" || !alvo) {
    return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  }

  const hoje = diaDe(minutoLocal(agora, agenda.offsetMin));
  const quando = alvo.inicio === undefined ? undefined : formatarQuando(alvo.inicio, hoje, idioma, textos);
  const oQue = [alvo.nome, quando].filter(Boolean).join(" · ");
  const mandar = async (oque: string, dados: Record<string, unknown>) => {
    setRecusa(undefined);
    const r = await canal.enviar("pagamento", oque, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, idioma));
    return r.tipo !== "recusado";
  };
  const alerta = recusa && (
    <p className="apx-alerta" role="status">
      {recusa}
    </p>
  );

  if (!cobranca || cobranca.id === refazer) {
    const valorDe = (t: TipoCobranca) => valorDaCobranca(alvo.valorCent, t, config.percentual);
    const opcoes: readonly TipoCobranca[] = config.percentual < 100 ? alvo.tipos : ["total"];
    const escolhido = opcoes.includes(tipo) ? tipo : opcoes[0];
    const cobrar = async (metodo: Metodo) => {
      setPaguei(false);
      if (await mandar("cobrar", { agendamento: alvo.id, tipo: escolhido, metodo })) setRefazer(undefined);
    };
    return (
      <div className="apx-folha" data-curta="">
        <TopoDaFolha
          titulo={escolhido === "sinal" ? f.titulo : f.tituloTotal}
          ambientacao={ambientacao}
          aoFechar={aoFechar}
        />
        <div className="apx-corpo">
          <Quadro f={f}>
            <Valor
              rotulo={escolhido === "sinal" ? preencher(f.sinalDe, { pct: String(config.percentual) }) : alvo.tipos.length > 1 ? alvo.nome : f.totalDoPedido}
              valor={emDinheiro(valorDe(escolhido), config)}
              negocio={config.negocio}
              f={f}
            />
            <p className="apx-det">{oQue}</p>
          </Quadro>
          {opcoes.length > 1 && (
            <div className="apx-botoes">
              {opcoes.map((t) => (
                <button
                  key={t}
                  type="button"
                  className="apx-opcao apx-metade"
                  aria-pressed={t === escolhido}
                  onClick={() => setTipo(t)}
                >
                  {preencher(t === "sinal" ? f.pagarSinal : f.pagarTudo, { valor: emDinheiro(valorDe(t), config) })}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="apx-pe" role="group" aria-label={f.metodo}>
          {alerta}
          <p className="apx-resumo">{f.metodo}</p>
          <div className="apx-botoes">
            {config.metodos.map((m) => (
              <button key={m} type="button" className="apx-botao" onClick={() => cobrar(m)}>
                {f[m]}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const situacao = situacaoCobranca(cobranca, agora);
  const pagar = async () => {
    setPaguei(true);
    await mandar("pagar", { id: cobranca.id });
  };
  const esperando = situacao === "aguardando";
  // Guardada no aparelho, sem sinal: o servidor ainda não conhece o endereço.
  const qr =
    esperando && cobranca.metodo === "pix" && paginaPagar && !pendentes.includes(cobranca.id)
      ? `${window.location.origin}${paginaPagar}${cobranca.id}`
      : undefined;
  const acabou = situacao === "recusado" || situacao === "vencido";

  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha
        titulo={cobranca.tipo === "sinal" ? f.titulo : f.tituloTotal}
        ambientacao={ambientacao}
        aoFechar={aoFechar}
      />
      <div className="apx-corpo">
        <Quadro f={f}>
          <Situacao situacao={situacao} f={f} />
          {situacao === "aprovado" && <Aprovado />}
          <Valor
            rotulo={cobranca.tipo === "sinal" ? preencher(f.sinalDe, { pct: String(config.percentual) }) : alvo.tipos.length > 1 ? alvo.nome : f.totalDoPedido}
            valor={emDinheiro(cobranca.valorCent, config)}
            negocio={config.negocio}
            f={f}
          />
          {qr && (
            <>
              <QrCode texto={qr} rotulo={f.qr} className="apx-qr" />
              <p>{f.aponte}</p>
            </>
          )}
          {cobranca.metodo === "cartao" && !acabou && situacao !== "aprovado" && <CartaoDemo f={f} />}
          {situacao === "aprovado" && (
            <p className="apx-det">
              {quando ? `${f.garantido} · ${oQue}` : oQue}
            </p>
          )}
          {acabou && <p>{situacao === "vencido" ? f.vencidoTexto : quando ? f.recusadoTexto : f.recusado}</p>}
        </Quadro>
      </div>
      <div className="apx-pe">
        {alerta}
        {acabou ? (
          <button type="button" className="apx-botao" onClick={() => setRefazer(cobranca.id)}>
            {f.tentarDeNovo}
          </button>
        ) : situacao === "aprovado" ? (
          <button type="button" className="apx-botao" onClick={aoFechar}>
            {textos.fechar}
          </button>
        ) : (
          <button
            type="button"
            className="apx-botao"
            data-leve={qr ? "" : undefined}
            disabled={!esperando}
            onClick={pagar}
          >
            {!esperando ? f.processando : cobranca.metodo === "cartao" ? f.pagarCartao : f.pagarAqui}
          </button>
        )}
      </div>
    </div>
  );
}
