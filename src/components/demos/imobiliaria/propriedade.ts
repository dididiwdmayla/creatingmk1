import { formatarValorMoeda, migrarPrecoServico } from "@/lib/demos/precos";
import type { DemoServico } from "@/lib/demos/types";

/**
 * Como a imobiliária lê um imóvel. `DemoServico` só tem nome, preço e
 * descrição, então a ficha inteira mora na `descricao`, no formato
 * "Selo • especificações", com as especificações separadas por "·":
 *
 *   "Casa à venda • 3 quartos · 2 vagas · 180 m² · quintal"
 *   "Apartamento para alugar • 2 quartos · 1 vaga · 68 m²"
 *
 * O formato está em demos salvas, e por isso só CRESCE. "Casa • 4 suítes ·
 * 420 m² · piscina", de antes da venda e do aluguel, segue lido certo: a
 * página só não diz qual dos dois é. O que não couber em quartos, vagas ou
 * área continua aparecendo como foi escrito. As palavras valem nos sete
 * idiomas da demo, porque a descrição é conteúdo e é traduzida.
 */
export type Negocio = "venda" | "aluguel";

/** Um número da ficha e a palavra dele, como o operador escreveu: "3" + "quartos". */
export interface Fato {
  numero: string;
  rotulo: string;
}

export interface Imovel {
  /** O selo como foi escrito: "Casa à venda". */
  selo?: string;
  /** O selo sem a venda ou o aluguel: "Casa". */
  tipo?: string;
  /** Vazio quando a ficha não diz; os dois quando ela diz os dois. */
  negocios: Negocio[];
  quartos?: Fato;
  vagas?: Fato;
  area?: Fato;
  extras: string[];
}

const PREPOSICAO = "(?:(?:para|pra|à|a|ao|for|to|en|in|zu|zur|zum|te|da|di)\\s+)?";
const ALUGUEL = `(?:alug\\p{L}*(?:-se)?|loca[çc][ãa]o|rent\\p{L}*|let|alquil\\p{L}*|arriend\\p{L}*|arrend\\p{L}*|location|louer|miet\\p{L}*|vermiet\\p{L}*|affitt\\p{L}*|huur)`;
const VENDA = `(?:venda|vender|vende-se|compr\\p{L}*|sale|buy|venta|vente|vendre|kauf\\p{L}*|verkauf\\p{L}*|vendita|koop)`;
const palavra = (alvo: string) => new RegExp(`(?<!\\p{L})${PREPOSICAO}${alvo}(?!\\p{L})`, "iu");
const RE_ALUGUEL = palavra(ALUGUEL);
const RE_VENDA = palavra(VENDA);

const QUARTOS = /^(?:quartos?|dormit[óo]rios?|dorms?|bed\p{L}*|habitaci[óo]n\p{L}*|chambres?|(?:schlaf)?zimmer|camer[ae]|(?:slaap)?kamers?)(?!\p{L})/iu;
const SUITES = /^(?:su[íi]tes?|suiten?)(?!\p{L})/iu;
const VAGAS = /^(?:vagas?|garage\p{L}*|parking\p{L}*|car(?!\p{L})|plazas?|cocheras?|places?|stellpl\p{L}*|posti?(?!\p{L})|parkeer\p{L}*)/iu;
const AREA = /^(?:m²|m2|ha|hectares?|alqueires?|sq|ft)(?!\p{L})/iu;

const limpo = (s: string | undefined) => s?.trim() || undefined;

export function lerImovel(descricao: string | undefined): Imovel {
  const texto = descricao?.trim() ?? "";
  const corte = texto.indexOf("•");
  const selo = corte === -1 ? undefined : limpo(texto.slice(0, corte));
  const partes = (corte === -1 ? texto : texto.slice(corte + 1))
    .split(/\s*[·|]\s*|,\s+(?=\d)/)
    .map((p) => p.trim())
    .filter(Boolean);

  const imovel: Imovel = { selo, negocios: [], extras: [] };
  const anotar = (onde: string) => {
    if (RE_VENDA.test(onde) && !imovel.negocios.includes("venda")) imovel.negocios.push("venda");
    if (RE_ALUGUEL.test(onde) && !imovel.negocios.includes("aluguel")) imovel.negocios.push("aluguel");
  };
  if (selo) {
    anotar(selo);
    const achados = [selo.search(RE_VENDA), selo.search(RE_ALUGUEL)].filter((i) => i >= 0);
    imovel.tipo = limpo(selo.slice(0, achados.length > 0 ? Math.min(...achados) : undefined).replace(/[\s,–-]+$/, ""));
  }

  const suites: { fato: Fato; i: number }[] = [];
  for (const parte of partes) {
    const [, numero, resto] = /^(\d[\d.,]*)\s*(.*)$/.exec(parte) ?? [];
    const fato = numero && resto ? { numero, rotulo: resto } : undefined;
    if (fato && !imovel.quartos && QUARTOS.test(resto)) imovel.quartos = fato;
    else if (fato && !imovel.vagas && VAGAS.test(resto)) imovel.vagas = fato;
    else if (fato && !imovel.area && AREA.test(resto)) imovel.area = fato;
    else {
      if (fato && SUITES.test(resto)) suites.push({ fato, i: imovel.extras.length });
      if (!selo) anotar(parte);
      imovel.extras.push(parte);
    }
  }
  // "4 suítes" sem dizer quantos quartos: as suítes SÃO os quartos.
  if (!imovel.quartos && suites.length > 0) {
    imovel.quartos = suites[0].fato;
    imovel.extras.splice(suites[0].i, 1);
  }
  return imovel;
}

export interface PrecoDoImovel {
  /** "A partir de"; sozinho, sem `valor`, é o preço em palavras ("Sob consulta"). */
  prefixo?: string;
  valor?: string;
  /** "/mês". */
  sufixo?: string;
  /** O número por trás de `valor`, para pôr em ordem e achar o menor. */
  numero?: number;
}

/**
 * Preço do imóvel: valor redondo sai sem centavos ("R$ 499.000"). `porMes` é o
 * sufixo que o aluguel ganha quando quem escreveu o preço não pôs um.
 */
export function precoDoImovel(
  servico: Pick<DemoServico, "nome" | "preco" | "precoPrefixo" | "precoValor">,
  idioma: string | undefined,
  moeda: string | undefined,
  porMes?: string,
): PrecoDoImovel {
  const { precoPrefixo, precoValor } = migrarPrecoServico(servico);
  const escrito = limpo(precoPrefixo);
  if (precoValor === undefined) return { prefixo: escrito };
  // "R$ 1.999/mês" digitado como texto: o que sobrou do número é sufixo.
  const proprio = escrito?.startsWith("/") ? escrito : undefined;
  return {
    prefixo: proprio ? undefined : escrito,
    valor: valorRedondo(precoValor, idioma, moeda),
    sufixo: proprio ?? porMes,
    numero: precoValor,
  };
}

export function valorRedondo(valor: number, idioma: string | undefined, moeda: string | undefined): string {
  const inteiro = formatarValorMoeda(valor, idioma, moeda);
  return Number.isInteger(valor) ? inteiro.replace(/[.,]00(?!\d)/, "") : inteiro;
}

const FEMININOS =
  /^(?:casa|cobertura|sala|loja|ch[áa]cara|kitnet|kitinete|quitinete|fazenda|vaga|[áa]rea|garagem|mans[ãa]o|vila|ed[íi]cula|granja|est[âa]ncia|resid[êe]ncia|propriedade|suite|su[íi]te)(?!\p{L})/iu;

/** "a casa", "o apartamento": o artigo que a mensagem em português pede. */
export const artigoDoTipo = (tipo: string): "a" | "o" => (FEMININOS.test(tipo) ? "a" : "o");
