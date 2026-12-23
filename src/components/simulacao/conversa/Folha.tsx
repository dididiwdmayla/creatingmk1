"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";

import { useCanal, type PropsFolha } from "../comum";
import { Conversa } from "./Conversa";
import { Perfil } from "./Perfil";
import { Aplicativo } from "./Topo";

/** O aplicativo no celular do cliente: abre já na conversa com o negócio. */
export function FolhaConversa({ canal, ambientacao, abertura, visivel, aoAbrir, aoFechar }: PropsFolha) {
  const { estado } = useCanal(canal);
  const [perfil, setPerfil] = useState(false);
  const { negocio, idioma } = estado.config.conversa!;
  const f = falasDe(idioma).app;
  // O que o botão do site já dizia fica escrito, esperando o toque em enviar.
  const inicial = "toque" in abertura ? abertura.toque.pronta : undefined;

  return (
    <Aplicativo nome={f.nome} demonstracao={ambientacao.textos.demonstracao}>
      {perfil ? (
        <Perfil
          canal={canal}
          ambientacao={ambientacao}
          aoVoltar={() => setPerfil(false)}
          aoSite={aoFechar}
        />
      ) : (
        <Conversa
          canal={canal}
          papel="cliente"
          ambientacao={ambientacao}
          contato={{ nome: negocio, foto: ambientacao.foto }}
          visivel={visivel}
          inicial={estado.modulos.conversa!.mensagens.length === 0 ? inicial : undefined}
          aoVoltar={aoFechar}
          aoAbrirPerfil={() => setPerfil(true)}
          aoAbrirAgenda={
            estado.modulos.agendamento && (() => aoAbrir("agendamento", { toque: { mensagem: "", entorno: "" } }))
          }
          aoAbrirModulo={(modulo, item) => {
            const mensagem = item === undefined ? "" : (estado.config.agendamento?.itens[item]?.nome ?? "");
            aoAbrir(modulo, { toque: { mensagem, entorno: "" } });
          }}
          aoPagar={(id) => aoAbrir("pagamento", { rever: id })}
        />
      )}
    </Aplicativo>
  );
}
