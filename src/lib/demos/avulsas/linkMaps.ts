import { EntradaInvalidaError } from "@/lib/errors";

/**
 * Do que foi colado em "Buscar detalhes" até o que dá para procurar: o nome e,
 * se houver, a posição. Nada aqui custa: seguir o link curto é HTTP comum, sem
 * SKU. A chamada paga mora em `googleMaps.ts`, depois da reserva de cota.
 */

/**
 * Países em que o Google atende (a lista `supported_domains` dele). Fechada de
 * propósito: o servidor REQUISITA o que passar daqui, e um `endsWith` aceitaria
 * qualquer subdomínio.
 */
const FINAIS_GOOGLE =
  "com ad ae com.af com.ag al am co.ao com.ar as at com.au az ba com.bd be bf bg com.bh bi bj com.bn com.bo com.br bs bt co.bw by com.bz ca cd cf cg ch ci co.ck cl cm cn com.co co.cr com.cu cv com.cy cz de dj dk dm com.do dz com.ec ee com.eg es com.et fi com.fj fm fr ga ge gg com.gh com.gi gl gm gr com.gt gy com.hk hn hr ht hu co.id ie co.il im co.in iq is it je com.jm jo co.jp co.ke com.kh ki kg co.kr com.kw kz la com.lb li lk co.ls lt lu lv com.ly co.ma md me mg mk ml com.mm mn com.mt mu mv mw com.mx com.my co.mz com.na com.ng com.ni ne nl no com.np nr nu co.nz com.om com.pa com.pe com.pg com.ph com.pk pl pn com.pr ps pt com.py com.qa ro ru rw com.sa com.sb sc se com.sg sh si sk com.sl sn so sm sr st com.sv td tg co.th com.tj tl tm tn to com.tr tt com.tw co.tz com.ua co.ug co.uk com.uy co.uz com.vc co.ve co.vi com.vn vu ws rs co.za co.zm co.zw cat"
    .split(" ");

const HOSTS_GOOGLE: ReadonlySet<string> = new Set(
  FINAIS_GOOGLE.flatMap((final) => [
    `google.${final}`,
    `www.google.${final}`,
    `maps.google.${final}`,
  ]),
);

/** Só redirecionam: nunca trazem o nome no próprio endereço. */
const HOSTS_CURTOS: ReadonlySet<string> = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "g.co",
  "share.google",
]);

/** A tela de cookies da Europa, com o destino verdadeiro em `continue`. */
const HOST_CONSENTIMENTO = "consent.google.com";

const SALTOS_MAX = 6;
const ESPERA_MS = 8_000;

const COLE_OUTRO = "Cole um link do Google Maps, ou escreva o nome e a cidade.";
const SEM_NOME =
  "Esse link não diz qual é o comércio. Abra o comércio no Google Maps, toque em Compartilhar e copie o link de lá, ou escreva o nome e a cidade.";
const CURTO_FALHOU =
  "Não consegui abrir esse link curto. Tente de novo, ou escreva o nome e a cidade.";

export interface Posicao {
  lat: number;
  lng: number;
  /**
   * `true` = a posição do comércio (`!3d…!4d…`). `false` = o centro do mapa na
   * hora em que copiaram o link (`@lat,lng`), que pode estar a quilômetros.
   */
  exata: boolean;
}

export interface SinalMaps {
  /** O que vai para a busca: o nome, com endereço ou cidade quando vieram juntos. */
  consulta: string;
  posicao?: Posicao;
}

/** O link dentro do que foi colado. O "Compartilhar" do Android cola nome e link juntos. */
function acharLink(texto: string): string | undefined {
  const comProtocolo = texto.match(/[a-z][a-z0-9+.-]*:\/\/\S+/i)?.[0];
  if (comProtocolo) return comProtocolo;
  // "maps.app.goo.gl/abc", copiado sem o https.
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(texto) ? `https://${texto}` : undefined;
}

function conferirUrl(valor: string, base?: URL): URL {
  let url: URL;
  try {
    url = new URL(valor, base);
  } catch {
    throw new EntradaInvalidaError(COLE_OUTRO);
  }
  const host = url.hostname.toLowerCase();
  const conhecido =
    HOSTS_GOOGLE.has(host) || HOSTS_CURTOS.has(host) || host === HOST_CONSENTIMENTO;
  if (!conhecido || url.port || url.username || url.password) {
    throw new EntradaInvalidaError(`Esse link não é do Google Maps. ${COLE_OUTRO}`);
  }
  if (url.protocol !== "https:") {
    throw new EntradaInvalidaError("O link precisa começar com https://. Copie de novo do Google Maps.");
  }
  return url;
}

/** Ainda é um degrau, e não o endereço final com o nome? */
function ehDegrau(url: URL): boolean {
  // `google.com/share.google?q=<código>`: o `q` dali NÃO é nome de comércio.
  return HOSTS_CURTOS.has(url.hostname.toLowerCase()) || url.pathname === "/share.google";
}

/** Segue o link curto, conferindo cada endereço antes de requisitar. */
async function resolver(valor: string): Promise<URL> {
  let atual = conferirUrl(valor);
  for (let salto = 0; salto < SALTOS_MAX; salto += 1) {
    if (atual.hostname.toLowerCase() === HOST_CONSENTIMENTO) {
      const destino = atual.searchParams.get("continue");
      if (!destino) throw new EntradaInvalidaError(SEM_NOME);
      atual = conferirUrl(destino);
      continue;
    }
    if (!ehDegrau(atual)) return atual;
    let resposta: Response;
    try {
      resposta = await fetch(atual, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(ESPERA_MS),
      });
    } catch {
      throw new EntradaInvalidaError(CURTO_FALHOU);
    }
    const destino = resposta.headers.get("location");
    if (resposta.status < 300 || resposta.status >= 400 || !destino) {
      throw new EntradaInvalidaError(CURTO_FALHOU);
    }
    atual = conferirUrl(destino, atual);
  }
  throw new EntradaInvalidaError(CURTO_FALHOU);
}

function decodificar(texto: string): string {
  try {
    return decodeURIComponent(texto.replace(/\+/g, " "));
  } catch {
    return "";
  }
}

const COORDENADAS = /^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/;
const GRAUS = /\d\s*°/;

/** Nome de verdade: tem letra e não é posição, código do Google nem outro link. */
function nomeServe(nome: string): boolean {
  return (
    /\p{L}/u.test(nome) &&
    !COORDENADAS.test(nome) &&
    !GRAUS.test(nome) &&
    !/^(place_id:|cid:|0x|https?:)/i.test(nome)
  );
}

function posicaoDaUrl(url: URL): Posicao | undefined {
  // O link pode vir com o bloco `data=` escapado; a conferência é a mesma.
  const texto = decodificar(`${url.pathname}${url.search}`);
  const ler = (achado: RegExpMatchArray | null, exata: boolean): Posicao | undefined => {
    if (!achado) return undefined;
    const lat = Number(achado[1]);
    const lng = Number(achado[2]);
    // Fora da faixa, o Google recusaria a chamada inteira.
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng, exata } : undefined;
  };
  const numero = "(-?\\d+(?:\\.\\d+)?)";
  return (
    ler(texto.match(new RegExp(`!3d${numero}!4d${numero}`)), true) ??
    ler(texto.match(new RegExp(`@${numero},${numero}`)), false)
  );
}

function sinalDaUrl(url: URL): SinalMaps {
  const noCaminho = url.pathname.match(/\/maps\/(?:place|search)\/([^/@][^/]*)/)?.[1];
  const candidatos = [
    noCaminho && decodificar(noCaminho),
    url.searchParams.get("q"),
    url.searchParams.get("query"),
  ];
  const consulta = candidatos
    .map((nome) => (nome ?? "").replace(/\s+/g, " ").trim())
    .find(nomeServe);
  if (!consulta) throw new EntradaInvalidaError(SEM_NOME);
  const posicao = posicaoDaUrl(url);
  return { consulta, ...(posicao && { posicao }) };
}

/** Link do Google Maps ou nome e cidade digitados, os dois viram um sinal. */
export async function lerEntradaMaps(entrada: string): Promise<SinalMaps> {
  const texto = entrada.replace(/\s+/g, " ").trim();
  const link = acharLink(texto);
  if (link) return sinalDaUrl(await resolver(link));
  if (!nomeServe(texto)) throw new EntradaInvalidaError(COLE_OUTRO);
  // O Google recusa consulta gigante; o que passa disto é texto colado errado.
  return { consulta: texto.slice(0, 200) };
}
