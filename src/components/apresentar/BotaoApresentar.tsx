"use client";

import { useState } from "react";

import { Button } from "@/components/Button";

import { JanelaApresentar } from "./JanelaApresentar";

/**
 * O botão "Apresentar" da ficha, de /demos e do editor. Sem `className`, sai
 * como botão secundário; com ela, como link de texto das linhas de ação.
 */
export function BotaoApresentar({
  demoId,
  avulsa,
  nome,
  aviso,
  className,
  disabled,
  title,
}: {
  demoId: string;
  avulsa: boolean;
  nome: string;
  aviso?: string;
  className?: string;
  disabled?: boolean;
  title?: string;
}) {
  const [aberta, setAberta] = useState(false);
  const props = { type: "button" as const, disabled, title, onClick: () => setAberta(true) };
  return (
    <>
      {className ? (
        <button {...props} className={className}>
          Apresentar
        </button>
      ) : (
        <Button {...props} variant="secondary">
          Apresentar
        </Button>
      )}
      {aberta && (
        <JanelaApresentar
          demoId={demoId}
          avulsa={avulsa}
          nome={nome}
          aviso={aviso}
          aoFechar={() => setAberta(false)}
        />
      )}
    </>
  );
}
