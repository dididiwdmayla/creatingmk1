"use client";

import { useState } from "react";

import { MAX_FOTOS_SITE } from "@/lib/simulacao/arquivos";
import { falasDe } from "@/lib/simulacao/falas";
import type { FalasGestor } from "@/lib/simulacao/falas/gestor";
import { fotosEmUso, itensDoSite, type ConfigSite, type EstadoSite } from "@/lib/simulacao/modulos/site";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { FotoDoSite } from "@/lib/simulacao/trabalhos";

import { Janela, TopoDaFolha, type Ambientacao } from "../comum";
import { useArquivo, useEnvios, type Envio } from "./envios";
import { EscolherFoto } from "./EscolherFoto";

type Mandar = (tipo: string, dados?: Record<string, unknown>) => Promise<boolean>;
/** Quantas aparecem antes de "Ver todas". */
const PRIMEIRAS = 6;

/** De que é a foto, com o nome que o item tem agora. */
export function nomeDaFoto(config: ConfigSite, estado: EstadoSite, slot: string, f: FalasGestor): string {
  const fotos = config.fotos ?? [];
  const n = fotos.findIndex((x) => x.slot === slot);
  const { item, nome } = fotos[n] ?? {};
  const i = item ? config.itens.findIndex((x) => x.origem === item) : -1;
  return (i >= 0 ? itensDoSite(config, estado)[i].nome : nome) ?? f.fotoN.replace("{n}", String(n + 1));
}

/** As fotos do trabalho dele: tocar em uma é trocá-la. */
export function Fotos({
  canal,
  ambientacao,
  config,
  site,
  mandar,
}: {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  config: ConfigSite;
  site: EstadoSite;
  mandar: Mandar;
}) {
  const f = falasDe(config.idioma).gestor;
  const [todas, setTodas] = useState(false);
  const [aberta, setAberta] = useState<FotoDoSite>();
  const { lista, envios } = useEnvios(canal);
  const { fotos = [] } = config;
  if (fotos.length === 0) return null;
  const chaveDe = (slot: string) => `foto:${slot}`;

  return (
    <section aria-label={f.fotos}>
      <h2 className="apx-h2">{f.fotos}</h2>
      <ul className="apx-fotos">
        {fotos.slice(0, todas ? undefined : PRIMEIRAS).map((foto) => (
          <Miniatura
            key={foto.slot}
            canal={canal}
            foto={foto}
            nome={nomeDaFoto(config, site, foto.slot, f)}
            arquivo={site.fotos?.[foto.slot]}
            envio={lista.find((e) => e.chave === chaveDe(foto.slot))}
            f={f}
            aoTocar={() => setAberta(foto)}
            aoTentar={() => envios.deNovo(chaveDe(foto.slot))}
          />
        ))}
      </ul>
      {lista.some((e) => e.situacao === "semSinal" && e.chave.startsWith("foto:")) && (
        <p className="apx-det" role="status">
          {f.esperandoSinal}
        </p>
      )}
      {!todas && fotos.length > PRIMEIRAS && (
        <div className="apx-links">
          <button type="button" onClick={() => setTodas(true)}>
            {f.fotosTodas}
          </button>
        </div>
      )}
      {aberta && (
        <Janela rotulo={f.trocarFoto} aoFechar={() => setAberta(undefined)}>
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <div className="apx-folha" data-curta="">
                <TopoDaFolha titulo={f.trocarFoto} ambientacao={ambientacao} aoFechar={fechar} />
                <div className="apx-corpo">
                  {fotosEmUso(site).size < MAX_FOTOS_SITE ? (
                    <EscolherFoto
                      razao={aberta.razao}
                      f={f}
                      aoPronta={(conteudo) => {
                        const { slot } = aberta;
                        envios.mandar(chaveDe(slot), [conteudo], ([arquivo]) => mandar("foto", { slot, arquivo }));
                        fechar();
                      }}
                    />
                  ) : (
                    <p>{f.fotosCheias}</p>
                  )}
                  {site.fotos?.[aberta.slot] && (
                    <div className="apx-links">
                      <button
                        type="button"
                        onClick={() => {
                          envios.desistir(chaveDe(aberta.slot));
                          void mandar("foto", { slot: aberta.slot });
                          fechar();
                        }}
                      >
                        {f.fotoOriginal}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </Janela>
      )}
    </section>
  );
}

function Miniatura({
  canal,
  foto,
  nome,
  arquivo,
  envio,
  f,
  aoTocar,
  aoTentar,
}: {
  canal: CanalSimulacao;
  foto: FotoDoSite;
  nome: string;
  arquivo: string | undefined;
  envio: Envio | undefined;
  f: FalasGestor;
  aoTocar(): void;
  aoTentar(): void;
}) {
  const nova = useArquivo(canal, arquivo);
  const falhou = envio && envio.situacao !== "enviando";
  return (
    <li>
      <button
        type="button"
        className="apx-miniatura"
        aria-label={falhou ? `${nome}. ${f.naoFoi}` : `${f.trocarFoto}: ${nome}`}
        data-nova={arquivo || envio ? "" : undefined}
        onClick={falhou ? aoTentar : aoTocar}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura da demo, ou a que o dono acabou de tirar */}
        <img src={envio?.url ?? nova ?? foto.url} alt="" />
        {envio && <span role="status">{falhou ? f.naoFoi : f.enviando}</span>}
      </button>
    </li>
  );
}
