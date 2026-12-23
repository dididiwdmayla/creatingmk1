import { nomeDaAvulsa } from "@/lib/demos/avulsas/identidade";
import { idiomaEfetivoAvulsa, moedaDaAvulsa } from "@/lib/demos/avulsas/idioma";
import { getDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { dadosEfetivos } from "@/lib/demos/fonte";
import { idiomaEfetivoDemo } from "@/lib/demos/idioma";
import { microcopiaSimulacao } from "@/lib/demos/microcopy";
import { moedaDaDemo } from "@/lib/demos/moeda";
import { getSkin } from "@/lib/demos/registry";
import type { LeadDemo } from "@/lib/demos/types";
import { NotFoundError } from "@/lib/errors";
import type { AppDb } from "@/lib/firestore-like";
import { getLead } from "@/lib/leads/repo";
import type { Lead } from "@/lib/leads/types";

import { montarConfigSessao } from "../config";
import type { ConfigSessao } from "../tipos";

/** A demo salva por trás de um id, nas duas famílias. Só Firestore. */
export interface DemoDaApresentacao {
  id: string;
  avulsa: boolean;
  demo: LeadDemo;
  lead?: Lead;
  idioma: string;
  moeda: string;
  nome: string;
}

export async function carregarDemo(
  db: AppDb,
  id: string,
  avulsa: boolean,
): Promise<DemoDaApresentacao | undefined> {
  if (avulsa) {
    const registro = await getDemoAvulsa(db, id);
    if (!registro) return undefined;
    return {
      id,
      avulsa,
      demo: registro.demo,
      idioma: idiomaEfetivoAvulsa(registro),
      moeda: moedaDaAvulsa(registro),
      nome: nomeDaAvulsa(registro),
    };
  }
  const lead = await getLead(db, id);
  if (!lead?.demo) return undefined;
  return {
    id,
    avulsa,
    demo: lead.demo,
    lead,
    idioma: idiomaEfetivoDemo(lead),
    moeda: moedaDaDemo(lead),
    nome: lead.nome,
  };
}

/**
 * Tudo o que a sessão congela ao abrir: serviços, profissionais, grade de
 * horários e fuso. Editar a demo depois não mexe numa apresentação em
 * curso; vale na próxima.
 *
 * O fuso é o do lead (o Google o informa). Sem ele, o do aparelho de quem
 * apresenta: a apresentação é presencial, os dois estão no mesmo lugar.
 */
export async function configDaDemo(
  db: AppDb,
  { demoId, avulsa, offsetAparelho }: { demoId: string; avulsa: boolean; offsetAparelho: number },
): Promise<ConfigSessao> {
  const registro = await carregarDemo(db, demoId, avulsa);
  const skin = registro && getSkin(registro.demo.skinId);
  if (!registro || !skin) throw new NotFoundError(`Demo "${demoId}" não encontrada.`);

  const { demo, lead } = registro;
  const { idioma, moeda } = skin.localeFixo ?? registro;
  const textos = microcopiaSimulacao(idioma);
  const data = dadosEfetivos(skin, demo, lead);
  return montarConfigSessao({
    nicho: skin.nicho,
    data,
    idioma,
    moeda,
    simulacao: demo.simulacao,
    faixasReais: lead?.horarios?.faixas,
    offsetMin: lead?.horarios?.utcOffsetMinutes ?? offsetAparelho,
    generico: textos.atendimento,
    cliente: textos.clienteTeste,
    palavras: { hoje: textos.hoje, amanha: textos.amanha },
    negocio: data.nome || registro.nome,
    semPreco: skin.semPreco,
    restrito: !!skin.regrasTexto?.length,
  });
}
