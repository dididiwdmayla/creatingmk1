"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import { Janela, type Ambientacao } from "../comum";
import { avisosDoSite } from "../FaixaDoSite";

/**
 * O alto da aba "Site": o site dele em miniatura, como está agora. Não é um
 * site encolhido de verdade (outro site vivo pesaria neste celular): são a
 * faixa, a foto de abertura e o nome. Tocar abre o site inteiro.
 */
export function Vitrine({
  estado,
  ambientacao,
  foto,
  agora,
  aoVerSite,
}: {
  estado: EstadoApresentacao;
  ambientacao: Ambientacao;
  foto: string | undefined;
  agora: number;
  /** Um celular só: o site está logo atrás do painel. */
  aoVerSite?(): void;
}) {
  const [vendo, setVendo] = useState(false);
  const { negocio, textos, idioma, paginaVer } = ambientacao;
  const f = falasDe(idioma).site;
  const [faixa] = avisosDoSite(estado, agora);
  const abrir = aoVerSite ?? (paginaVer ? () => setVendo(true) : undefined);

  return (
    <>
      <button type="button" className="apx-vitrine" disabled={!abrir} onClick={abrir}>
        <span className="apx-vitrine-tela">
          {/* eslint-disable-next-line @next/next/no-img-element -- foto da demo, ou a que o dono acabou de tirar */}
          {foto && <img src={foto} alt="" />}
          {faixa && <small>{faixa}</small>}
          <b>{negocio}</b>
        </span>
        {abrir && <span className="apx-vitrine-ver">{f.verComoCliente}</span>}
      </button>
      {vendo && paginaVer && (
        <Janela rotulo={negocio} aoFechar={() => setVendo(false)}>
          {(fechar) => (
            <div className="apx-tela apx-tela-sobe apx-olhar">
              <div className="apx-barra">
                <span className="apx-etiqueta">{textos.demonstracao}</span>
                <button type="button" className="apx-volta" onClick={fechar}>
                  {f.voltarAoPainel}
                </button>
              </div>
              <iframe src={paginaVer} title={negocio} />
            </div>
          )}
        </Janela>
      )}
    </>
  );
}
