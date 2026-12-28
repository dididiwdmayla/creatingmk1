import { custoIncrementalUSD, reserveQuota, FIELD_MASKS, type UsageCounts } from "@/lib/costs";
import type { AppConfig } from "@/lib/config";
import { NotFoundError } from "@/lib/errors";
import type { AppDb } from "@/lib/firestore-like";
import { cidadeDoEndereco } from "@/lib/leads/cidade";
import { resumirHorarios } from "@/lib/leads/horarios";
import { handleInstagram } from "@/lib/leads/instagram";
import { getLead } from "@/lib/leads/repo";
import type { Lead } from "@/lib/leads/types";
import { PlacesError, requireApiKey } from "@/lib/places/client";
import { textoDeBusca } from "@/lib/texto";
import type { LimitesUsuario } from "@/lib/usuarios/types";

import {
  avulsasComNome,
  descreverLead,
  duvidaEntre,
  estaPerto,
  procurarNaBase,
  type AvulsaExistente,
  type LeadExistente,
} from "./jaExiste";
import { lerEntradaMaps, type SinalMaps } from "./linkMaps";

export const GOOGLE_MAPS_IMPORT_SKU = "textSearchEnterprise" as const;
export const GOOGLE_MAPS_IMPORT_CALLS = 1;

/** Raio da preferência de lugar: curto em volta do comércio, largo em volta do mapa. */
const RAIO_EXATO_M = 500;
const RAIO_CENTRO_M = 5_000;

export interface ImportacaoMaps {
  placeId: string;
  nome: string;
  endereco?: string;
  cidade?: string;
  pais?: string;
  telefone?: string;
  whatsapp?: string;
  horarios?: string;
  instagram?: string;
}

export interface ResultadoImportacao {
  identidade: ImportacaoMaps;
  /** "lead" = preenchido com o que já temos, sem chamada paga. */
  origem: "lead" | "google";
  /** Pode não ser o comércio procurado: a tela pede para conferir. */
  conferir: boolean;
  leadExistente: LeadExistente | null;
  avulsasExistentes: AvulsaExistente[];
}

interface GooglePlaceImportado {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  addressComponents?: Array<{ longText?: string; types?: string[] }>;
  location?: { latitude?: number; longitude?: number };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
}

function componente(place: GooglePlaceImportado, tipo: string): string | undefined {
  return place.addressComponents?.find((item) => item.types?.includes(tipo))?.longText;
}

function arroba(site: string | undefined): string | undefined {
  const usuario = handleInstagram(site)?.replace(/^@/, "");
  return usuario ? `@${usuario}` : undefined;
}

export function normalizarPlaceImportado(
  place: GooglePlaceImportado | undefined,
): ImportacaoMaps {
  if (!place?.id || !place.displayName?.text) {
    throw new NotFoundError(
      "O Google não achou esse comércio. Confira o link, ou escreva o nome e a cidade.",
    );
  }
  const telefone = place.nationalPhoneNumber || place.internationalPhoneNumber;
  return {
    placeId: place.id,
    nome: place.displayName.text,
    endereco: place.formattedAddress,
    cidade:
      componente(place, "locality") ||
      componente(place, "administrative_area_level_2") ||
      componente(place, "administrative_area_level_1"),
    pais: componente(place, "country"),
    telefone,
    whatsapp: place.internationalPhoneNumber || telefone,
    horarios: place.regularOpeningHours?.weekdayDescriptions?.join("\n"),
    instagram: arroba(place.websiteUri),
  };
}

/** O mesmo formulário, preenchido com o que o lead já tem. */
function identidadeDoLead(lead: Lead): ImportacaoMaps {
  const { cidade, pais } = cidadeDoEndereco(lead.endereco ?? "");
  const telefone = lead.detalhes?.telefone ?? lead.telefone;
  return {
    placeId: lead.placeId,
    nome: lead.nome,
    endereco: lead.endereco,
    cidade,
    pais,
    telefone,
    whatsapp: lead.detalhes?.telefoneIntl ?? lead.telefoneIntl ?? telefone,
    horarios: resumirHorarios(lead.horarios?.faixas ?? []) || undefined,
    instagram: arroba(lead.detalhes?.site ?? lead.siteUrl),
  };
}

const PALAVRAS_VAZIAS = new Set(["a", "o", "e", "de", "da", "do", "das", "dos", "em", "the"]);

function palavras(texto: string): Set<string> {
  return new Set(textoDeBusca(texto).split(" ").filter((p) => p && !PALAVRAS_VAZIAS.has(p)));
}

/** Metade das palavras (ou menos) em comum: provavelmente é outro comércio. */
export function nomeBemDiferente(procurado: string, achado: string): boolean {
  const [a, b] = [palavras(procurado), palavras(achado)];
  const menor = Math.min(a.size, b.size);
  if (menor === 0) return false;
  const comuns = [...b].filter((palavra) => a.has(palavra)).length;
  return comuns < menor && comuns / menor <= 0.5;
}

function precisaConferir(sinal: SinalMaps, place: GooglePlaceImportado): boolean {
  if (nomeBemDiferente(sinal.consulta, place.displayName?.text ?? "")) return true;
  const { latitude: lat, longitude: lng } = place.location ?? {};
  if (!sinal.posicao || lat === undefined || lng === undefined) return false;
  return !estaPerto(sinal.posicao, { lat, lng });
}

export function cotacaoImportacaoMaps(config: AppConfig, usage: UsageCounts) {
  const preco = {
    usdPer1000: config.precos.usdPor1000[GOOGLE_MAPS_IMPORT_SKU],
    freeQuota: config.precos.cotaGratis[GOOGLE_MAPS_IMPORT_SKU],
  };
  const usd = custoIncrementalUSD(usage[GOOGLE_MAPS_IMPORT_SKU], GOOGLE_MAPS_IMPORT_CALLS, preco);
  return { chamadas: GOOGLE_MAPS_IMPORT_CALLS, sku: GOOGLE_MAPS_IMPORT_SKU, custo: { usd, brl: usd * config.precos.usdBrl } };
}

/** O corpo da busca. `locationBias` recusa qualquer formato que não seja `{ circle }`. */
function corpoDaBusca({ consulta, posicao }: SinalMaps) {
  return {
    textQuery: consulta,
    languageCode: "pt-BR",
    pageSize: 1,
    ...(posicao && {
      locationBias: {
        circle: {
          center: { latitude: posicao.lat, longitude: posicao.lng },
          radius: posicao.exata ? RAIO_EXATO_M : RAIO_CENTRO_M,
        },
      },
    }),
  };
}

async function buscarNoGoogle(sinal: SinalMaps, chave: string): Promise<GooglePlaceImportado | undefined> {
  const resposta = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": chave,
      "X-Goog-FieldMask": FIELD_MASKS[GOOGLE_MAPS_IMPORT_SKU],
    },
    body: JSON.stringify(corpoDaBusca(sinal)),
  });
  if (!resposta.ok) throw new PlacesError(resposta.status, (await resposta.text()).slice(0, 2000));
  return ((await resposta.json()) as { places?: GooglePlaceImportado[] }).places?.[0];
}

export async function importarDoGoogleMaps(
  db: AppDb,
  entrada: string,
  caps: UsageCounts,
  usuario: { id: string; isAdmin: boolean; limites?: LimitesUsuario },
  /** "Buscar no Google mesmo assim": pula a procura na base. */
  { forcar = false }: { forcar?: boolean } = {},
): Promise<ResultadoImportacao> {
  // Seguir o link curto e procurar na base não custam nada. A única chamada
  // paga vem depois, sempre atrás da reserva atômica.
  const sinal = await lerEntradaMaps(entrada);

  const [achado, ...outros] = forcar ? [] : await procurarNaBase(db, sinal);
  if (achado) {
    const identidade = identidadeDoLead(achado);
    return {
      identidade,
      origem: "lead",
      conferir: duvidaEntre([achado, ...outros], sinal),
      leadExistente: await descreverLead(db, achado, outros.length),
      avulsasExistentes: await avulsasComNome(db, sinal.consulta, identidade.nome),
    };
  }

  // Antes da reserva: sem chave não há chamada, e cota gasta à toa não volta.
  const chave = requireApiKey();
  await reserveQuota(db, GOOGLE_MAPS_IMPORT_SKU, caps, undefined, {
    userId: usuario.id,
    isAdmin: usuario.isAdmin,
    userQuota: { tipo: "enriquecimentos", limites: usuario.limites },
  });
  const place = await buscarNoGoogle(sinal, chave);
  const identidade = normalizarPlaceImportado(place);
  const lead = await getLead(db, identidade.placeId);
  return {
    identidade,
    origem: "google",
    conferir: precisaConferir(sinal, place!),
    leadExistente: lead && lead.leadDeTeste !== true ? await descreverLead(db, lead) : null,
    avulsasExistentes: await avulsasComNome(db, sinal.consulta, identidade.nome),
  };
}
