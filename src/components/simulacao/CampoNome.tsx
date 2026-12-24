"use client";

import { useId, useRef, useState, type ReactNode } from "react";

import { nomeDoCliente } from "@/lib/simulacao/clientes";
import { falasDe } from "@/lib/simulacao/falas";
import { MAX_NOME_CLIENTE, nomeDigitado } from "@/lib/simulacao/nome";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

/**
 * "Seu nome completo", igual em toda folha do cliente. Quem já disse não
 * digita de novo: o campo vem preenchido. `conferir` é chamado no toque de
 * enviar; faltando o nome, leva a pessoa até o campo e diz o que falta.
 */
export function useNome(estado: EstadoApresentacao, idioma: string) {
  const pede = !!estado.config.agendamento?.pedirNome;
  const conhecido = nomeDoCliente(estado);
  const [digitado, setDigitado] = useState<string>();
  const [faltou, setFaltou] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const nome = digitado ?? conhecido ?? "";
  const limpo = nomeDigitado(nome);
  const f = falasDe(idioma).ges;

  const campo: ReactNode = pede ? (
    <CampoTexto
      ref={ref}
      rotulo={f.nome}
      dica={f.nomeDica}
      valor={nome}
      erro={faltou && !limpo ? f.nomeFalta : undefined}
      aoMudar={setDigitado}
    />
  ) : null;

  return {
    campo,
    /** Ainda precisa ser perguntado? */
    falta: pede && !conhecido,
    conferir(): boolean {
      if (!pede || limpo) return true;
      setFaltou(true);
      ref.current?.focus();
      return false;
    },
    dados: pede && limpo ? { nome: limpo } : {},
  };
}

export function CampoTexto({
  ref,
  rotulo,
  dica,
  valor,
  erro,
  busca,
  aoMudar,
}: {
  ref?: React.Ref<HTMLInputElement>;
  rotulo: string;
  dica?: string;
  valor: string;
  erro?: string;
  busca?: boolean;
  aoMudar(valor: string): void;
}) {
  const id = useId();
  return (
    <div className="apx-secao">
      <label className="apx-rotulo apx-bloco" htmlFor={id}>
        {rotulo}
      </label>
      <input
        ref={ref}
        id={id}
        className="apx-campo"
        type={busca ? "search" : "text"}
        value={valor}
        maxLength={MAX_NOME_CLIENTE}
        placeholder={dica}
        autoComplete={busca ? "off" : "name"}
        autoCapitalize="words"
        enterKeyHint="done"
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${id}e` : undefined}
        onChange={(e) => aoMudar(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {erro && (
        <p id={`${id}e`} className="apx-erro" role="alert">
          {erro}
        </p>
      )}
    </div>
  );
}
