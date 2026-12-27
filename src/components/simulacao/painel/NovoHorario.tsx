"use client";

import { useState } from "react";

import { semAntecedencia } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { nomeDigitado } from "@/lib/simulacao/nome";
import { itensNaOrdem } from "@/lib/simulacao/itens";

import { SeletorHorario } from "../agendamento/SeletorHorario";
import { CampoTexto } from "../CampoNome";
import { textoDaRecusa, TopoDaFolha, useCanal, type PropsPainelModulo } from "../comum";

/** Quem ligou ou passou no balcão: o dono marca, e o site já mostra ocupado. */
export function NovoHorario({
  canal,
  ambientacao,
  agora,
  diaInicial,
  aoSalvar,
  aoFechar,
}: PropsPainelModulo & { diaInicial: number; aoSalvar(id: string, inicio: number): void; aoFechar(): void }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.agendamento!;
  const f = falasDe(idioma).ges;
  const [nome, setNome] = useState("");
  const [item, setItem] = useState(0);
  const [profissional, setProfissional] = useState<number>();
  const [dia, setDia] = useState<number | null>(diaInicial);
  const [hora, setHora] = useState<number | null>(null);
  const [recusa, setRecusa] = useState<string>();
  const limpo = nomeDigitado(nome);

  async function salvar() {
    if (!limpo || hora === null) return;
    setRecusa(undefined);
    const r = await canal.enviar("agendamento", "marcar", {
      nome: limpo,
      item,
      inicio: hora,
      ...(profissional !== undefined && { profissional }),
    });
    if (r.tipo !== "recusado") return aoSalvar(r.id, hora);
    setHora(null);
    setRecusa(textoDaRecusa(r.motivo, textos, idioma));
  }

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={f.novoHorario} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <CampoTexto rotulo={f.paraQuem} dica={f.nomeDica} valor={nome} aoMudar={setNome} />
        <section className="apx-secao" role="group" aria-label={textos.vocabulario[config.vocabulario].item}>
          <h3 className="apx-rotulo">{textos.vocabulario[config.vocabulario].item}</h3>
          <div className="apx-trilho">
            {itensNaOrdem(config.itens).map(({ item: opcao, i }) => (
              <button key={i} type="button" className="apx-opcao" aria-pressed={i === item} disabled={opcao.vendido} onClick={() => setItem(i)}>
                {opcao.nome}
              </button>
            ))}
          </div>
        </section>
        {config.profissionais.length > 0 && (
          <section className="apx-secao" role="group" aria-label={textos.profissional}>
            <h3 className="apx-rotulo">{textos.profissional}</h3>
            <div className="apx-trilho">
              {[textos.qualquerProfissional, ...config.profissionais].map((quem, i) => {
                const valor = i === 0 ? undefined : i - 1;
                return (
                  <button key={i} type="button" className="apx-opcao" aria-pressed={profissional === valor} onClick={() => setProfissional(valor)}>
                    {quem}
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <SeletorHorario
          config={semAntecedencia(config)}
          lista={estado.modulos.agendamento!.lista}
          agora={agora}
          dia={dia}
          hora={hora}
          filtro={{ pedido: profissional }}
          aoEscolherDia={(novo) => {
            setDia(novo);
            setHora(null);
          }}
          aoEscolherHora={setHora}
          textos={textos}
          idioma={idioma}
        />
      </div>
      <div className="apx-pe">
        {recusa && (
          <p className="apx-alerta" role="status">
            {recusa}
          </p>
        )}
        <button type="button" className="apx-botao" disabled={!limpo || hora === null} onClick={salvar}>
          {f.salvar}
        </button>
      </div>
    </div>
  );
}
