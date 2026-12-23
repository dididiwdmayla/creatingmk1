"use client";

import { useState } from "react";

import { linkDoWhatsapp } from "../mensagem";

/**
 * Três períodos do dia e um botão: o escolhido vai escrito na mensagem. São
 * botões de rádio de verdade; sem JavaScript o link leva a mensagem geral.
 */
export function Escolha({
  titulo,
  opcoes,
  digitos,
  mensagem,
  cta,
}: {
  titulo: string;
  opcoes: { titulo: string; texto?: string }[];
  digitos: string;
  mensagem: string;
  cta?: string;
}) {
  const [escolhida, setEscolhida] = useState<number>();
  return (
    <div className="bb-escolha">
      <fieldset>
        <legend className="bb-so-leitor">{titulo}</legend>
        {opcoes.map((opcao, i) => (
          <label key={i} className="bb-opcao">
            <input type="radio" name="bb-escolha" value={i} checked={escolhida === i} onChange={() => setEscolhida(i)} />
            <span>
              <b data-demo-slot={`secoes.agendamentoRapido.itens.${i}.titulo`}>{opcao.titulo}</b>
              {opcao.texto && <small data-demo-slot={`secoes.agendamentoRapido.itens.${i}.texto`}>{opcao.texto}</small>}
            </span>
          </label>
        ))}
      </fieldset>
      {digitos && cta && (
        <a
          href={linkDoWhatsapp(digitos, mensagem, escolhida === undefined ? undefined : opcoes[escolhida]?.titulo)}
          data-demo-slot="secoes.agendamentoRapido.cta"
          className="bb-botao"
          target="_blank"
          rel="noopener noreferrer"
        >
          {cta}
        </a>
      )}
    </div>
  );
}
