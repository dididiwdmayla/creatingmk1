"use client";

import { useEffect, useState, type ComponentType } from "react";

import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { toqueDoLink } from "@/lib/demos/linkTocado";
import { avisarAgenda } from "@/lib/demos/sinalAgenda";
import { iniciarEstado } from "@/lib/simulacao/nucleo";
import type { DadosPublicos } from "@/lib/simulacao/publico";
import { criarCanalLocal, type CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { ModuloId } from "@/lib/simulacao/tipos";
import { moduloDoToque } from "@/lib/simulacao/toque";

import { FolhaAgendamento } from "../agendamento/Folha";
import { Ambiente } from "../Ambiente";
import { Janela, type Abertura, type Ambientacao, type PropsFolha } from "../comum";
import { FolhaOrcamento } from "../orcamento/Folha";
import { FolhaPedido } from "../pedido/Folha";
import { FolhaProposta } from "../proposta/Folha";
import { FolhaTriagem } from "../triagem/Folha";
import type { PropsCamadaPublica } from "./SobDemanda";

const FOLHAS: Partial<Record<ModuloId, ComponentType<PropsFolha>>> = {
  agendamento: FolhaAgendamento,
  pedido: FolhaPedido,
  proposta: FolhaProposta,
  triagem: FolhaTriagem,
  orcamento: FolhaOrcamento,
};

const UM_ANO_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * O canal da página: local, vazio e sem onde guardar. Nada do que a pessoa
 * escolhe ou escreve sai do aparelho, a não ser na mensagem que ela manda.
 */
function abrirCanal({ config, fuso }: DadosPublicos): CanalSimulacao {
  const agora = Date.now();
  // Sem o fuso do comércio, vale o de quem está olhando: é vizinho dele.
  const agenda = fuso ? config.agendamento! : { ...config.agendamento!, offsetMin: -new Date().getTimezoneOffset() };
  const inicial = iniciarEstado({ ...config, agendamento: agenda }, { agora, expiraEm: agora + UM_ANO_MS, semente: "" });
  return criarCanalLocal({ inicial, chave: "", ambiente: { agora: Date.now, guarda: undefined } }).cliente;
}

export default function CamadaPublica({ dados, link, aoFechar }: PropsCamadaPublica) {
  const [canal] = useState(() => abrirCanal(dados));
  const [pilha, setPilha] = useState<readonly { modulo: ModuloId; abertura: Abertura }[]>(() => {
    const toque = toqueDoLink(link);
    return [{ modulo: moduloDoToque(toque, dados.config.modulos, "site"), abertura: { toque } }];
  });
  useEffect(() => avisarAgenda("abriu"), []);

  const ambientacao: Ambientacao = {
    textos: microcopiaSimulacao(dados.idioma),
    idioma: dados.idioma,
    negocio: dados.negocio,
    aparencia: dados.aparencia,
    saida: dados.saida,
  };
  return (
    <Ambiente aparencia={dados.aparencia} classeDeFontes="">
      {pilha.map(({ modulo, abertura }, i) => {
        const Folha = FOLHAS[modulo];
        const naFrente = i === pilha.length - 1;
        return (
          Folha && (
            <Janela
              key={modulo}
              rotulo={dados.negocio}
              aoFechar={() => (i === 0 ? aoFechar() : setPilha((atual) => atual.slice(0, i)))}
            >
              {(fechar) => (
                <>
                  <div className="apx-veu" onClick={fechar} />
                  <Folha
                    canal={canal}
                    ambientacao={ambientacao}
                    abertura={abertura}
                    visivel={naFrente}
                    aoRegistrar={() => {}}
                    aoAbrir={(novo, comO) =>
                      setPilha((atual) =>
                        atual.some((f) => f.modulo === novo) ? atual : [...atual, { modulo: novo, abertura: comO }],
                      )
                    }
                    aoFechar={fechar}
                  />
                </>
              )}
            </Janela>
          )
        );
      })}
    </Ambiente>
  );
}
