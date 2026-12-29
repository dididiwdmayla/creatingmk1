import { contatoDaPagina } from "@/lib/demos/agendaNaPagina";
import type { DemoData } from "@/lib/demos/types";
import type { FaixaHorario } from "@/lib/places/client";

import type { AparenciaSimulacao } from "./aparencia";
import { montarConfigSessao, type FonteSimulacao } from "./config";
import type { ConfigSessao, ModuloId } from "./tipos";

/**
 * A AGENDA DO SITE NA PÁGINA PÚBLICA. Sem sessão, sem painel e sem nada
 * gravado: a folha é a da apresentação, e quem fecha é a conversa de verdade.
 */

/** O que muda na folha quando não há sistema por trás dela. */
export interface SaidaPublica {
  por: "whatsapp" | "telefone";
  /** Só dígitos no WhatsApp; o que vai em `tel:` no telefone. */
  numero: string;
  /** O telefone como se lê. */
  mostrar?: string;
  /**
   * Sabemos quando o comércio abre? Só o horário real do lead ou o digitado:
   * o do ramo é suposição, e a um cliente de verdade não se oferece vaga suposta.
   */
  horas: boolean;
}

/** O que a página entrega à folha. Curto de propósito: vai no HTML. */
export interface DadosPublicos {
  idioma: string;
  negocio: string;
  aparencia: AparenciaSimulacao;
  saida: SaidaPublica;
  /** Sem fuso conhecido, a folha usa o do aparelho. */
  config: Omit<ConfigSessao, "agendaPor">;
  fuso: boolean;
  /** Os horários que a página já mostra: a camada some com o que passou. */
  aVista?: readonly number[];
}

/** Conversa, pagamento e lembretes não existem aqui; o resto é escolha e resumo. */
const SEM_SISTEMA: readonly ModuloId[] = ["agendamento", "pedido", "proposta", "triagem", "orcamento"];

/** O fuso do comércio: o que o Google informa, ou o de Brasília onde se cobra em real. */
export function fusoDoNegocio(doLead: number | undefined, moeda: string): number | undefined {
  return doLead ?? (moeda === "BRL" ? -180 : undefined);
}

/** `undefined`: esta página não tem o que abrir, e os botões seguem como sempre. */
export function dadosPublicos(
  fonte: Omit<FonteSimulacao, "offsetMin" | "cliente" | "palavras" | "generico" | "cara"> & {
    faixasReais?: readonly FaixaHorario[];
    fusoDoLead?: number;
    generico: string;
  },
  aparencia: AparenciaSimulacao,
): DadosPublicos | undefined {
  const { data, idioma, moeda } = fonte;
  const saida = saidaDa(data, !!fonte.faixasReais?.length || !!fonte.simulacao?.funcionamento);
  if (!saida) return undefined;
  const fuso = fusoDoNegocio(fonte.fusoDoLead, moeda);
  const tudo = montarConfigSessao({
    ...fonte,
    offsetMin: fuso ?? 0,
    cliente: "",
    palavras: { hoje: "", amanha: "" },
  });
  const modulos = tudo.modulos.filter((m) => SEM_SISTEMA.includes(m));
  if (modulos.length === 0) return undefined;
  const { agendamento, pedido, proposta, triagem, orcamento } = tudo;
  const base = agendamento!;
  return {
    idioma,
    negocio: fonte.negocio,
    aparencia,
    saida,
    fuso: fuso !== undefined,
    config: {
      modulos,
      agendamento: {
        vocabulario: base.vocabulario,
        itens: base.itens,
        profissionais: base.profissionais,
        duracaoMin: base.duracaoMin,
        faixas: saida.horas ? base.faixas : [],
        offsetMin: base.offsetMin,
        cliente: "",
        vazia: true,
        ...(base.pedirNome && { pedirNome: true as const }),
        ...(base.antecedenciaMin && { antecedenciaMin: base.antecedenciaMin }),
        ...(base.folgaMin && { folgaMin: base.folgaMin }),
      },
      ...(pedido && { pedido }),
      ...(proposta && { proposta }),
      ...(triagem && { triagem }),
      ...(orcamento && { orcamento }),
    },
  };
}

function saidaDa(data: Pick<DemoData, "whatsapp" | "telefone">, horas: boolean): SaidaPublica | undefined {
  const por = contatoDaPagina(data);
  if (por === "whatsapp") return { por, numero: data.whatsapp!.replace(/\D/g, ""), horas };
  if (por === "telefone") {
    const mostrar = data.telefone!.trim();
    return { por, numero: mostrar.replace(/[^\d+]/g, ""), mostrar, horas };
  }
  return undefined;
}
