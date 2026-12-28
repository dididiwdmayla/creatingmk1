import { nomesComAutomacao } from "@/lib/automacao/autor";
import { nomeUsuario } from "@/lib/contato-selo";
import { cidadeDoEndereco } from "@/lib/leads/cidade";
import { listLeads } from "@/lib/leads/repo";
import type { Lead, LeadStatus } from "@/lib/leads/types";
import type { AppDb } from "@/lib/firestore-like";
import { textoDeBusca } from "@/lib/texto";
import { listUsuarios } from "@/lib/usuarios";

import { nomeDaAvulsa } from "./identidade";
import type { Posicao, SinalMaps } from "./linkMaps";
import { listDemosAvulsas } from "./repo";

/**
 * "Este comércio já é nosso?", respondido SEM o Google: pelo nome (sem acento
 * e sem caixa) e pela distância quando o link trouxe posição. Roda antes da
 * reserva de cota, porque pagar para descobrir um lead que já está na base é
 * exatamente o que se quer evitar.
 */

/** O aviso "Já é lead", pronto para a tela. */
export interface LeadExistente {
  id: string;
  nome: string;
  status: LeadStatus;
  descartado: boolean;
  /** Quem contatou e quando (`seloContato`). Ausente = ninguém ainda. */
  contato?: { nome: string; em: string };
  /** Quantos OUTROS leads também servem para o que foi procurado. */
  outros: number;
}

export interface AvulsaExistente {
  id: string;
  nome: string;
  criadoPor?: string;
  criadoEm: string;
}

/** Do marcador do comércio ao mesmo comércio na base: a posição é a mesma, com folga de esquina. */
export const PERTO_EXATO_M = 300;
/** Do centro do mapa ao comércio: quem copiou o link podia estar olhando o bairro. */
export const PERTO_CENTRO_M = 5_000;
/** Colado no marcador, basta um nome conter o outro ("Barbearia do Zé - Sarandi"). */
const MESMA_PORTA_M = 50;

const AVULSAS_NO_AVISO = 3;

export function distanciaMetros(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

export function estaPerto(posicao: Posicao, ponto: { lat: number; lng: number }): boolean {
  return distanciaMetros(posicao, ponto) <= (posicao.exata ? PERTO_EXATO_M : PERTO_CENTRO_M);
}

const contem = (texto: string, trecho: string) => ` ${texto} `.includes(` ${trecho} `);

/**
 * O que foi procurado é este nome? A consulta pode ser só o nome, ou o nome
 * com o endereço ou a cidade atrás: aí o resto tem de bater com o endereço,
 * senão "Barbearia do Zé, Curitiba" acharia a de Sarandi.
 */
export function mesmoNome(consulta: string, nome: string, endereco: string | undefined): boolean {
  const alvo = textoDeBusca(nome);
  if (!alvo) return false;
  const procurado = textoDeBusca(consulta);
  if (procurado === alvo) return true;
  if (!procurado.startsWith(`${alvo} `) || !endereco) return false;

  const lugar = textoDeBusca(endereco);
  const resto = procurado.slice(alvo.length + 1).replace(/^(em|no|na|de|do|da) /, "");
  if (contem(lugar, resto)) return true;

  // Nome, vírgula e um endereço escrito de outro jeito: decide a cidade.
  const separado = [...consulta.matchAll(/,/g)].some(
    ({ index }) => textoDeBusca(consulta.slice(0, index)) === alvo,
  );
  // "Maringá - PR" → "maringa": a sigla do estado nem sempre vem.
  const cidade = textoDeBusca((cidadeDoEndereco(endereco).cidade ?? "").split(" - ")[0]);
  return separado && cidade !== "" && contem(resto, cidade);
}

function ehEsteLead(lead: Lead, sinal: SinalMaps): boolean {
  const { posicao } = sinal;
  if (posicao && lead.location) {
    const metros = distanciaMetros(posicao, lead.location);
    if (metros > (posicao.exata ? PERTO_EXATO_M : PERTO_CENTRO_M)) return false;
    if (posicao.exata && metros <= MESMA_PORTA_M) {
      const [a, b] = [textoDeBusca(lead.nome), textoDeBusca(sinal.consulta)];
      if (a && b && (contem(a, b) || contem(b, a))) return true;
    }
  }
  return mesmoNome(sinal.consulta, lead.nome, lead.endereco);
}

const AVANCO: Record<LeadStatus, number> = { novo: 0, contactado: 1, respondeu: 2, fechado: 3 };

export async function procurarNaBase(db: AppDb, sinal: SinalMaps): Promise<Lead[]> {
  const achados = (await listLeads(db)).filter((lead) => ehEsteLead(lead, sinal));
  // O mais adiantado primeiro: é o que muda a decisão de quem está montando.
  return achados.sort((a, b) => AVANCO[b.status] - AVANCO[a.status]);
}

/** Um só lead serve? Com vários e sem posição do comércio, não dá para jurar. */
export function duvidaEntre(leads: Lead[], sinal: SinalMaps): boolean {
  return leads.length > 1 && sinal.posicao?.exata !== true;
}

export async function descreverLead(
  db: AppDb,
  lead: Lead,
  outros = 0,
): Promise<LeadExistente> {
  const selo = lead.seloContato;
  const nomes = selo ? Object.fromEntries(nomesComAutomacao(await listUsuarios(db))) : {};
  return {
    id: lead.placeId,
    nome: lead.nome,
    status: lead.status,
    descartado: lead.descartado === true,
    ...(selo && { contato: { nome: nomeUsuario(nomes, selo.userId), em: selo.em } }),
    outros,
  };
}

/** Avulsas com este nome, mais novas primeiro. Só avisa: não impede nada. */
export async function avulsasComNome(
  db: AppDb,
  consulta: string,
  nomeAchado: string,
): Promise<AvulsaExistente[]> {
  const alvo = textoDeBusca(nomeAchado);
  const achadas = (await listDemosAvulsas(db))
    .map((avulsa) => ({ avulsa, nome: nomeDaAvulsa(avulsa) }))
    .filter(
      ({ avulsa, nome }) =>
        textoDeBusca(nome) === alvo || mesmoNome(consulta, nome, avulsa.demo.dados.cidade),
    )
    .slice(0, AVULSAS_NO_AVISO);
  if (achadas.length === 0) return [];
  const nomes = Object.fromEntries(nomesComAutomacao(await listUsuarios(db)));
  return achadas.map(({ avulsa, nome }) => ({
    id: avulsa.id,
    nome,
    ...(avulsa.criadoPor && { criadoPor: nomeUsuario(nomes, avulsa.criadoPor) }),
    criadoEm: avulsa.criadoEm,
  }));
}
