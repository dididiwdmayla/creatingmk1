/**
 * As palavras do pedido de horário: opções, rótulos e a mensagem que abre no
 * WhatsApp. São cromo (não têm slot no editor), por isso saem no idioma da
 * demo, pela raiz do BCP-47, como em lib/demos/microcopy.ts.
 *
 * A mensagem só diz o que a pessoa tocou. Preço nunca entra: ele depende do
 * porte e da pelagem, e a página não faz essa conta.
 */
export const BICHOS = ["cachorro", "gato"] as const;
export const PORTES = ["pequeno", "medio", "grande"] as const;
export type Bicho = (typeof BICHOS)[number];
export type Porte = (typeof PORTES)[number];

export interface EscolhaDoPet {
  bicho?: Bicho;
  porte?: Porte;
  /** Nomes dos serviços, como estão no catálogo. */
  servicos: readonly string[];
}

export interface FrasesDoPet {
  bicho: Record<Bicho, string>;
  porte: Record<Porte, string>;
  quemVem: string;
  qualPorte: string;
  qualServico: string;
  suaMensagem: string;
  /** O rótulo no lugar de `suaMensagem` quando se agenda pelo site. */
  seuPedido: string;
  /** Legendas do par de fotos da abertura da `visita`. */
  banho: string;
  tosa: string;
  /** Botão quando o único canal é o telefone. */
  ligar: string;
  /** "Para um cachorro de porte médio"; vazio quando nada foi escolhido. */
  para: (e: Pick<EscolhaDoPet, "bicho" | "porte">) => string;
  mensagem: (e: EscolhaDoPet) => string;
  /** O que foi tocado, sem frase de mensagem. Vazio enquanto não há nada. */
  resumo: (e: EscolhaDoPet) => string;
}

/** "Banho e tosa" → "banho e tosa"; "SPA" continua "SPA". */
function noMeio(nome: string): string {
  const limpo = nome.trim();
  return limpo.length > 1 && limpo[1] === limpo[1].toLocaleUpperCase() && limpo[1] !== limpo[1].toLocaleLowerCase()
    ? limpo
    : limpo.charAt(0).toLocaleLowerCase() + limpo.slice(1);
}

/** "banho e patas e unhas" confunde: nome que já tem "e" passa a lista para "+". */
function lista(nomes: readonly string[], e: string, minusculas = true): string {
  const itens = nomes.map((n) => (minusculas ? noMeio(n) : n.trim())).filter(Boolean);
  if (itens.length > 1 && itens.some((n) => n.includes(` ${e} `))) return itens.join(" + ");
  return itens.length < 2 ? (itens[0] ?? "") : `${itens.slice(0, -1).join(", ")} ${e} ${itens.at(-1)}`;
}

const maiuscula = (texto: string) => texto.charAt(0).toLocaleUpperCase() + texto.slice(1);

/** Monta `para`, `mensagem` e `resumo` a partir de como a língua diz o bicho e a frase. */
function comFrase(
  base: Omit<FrasesDoPet, "para" | "mensagem" | "resumo">,
  e: string,
  alvo: (e: Pick<EscolhaDoPet, "bicho" | "porte">) => string,
  frase: (servicos: string, alvo: string) => string,
  minusculas = true,
): FrasesDoPet {
  const dizer = (x: Pick<EscolhaDoPet, "bicho" | "porte">) => (x.bicho || x.porte ? alvo(x) : "");
  return {
    ...base,
    para: (x) => maiuscula(dizer(x)),
    mensagem: (x) => frase(lista(x.servicos, e, minusculas), dizer(x) && ` ${dizer(x)}`),
    resumo: (x) => maiuscula([lista(x.servicos, e, minusculas), dizer(x)].filter(Boolean).join(" ")),
  };
}

const FRASES: Record<string, FrasesDoPet> = {
  pt: comFrase(
    {
      bicho: { cachorro: "Cachorro", gato: "Gato" },
      porte: { pequeno: "Pequeno", medio: "Médio", grande: "Grande" },
      quemVem: "Quem vem?",
      qualPorte: "Qual o porte?",
      qualServico: "Qual serviço?",
      suaMensagem: "Sua mensagem",
      seuPedido: "Seu pedido",
      banho: "Banho",
      tosa: "Tosa",
      ligar: "Ligar para marcar",
    },
    "e",
    ({ bicho, porte }) =>
      `para um ${bicho ?? "bicho"}${porte ? ` de porte ${{ pequeno: "pequeno", medio: "médio", grande: "grande" }[porte]}` : ""}`,
    (s, alvo) => `Oi! Queria marcar ${s || "um horário"}${alvo}.`,
  ),
  en: comFrase(
    {
      bicho: { cachorro: "Dog", gato: "Cat" },
      porte: { pequeno: "Small", medio: "Medium", grande: "Large" },
      quemVem: "Who is coming?",
      qualPorte: "What size?",
      qualServico: "Which service?",
      suaMensagem: "Your message",
      seuPedido: "Your request",
      banho: "Bath",
      tosa: "Haircut",
      ligar: "Call to book",
    },
    "and",
    ({ bicho, porte }) =>
      `for a ${porte ? `${{ pequeno: "small", medio: "medium-sized", grande: "large" }[porte]} ` : ""}${bicho ? { cachorro: "dog", gato: "cat" }[bicho] : "pet"}`,
    (s, alvo) => `Hi! I'd like to book ${s || "an appointment"}${alvo}.`,
  ),
  es: comFrase(
    {
      bicho: { cachorro: "Perro", gato: "Gato" },
      porte: { pequeno: "Pequeño", medio: "Mediano", grande: "Grande" },
      quemVem: "¿Quién viene?",
      qualPorte: "¿Qué tamaño?",
      qualServico: "¿Qué servicio?",
      suaMensagem: "Tu mensaje",
      seuPedido: "Tu pedido",
      banho: "Baño",
      tosa: "Corte",
      ligar: "Llamar para reservar",
    },
    "y",
    ({ bicho, porte }) =>
      `para ${bicho ? { cachorro: "un perro", gato: "un gato" }[bicho] : "una mascota"}${porte ? ` de tamaño ${{ pequeno: "pequeño", medio: "mediano", grande: "grande" }[porte]}` : ""}`,
    (s, alvo) => `¡Hola! Quería reservar ${s || "un horario"}${alvo}.`,
  ),
  fr: comFrase(
    {
      bicho: { cachorro: "Chien", gato: "Chat" },
      porte: { pequeno: "Petit", medio: "Moyen", grande: "Grand" },
      quemVem: "Qui vient ?",
      qualPorte: "Quelle taille ?",
      qualServico: "Quel service ?",
      suaMensagem: "Votre message",
      seuPedido: "Votre demande",
      banho: "Bain",
      tosa: "Coupe",
      ligar: "Appeler pour réserver",
    },
    "et",
    ({ bicho, porte }) =>
      `pour ${bicho ? { cachorro: "un chien", gato: "un chat" }[bicho] : "un animal"}${porte ? ` de ${{ pequeno: "petite taille", medio: "taille moyenne", grande: "grande taille" }[porte]}` : ""}`,
    (s, alvo) => `Bonjour ! Je voudrais réserver ${s || "un créneau"}${alvo}.`,
  ),
  de: comFrase(
    {
      bicho: { cachorro: "Hund", gato: "Katze" },
      porte: { pequeno: "Klein", medio: "Mittel", grande: "Groß" },
      quemVem: "Wer kommt?",
      qualPorte: "Welche Größe?",
      qualServico: "Welche Leistung?",
      suaMensagem: "Ihre Nachricht",
      seuPedido: "Ihre Anfrage",
      banho: "Bad",
      tosa: "Schnitt",
      ligar: "Anrufen und buchen",
    },
    "und",
    ({ bicho, porte }) => {
      const [artigo, fim, nome] = bicho === "gato" ? ["eine", "e", "Katze"] : bicho ? ["einen", "en", "Hund"] : ["ein", "es", "Tier"];
      return `für ${artigo} ${porte ? `${{ pequeno: "klein", medio: "mittelgroß", grande: "groß" }[porte]}${fim} ` : ""}${nome}`;
    },
    (s, alvo) => `Hallo! Ich möchte ${s || "einen Termin"}${alvo} buchen.`,
    false,
  ),
  it: comFrase(
    {
      bicho: { cachorro: "Cane", gato: "Gatto" },
      porte: { pequeno: "Piccola", medio: "Media", grande: "Grande" },
      quemVem: "Chi viene?",
      qualPorte: "Che taglia?",
      qualServico: "Quale servizio?",
      suaMensagem: "Il tuo messaggio",
      seuPedido: "La tua richiesta",
      banho: "Bagno",
      tosa: "Tosatura",
      ligar: "Chiama per prenotare",
    },
    "e",
    ({ bicho, porte }) =>
      `per un ${bicho ? { cachorro: "cane", gato: "gatto" }[bicho] : "animale"}${porte ? ` di taglia ${{ pequeno: "piccola", medio: "media", grande: "grande" }[porte]}` : ""}`,
    (s, alvo) => `Ciao! Vorrei prenotare ${s || "un appuntamento"}${alvo}.`,
  ),
  nl: comFrase(
    {
      bicho: { cachorro: "Hond", gato: "Kat" },
      porte: { pequeno: "Klein", medio: "Middelgroot", grande: "Groot" },
      quemVem: "Wie komt er?",
      qualPorte: "Welk formaat?",
      qualServico: "Welke behandeling?",
      suaMensagem: "Je bericht",
      seuPedido: "Je aanvraag",
      banho: "Wassen",
      tosa: "Knippen",
      ligar: "Bel voor een afspraak",
    },
    "en",
    ({ bicho, porte }) =>
      `voor een ${porte ? `${{ pequeno: "kleine", medio: "middelgrote", grande: "grote" }[porte]} ` : ""}${bicho ? { cachorro: "hond", gato: "kat" }[bicho] : "huisdier"}`,
    (s, alvo) => `Hallo! Ik wil graag ${s || "een afspraak"} boeken${alvo}.`,
  ),
};

export function frasesDoPet(idioma: string | undefined): FrasesDoPet {
  return FRASES[(idioma ?? "pt").split("-")[0].toLowerCase()] ?? FRASES.pt;
}
