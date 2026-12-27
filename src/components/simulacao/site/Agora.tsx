"use client";

import { useState } from "react";

import { diaDe, janelasSemExcecao, MIN_DIA, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { diaPorExtenso, formatarHora } from "@/lib/simulacao/formato";
import type { ConfigAgendamento } from "@/lib/simulacao/modulos/agendamento";
import { ESPERAS, MAX_AVISO, type ConfigSite, type EstadoSite } from "@/lib/simulacao/modulos/site";

import type { Mandar } from "./Tela";

interface Props {
  config: ConfigSite;
  site: EstadoSite;
  mandar: Mandar;
}

/** O que vale agora: aberto ou fechado, o que muda só hoje neste ramo, e o aviso. */
export function Agora({ config, site, mandar, agenda, agora }: Props & { agenda: ConfigAgendamento | undefined; agora: number }) {
  const falas = falasDe(config.idioma);
  const { site: f, gestor: g } = falas;
  const tem = (funcao: string) => !!config.ramo?.funcoes.some((x) => x === funcao);
  const hoje = agenda ? diaDe(minutoLocal(agora, agenda.offsetMin)) : 0;
  const situacoes = [
    { rotulo: f.aberto, valor: true },
    { rotulo: f.fechado, valor: false },
    { rotulo: f.automatico, valor: undefined },
  ];
  return (
    <section className="apx-agora" aria-label={f.agora}>
      <h2 className="apx-h2">{f.agora}</h2>
      <div className="apx-tres">
        {situacoes.map(({ rotulo, valor }) => (
          <button
            key={rotulo}
            type="button"
            className="apx-opcao"
            aria-pressed={site.aberto === valor}
            onClick={() => mandar("aberto", valor === undefined ? {} : { valor })}
          >
            {rotulo}
          </button>
        ))}
      </div>
      {tem("horario") && agenda && <HorarioDeHoje config={config} site={site} mandar={mandar} agenda={agenda} hoje={hoje} />}
      {tem("agendaDoMes") && (
        <Escolha rotulo={g.agendaDoMes}>
          {[true, false].map((aberta) => (
            <button
              key={String(aberta)}
              type="button"
              className="apx-opcao"
              aria-pressed={aberta === !site.agendaDesde}
              onClick={() => mandar("agendaDoMes", { aberta })}
            >
              {aberta ? g.mesAberto : g.mesFechado}
            </button>
          ))}
        </Escolha>
      )}
      {tem("espera") && (
        <Escolha rotulo={g.espera}>
          {[undefined, ...ESPERAS].map((min) => (
            <button
              key={min ?? 0}
              type="button"
              className="apx-opcao"
              aria-pressed={site.espera === min}
              onClick={() => mandar("espera", min === undefined ? {} : { min })}
            >
              {min === undefined ? g.esperaNao : `${min} min`}
            </button>
          ))}
        </Escolha>
      )}
      {tem("folga") && agenda && (
        <Escolha rotulo={g.folga}>
          {agenda.profissionais.map((nome, quem) => {
            const fora = site.folga?.dia === hoje && site.folga.quem.includes(quem);
            return (
              <button key={quem} type="button" className="apx-opcao" aria-pressed={fora} onClick={() => mandar("folga", { quem, valor: !fora })}>
                {nome}
              </button>
            );
          })}
        </Escolha>
      )}
      <Aviso config={config} site={site} mandar={mandar} />
      {tem("prazo") && <Prazo config={config} mandar={mandar} />}
    </section>
  );
}

function Escolha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <div className="apx-pilha" role="group" aria-label={rotulo}>
      <h3 className="apx-rotulo">{rotulo}</h3>
      <div className="apx-trilho">{children}</div>
    </div>
  );
}

function Aviso({ config, site, mandar }: Props) {
  const { site: f, gestor: g } = falasDe(config.idioma);
  const [aviso, setAviso] = useState(site.aviso ?? "");
  // Mudado por fora daqui (Desfazer tudo, aviso de prazo), o campo acompanha.
  const [noAr, setNoAr] = useState(site.aviso);
  if (noAr !== site.aviso) {
    setNoAr(site.aviso);
    setAviso(site.aviso ?? "");
  }
  const prontos = (config.ramo?.avisos ?? (["fecha16", "abriuHoje", "feriado"] as const)).map((chave) => g.avisos[chave]);
  return (
    <div className="apx-pilha apx-bloco-aviso">
      <h3 className="apx-rotulo">{f.avisoTitulo}</h3>
      <input
        className="apx-campo"
        value={aviso}
        maxLength={MAX_AVISO}
        placeholder={f.avisoCampo}
        aria-label={f.avisoCampo}
        enterKeyHint="done"
        onChange={(e) => setAviso(e.target.value)}
      />
      <div className="apx-trilho">
        {prontos.map((pronto) => (
          <button key={pronto} type="button" className="apx-opcao" aria-pressed={aviso === pronto} onClick={() => setAviso(pronto)}>
            {pronto}
          </button>
        ))}
      </div>
      {aviso.trim() && aviso.trim() !== site.aviso && (
        <button type="button" className="apx-botao" onClick={() => mandar("aviso", { texto: aviso })}>
          {f.publicar}
        </button>
      )}
      {site.aviso && (
        <div className="apx-links">
          <span className="apx-det">{f.noAr}</span>
          <button type="button" onClick={() => mandar("aviso", { texto: "" })}>
            {f.tirarAviso}
          </button>
        </div>
      )}
    </div>
  );
}

/** Um assunto e uma data: vira o aviso no alto do site. */
function Prazo({ config, mandar }: Pick<Props, "config" | "mandar">) {
  const { site: f, gestor: g } = falasDe(config.idioma);
  const [aberto, setAberto] = useState(false);
  const [assunto, setAssunto] = useState("");
  const [data, setData] = useState("");
  const minuto = Date.parse(`${data}T00:00:00Z`) / 60_000;
  const serve = !!assunto.trim() && Number.isFinite(minuto);
  if (!aberto) {
    return (
      <div className="apx-links">
        <button type="button" onClick={() => setAberto(true)}>
          {g.prazo}
        </button>
      </div>
    );
  }
  return (
    <form
      className="apx-editar"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!serve) return;
        const texto = g.prazoTexto.replace("{assunto}", () => assunto.trim()).replace("{data}", diaPorExtenso(minuto, config.idioma));
        if (await mandar("aviso", { texto })) setAberto(false);
      }}
    >
      <label>
        <span className="apx-rotulo">{g.prazoAssunto}</span>
        <input className="apx-campo" value={assunto} maxLength={50} onChange={(e) => setAssunto(e.target.value)} />
      </label>
      <label>
        <span className="apx-rotulo">{g.prazoData}</span>
        <input className="apx-campo" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </label>
      <button type="submit" className="apx-botao" disabled={!serve}>
        {f.publicar}
      </button>
    </form>
  );
}

const PASSO_MIN = 30;

/** O horário de hoje, diferente do de sempre: a agenda e o atendente obedecem. */
function HorarioDeHoje({ config, site, mandar, agenda, hoje }: Props & { agenda: ConfigAgendamento; hoje: number }) {
  const g = falasDe(config.idioma).gestor;
  const deSempre = janelasSemExcecao(agenda, hoje);
  const [mudando, setMudando] = useState(false);
  const [de, setDe] = useState(site.horario?.de ?? deSempre.at(0)?.de ?? 9 * 60);
  const [ate, setAte] = useState(site.horario?.ate ?? deSempre.at(-1)?.ate ?? 18 * 60);
  const horas = Array.from({ length: MIN_DIA / PASSO_MIN + 1 }, (_, i) => i * PASSO_MIN);
  const escolher = (rotulo: string, valor: number, mudar: (min: number) => void, serve: (min: number) => boolean) => (
    <label>
      <span className="apx-rotulo">{rotulo}</span>
      <select className="apx-campo" value={valor} onChange={(e) => mudar(Number(e.target.value))}>
        {[...new Set([...horas, valor])]
          .sort((a, b) => a - b)
          .filter(serve)
          .map((min) => (
            <option key={min} value={min}>
              {formatarHora(min, config.idioma)}
            </option>
          ))}
      </select>
    </label>
  );
  if (!mudando) {
    return (
      <div className="apx-links">
        <button type="button" onClick={() => setMudando(true)}>
          {g.horarioMudar}
        </button>
        {site.horario && (
          <button type="button" onClick={() => mandar("horario")}>
            {g.horarioNormal}
          </button>
        )}
      </div>
    );
  }
  return (
    <form
      className="apx-editar"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await mandar("horario", { de, ate })) setMudando(false);
      }}
    >
      <div className="apx-duas">
        {escolher(g.das, de, setDe, (min) => min < MIN_DIA)}
        {escolher(g.ate, ate, setAte, (min) => min > 0)}
      </div>
      <button type="submit" className="apx-botao" disabled={de >= ate}>
        {g.horarioMudar}
      </button>
    </form>
  );
}
