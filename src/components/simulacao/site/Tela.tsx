"use client";

import { useEffect, useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { mudancasDoDono } from "@/lib/simulacao/mudancas";
import { mudouAlgo } from "@/lib/simulacao/modulos/site";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { Agora } from "./Agora";
import { Cara } from "./Cara";
import { useArquivo } from "./envios";
import { Fotos } from "./Fotos";
import { Itens } from "./Itens";
import { Novo } from "./Novo";
import { Vitrine } from "./Vitrine";

export type Mandar = (tipo: string, dados?: Record<string, unknown>) => Promise<boolean>;

/**
 * A ABA "SITE", a área do dono: ele cuida do site dele daqui, e o celular do
 * cliente muda junto. De cima para baixo: como está, que cara ele tem, o que
 * vale agora, o que há de novo, as fotos, o que ele vende, e o que mudou nesta visita.
 */
export function TelaSite({ canal, ambientacao, agora, aoVerSite }: PropsPainelModulo & { aoVerSite?(): void }) {
  const { estado } = useCanal(canal);
  const config = estado.config.site!;
  const site = estado.modulos.site!;
  const falas = falasDe(config.idioma);
  const f = falas.gestor;
  const [recusa, setRecusa] = useState<string>();
  const capa = useArquivo(canal, site.fotos?.hero);
  const dica = useDicaUnica();

  const mandar: Mandar = async (tipo, dados = {}) => {
    setRecusa(undefined);
    const r = await canal.enviar("site", tipo, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, ambientacao.textos, config.idioma));
    return r.tipo !== "recusado";
  };
  const mudou = mudouAlgo(site);
  const mudancas = mudancasDoDono(estado);
  const comum = { canal, ambientacao, config, site, mandar };

  return (
    <>
      <Vitrine estado={estado} ambientacao={ambientacao} foto={capa ?? ambientacao.foto} agora={agora} aoVerSite={aoVerSite} />
      {dica && <p className="apx-dica">{config.fotos?.length ? f.dica : f.dicaSemFoto}</p>}
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      <Cara {...comum} />
      <Agora agenda={estado.config.agendamento} config={config} site={site} agora={agora} mandar={mandar} />
      <Novo {...comum} />
      <Fotos {...comum} />
      <Itens config={config} site={site} mandar={mandar} />
      {mudancas.length > 0 && (
        <section aria-label={f.mudou}>
          <h2 className="apx-h2">{f.mudou}</h2>
          <ul className="apx-mudancas">
            {mudancas.map(({ chave, texto, voltar }) => (
              <li key={chave}>
                <span>{texto}</span>
                <button type="button" aria-label={`${f.voltar}: ${texto}`} onClick={() => mandar(voltar.tipo, voltar.dados)}>
                  {f.voltar}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="apx-pilha">
        <button type="button" className="apx-botao" data-leve="" disabled={!mudou} onClick={() => mandar("desfazer")}>
          {mudou ? falas.site.desfazer : falas.site.comoEra}
        </button>
        <p className="apx-det">{falas.site.soAqui}</p>
      </div>
    </>
  );
}

const CHAVE_DICA = "radar-ap:dica-site";

/** Uma frase, na primeira vez neste aparelho, e só até o primeiro toque. */
function useDicaUnica(): boolean {
  const [mostra, setMostra] = useState(() => {
    try {
      return localStorage.getItem(CHAVE_DICA) === null;
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (!mostra) return;
    const tocou = () => {
      setMostra(false);
      try {
        localStorage.setItem(CHAVE_DICA, "1");
      } catch {
        // Armazenamento bloqueado: a dica volta na próxima visita.
      }
    };
    // No clique, e não ao encostar: a frase some depois que o toque já valeu.
    window.addEventListener("click", tocou);
    return () => window.removeEventListener("click", tocou);
  }, [mostra]);
  return mostra;
}
