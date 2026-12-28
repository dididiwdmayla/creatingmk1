"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import type { ConfigSite, EstadoSite } from "@/lib/simulacao/modulos/site";
import { fotosNaPagina } from "@/lib/simulacao/site";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import type { Ambientacao } from "../comum";
import type { Mandar } from "./Tela";

/** A largura em que a miniatura é montada: a de um celular. */
const LARGURA = 390;

/**
 * "A CARA DO SEU SITE": três versões do site dele, com o nome e as fotos dele.
 * Tocar em uma troca o site no outro celular, pelo mesmo caminho da foto e do
 * preço. A miniatura é a página de verdade, parada: o servidor a manda pronta
 * e nenhum programa roda nela, então as três pesam menos que um site vivo.
 */
export function Cara({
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
  const { cara } = config;
  const { paginaCara } = ambientacao;
  if (!cara || !paginaCara) return null;
  const noAr = site.cara ?? 0;

  return (
    <section aria-label={f.cara}>
      <h2 className="apx-h2">{f.cara}</h2>
      <p className="apx-det">{f.caraDica}</p>
      <ul className="apx-caras">
        {cara.versoes.map((_, versao) => {
          const nome = f.versaoN.replace("{n}", String(versao + 1));
          return (
            <li key={versao}>
              <button
                type="button"
                aria-pressed={versao === noAr}
                onClick={() => versao !== noAr && void mandar("cara", { versao })}
              >
                <Miniatura endereco={`${paginaCara}${versao}`} canal={canal} config={config} site={site} />
                <b>{nome}</b>
                <small>{versao === noAr ? f.noSite : f.usarVersao}</small>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Miniatura({
  endereco,
  canal,
  config,
  site,
}: {
  endereco: string;
  canal: CanalSimulacao;
  config: ConfigSite;
  site: EstadoSite;
}) {
  const caixa = useRef<HTMLSpanElement>(null);
  const quadro = useRef<HTMLIFrameElement>(null);
  const [escala, setEscala] = useState(0);
  const [pronta, setPronta] = useState(false);
  // Os itens novos que a página já tinha quando a miniatura foi montada.
  const [pintado] = useState(() => ({ novos: site.novos }));

  useEffect(() => {
    const el = caixa.current!;
    const medir = () => setEscala(el.offsetWidth / LARGURA);
    medir();
    const olho = new ResizeObserver(medir);
    olho.observe(el);
    return () => olho.disconnect();
  }, []);

  // A foto que ele acabou de tirar só se lê com o segredo: quem a põe é o painel.
  const trocas = useMemo(() => fotosNaPagina(config, site, pintado), [config, site, pintado]);
  useEffect(() => {
    if (!pronta) return;
    let vale = true;
    void Promise.all(trocas.map(async ({ slot, arquivo }) => [slot, await canal.arquivos.abrir(arquivo)] as const)).then(
      (urls) => vale && porFotos(quadro.current?.contentDocument, new Map(urls)),
    );
    return () => {
      vale = false;
    };
  }, [pronta, trocas, canal]);

  return (
    <span ref={caixa} className="apx-cara-tela" data-pronta={pronta ? "" : undefined}>
      {escala > 0 && (
        <iframe
          ref={quadro}
          src={endereco}
          title=""
          aria-hidden
          tabIndex={-1}
          // Sem `allow-scripts`: é uma página parada. A mesma origem é pelas fontes.
          sandbox="allow-same-origin"
          style={{ transform: `scale(${escala})` }}
          onLoad={() => setPronta(true)}
        />
      )}
    </span>
  );
}

const ORIGINAL = "data-ap-original";

/** Troca as fotos dentro da miniatura, e devolve a original quando ele volta atrás. */
function porFotos(doc: Document | null | undefined, urls: ReadonlyMap<string, string | undefined>): void {
  doc?.querySelectorAll<HTMLImageElement>('img[data-demo-slot^="imagens."]').forEach((img) => {
    const nova = urls.get(img.dataset.demoSlot!.slice("imagens.".length));
    const original = img.getAttribute(ORIGINAL);
    if (nova) {
      if (original === null) img.setAttribute(ORIGINAL, img.getAttribute("src") ?? "");
      img.removeAttribute("srcset");
      img.src = nova;
    } else if (original !== null) {
      img.src = original;
      img.removeAttribute(ORIGINAL);
    }
  });
}
