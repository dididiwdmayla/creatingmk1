"use client";

import { useState } from "react";

import { diaDe, diasAbertos, horariosLivres, minutoLocal, semAntecedencia } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { fichaDoDia, formatarDia } from "@/lib/simulacao/formato";
import { ocupaHorario } from "@/lib/simulacao/modulos/agendamento";
import { preencher } from "@/lib/simulacao/texto";

import { Janela, useCanal, type PropsPainelModulo } from "../comum";
import { NovoHorario } from "./NovoHorario";
import { LinhaDoHorario } from "./pecas";

/** A agenda por dia: quem vem, a que horas, e se já pagou. */
export function AbaAgenda({
  canal,
  ambientacao,
  agora,
  aoAbrir,
}: PropsPainelModulo & { aoAbrir(id: string): void }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = semAntecedencia(estado.config.agendamento!);
  const { lista } = estado.modulos.agendamento!;
  const f = falasDe(idioma).ges;
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  const vivos = lista.filter(ocupaHorario);
  // Dia fechado só aparece se alguém está marcado nele.
  const dias = [
    ...new Set([...diasAbertos(config, agora), ...vivos.map((a) => diaDe(a.inicio)).filter((d) => d >= hoje)]),
  ].sort((a, b) => a - b);
  const [escolhido, setEscolhido] = useState<number>();
  const [marcando, setMarcando] = useState(false);
  const dia = escolhido !== undefined && dias.includes(escolhido) ? escolhido : (dias[0] ?? hoje);
  const doDia = vivos.filter((a) => diaDe(a.inicio) === dia).sort((a, b) => a.inicio - b.inicio);
  const livres = horariosLivres(config, lista, dia, agora).length;

  return (
    <>
      <div className="apx-trilho" role="group" aria-label={textos.dia}>
        {dias.map((d) => {
          const { nome, numero } = fichaDoDia(d, hoje, idioma, textos);
          const quantos = vivos.filter((a) => diaDe(a.inicio) === d).length;
          return (
            <button
              key={d}
              type="button"
              className="apx-dia"
              aria-pressed={d === dia}
              aria-label={`${formatarDia(d, hoje, idioma, textos)}, ${quantos}`}
              onClick={() => setEscolhido(d)}
            >
              <span>{nome}</span>
              <b>{numero}</b>
              <small aria-hidden="true">{quantos > 0 ? quantos : "·"}</small>
            </button>
          );
        })}
      </div>
      <section aria-label={f.abaAgenda}>
        <div className="apx-cabeca">
          <h2 className="apx-h2">{formatarDia(dia, hoje, idioma, textos)}</h2>
          <p className="apx-det">{livres === 1 ? f.livreNoDia : preencher(f.livresNoDia, { n: livres })}</p>
        </div>
        {doDia.length === 0 ? (
          <p className="apx-nota">{f.diaVazio}</p>
        ) : (
          <div className="apx-compromissos">
            {doDia.map((a) => (
              <LinhaDoHorario key={a.id} estado={estado} agendamento={a} ambientacao={ambientacao} aoAbrir={aoAbrir} />
            ))}
          </div>
        )}
      </section>
      <button type="button" className="apx-botao" onClick={() => setMarcando(true)}>
        {f.novoHorario}
      </button>
      {marcando && (
        <Janela rotulo={f.novoHorario} aoFechar={() => setMarcando(false)}>
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <NovoHorario
                canal={canal}
                ambientacao={ambientacao}
                agora={agora}
                diaInicial={dia}
                aoSalvar={(_id, inicio) => {
                  setEscolhido(diaDe(inicio));
                  fechar();
                }}
                aoFechar={fechar}
              />
            </>
          )}
        </Janela>
      )}
    </>
  );
}
