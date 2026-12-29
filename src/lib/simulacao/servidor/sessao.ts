import { loadConfig } from "@/lib/config";
import { nomeDaAvulsa } from "@/lib/demos/avulsas/identidade";
import { idiomaEfetivoAvulsa, moedaDaAvulsa } from "@/lib/demos/avulsas/idioma";
import { getDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { dadosEfetivos } from "@/lib/demos/fonte";
import { idiomaEfetivoDemo } from "@/lib/demos/idioma";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { moedaDaDemo } from "@/lib/demos/moeda";
import { getSkin, getTheme } from "@/lib/demos/registry";
import type { LeadDemo } from "@/lib/demos/types";
import { NotFoundError } from "@/lib/errors";
import type { AppDb } from "@/lib/firestore-like";
import { getLead } from "@/lib/leads/repo";
import type { Lead } from "@/lib/leads/types";
import type { Usuario } from "@/lib/usuarios";
import { digitosTelefone } from "@/lib/wa";

import { montarConfigSessao } from "../config";
import type { ConfigSessao } from "../tipos";
import { versoesDoSite } from "../versoes";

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

/** Por que o WhatsApp de verdade não está disponível nesta demo, se não está. */
export type MotivoSemZap = "sem_numero" | "sem_conversa" | "numero_do_cliente";

const mesmoNumero = (a: string, b: string) => {
  const [curto, longo] = [digitosTelefone(a), digitosTelefone(b)].sort((x, y) => x.length - y.length);
  // Um lado pode vir sem o DDI.
  return curto.length >= 10 && longo.endsWith(curto);
};

/**
 * O número da apresentação, ou o motivo de não haver. Nunca o do cliente da
 * demo: a mensagem de um teste chegaria ao negócio de verdade.
 */
export async function numeroParaApresentar(
  db: AppDb,
  { demoId, avulsa }: { demoId: string; avulsa: boolean },
  usuario: Pick<Usuario, "numeroApresentacao">,
  config: ConfigSessao,
): Promise<{ numero: string } | { motivo: MotivoSemZap }> {
  const numero = usuario.numeroApresentacao;
  if (!config.modulos.includes("conversa")) return { motivo: "sem_conversa" };
  if (!numero) return { motivo: "sem_numero" };
  const registro = await carregarDemo(db, demoId, avulsa);
  const skin = registro && getSkin(registro.demo.skinId);
  const doCliente = [
    registro?.lead?.telefoneIntl,
    registro?.lead?.detalhes?.telefoneIntl,
    skin && dadosEfetivos(skin, registro.demo, registro.lead).whatsapp,
  ];
  return doCliente.some((n) => n && mesmoNumero(n, numero)) ? { motivo: "numero_do_cliente" } : { numero };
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
  const { composicao: regra } = await loadConfig(db);
  return montarConfigSessao({
    nicho: skin.nicho,
    skinId: skin.id,
    variante: getTheme(skin, demo.themeId).id,
    data,
    idioma,
    moeda,
    simulacao: demo.simulacao,
    agendaPor: demo.agendaPor,
    faixasReais: lead?.horarios?.faixas,
    offsetMin: lead?.horarios?.utcOffsetMinutes ?? offsetAparelho,
    generico: textos.atendimento,
    cliente: textos.clienteTeste,
    palavras: { hoje: textos.hoje, amanha: textos.amanha },
    negocio: data.nome || registro.nome,
    semPreco: skin.semPreco,
    restrito: !!skin.regrasTexto?.length,
    // Desligada em Config, o dono também não vê versões que a casa não usa.
    ...(regra.ligada && { cara: versoesDoSite({ id: demoId, skin, demo, data, direcaoPadrao: regra.direcao }) }),
  });
}
