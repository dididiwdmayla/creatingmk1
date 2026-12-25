import { IDIOMA_PADRAO } from "@/lib/idioma";

import { artigoDoTipo, type Imovel } from "./propriedade";

/**
 * As palavras que a skin escreve sozinha: os botões da busca, os títulos dos
 * grupos e as mensagens que o WhatsApp já abre prontas. Não são slot, então
 * valem nos sete idiomas da demo (ver lib/demos/microcopy.ts, a mesma regra).
 */
export interface TextosImobiliaria {
  comprar: string;
  alugar: string;
  paraComprar: string;
  paraAlugar: string;
  tipo: string;
  quartos: string;
  /** "2+ quartos": daqui para cima. */
  quartosOuMais: (n: number) => string;
  contagem: (n: number) => string;
  verTodos: string;
  aPartirDe: string;
  /** "2 de 5", na ficha que se folheia. */
  posicao: (i: number, total: number) => string;
  /** `que` já vem pronto de `descreverImovel`. */
  doImovel: (que: string, preco: string | undefined) => string;
  anunciar: (nome: string) => string;
  noLugar: (lugar: string) => string;
  procurar: (nome: string) => string;
}

const PT: TextosImobiliaria = {
  comprar: "Comprar",
  alugar: "Alugar",
  paraComprar: "Para comprar",
  paraAlugar: "Para alugar",
  tipo: "Tipo de imóvel",
  quartos: "Quartos",
  quartosOuMais: (n) => `${n}+ quartos`,
  contagem: (n) => (n === 1 ? "1 imóvel" : `${n} imóveis`),
  verTodos: "Ver todos",
  aPartirDe: "a partir de",
  posicao: (i, total) => `${i} de ${total}`,
  doImovel: (que, preco) => `Oi! Vi no site ${que}${preco ? `, ${preco}` : ""}. Ainda está disponível? Queria marcar uma visita.`,
  anunciar: (nome) => `Oi! Vi o site de ${nome} e quero anunciar um imóvel meu. Como funciona?`,
  noLugar: (lugar) => `Oi! Vi no site "${lugar}". O que vocês têm por lá?`,
  procurar: (nome) => `Oi! Vi o site de ${nome} e procuro um imóvel. Pode me ajudar?`,
};

const EN: TextosImobiliaria = {
  comprar: "Buy",
  alugar: "Rent",
  paraComprar: "For sale",
  paraAlugar: "For rent",
  tipo: "Property type",
  quartos: "Bedrooms",
  quartosOuMais: (n) => `${n}+ bedrooms`,
  contagem: (n) => (n === 1 ? "1 property" : `${n} properties`),
  verTodos: "Show all",
  aPartirDe: "from",
  posicao: (i, total) => `${i} of ${total}`,
  doImovel: (que, preco) => `Hi! I saw ${que} on your website${preco ? `, ${preco}` : ""}. Is it still available? I'd like to arrange a viewing.`,
  anunciar: (nome) => `Hi! I found ${nome} online and would like to list a property. How does it work?`,
  noLugar: (lugar) => `Hi! I saw "${lugar}" on your website. What do you have there?`,
  procurar: (nome) => `Hi! I found ${nome} online and I'm looking for a property. Can you help?`,
};

const ES: TextosImobiliaria = {
  comprar: "Comprar",
  alugar: "Alquilar",
  paraComprar: "En venta",
  paraAlugar: "En alquiler",
  tipo: "Tipo de propiedad",
  quartos: "Dormitorios",
  quartosOuMais: (n) => `${n}+ dormitorios`,
  contagem: (n) => (n === 1 ? "1 propiedad" : `${n} propiedades`),
  verTodos: "Ver todas",
  aPartirDe: "desde",
  posicao: (i, total) => `${i} de ${total}`,
  doImovel: (que, preco) => `¡Hola! Vi en el sitio ${que}${preco ? `, ${preco}` : ""}. ¿Sigue disponible? Quisiera agendar una visita.`,
  anunciar: (nome) => `¡Hola! Vi el sitio de ${nome} y quiero publicar una propiedad. ¿Cómo funciona?`,
  noLugar: (lugar) => `¡Hola! Vi en el sitio "${lugar}". ¿Qué tienen por ahí?`,
  procurar: (nome) => `¡Hola! Vi el sitio de ${nome} y busco una propiedad. ¿Me ayudan?`,
};

const FR: TextosImobiliaria = {
  comprar: "Acheter",
  alugar: "Louer",
  paraComprar: "À vendre",
  paraAlugar: "À louer",
  tipo: "Type de bien",
  quartos: "Chambres",
  quartosOuMais: (n) => `${n}+ chambres`,
  contagem: (n) => (n === 1 ? "1 bien" : `${n} biens`),
  verTodos: "Tout voir",
  aPartirDe: "dès",
  posicao: (i, total) => `${i} sur ${total}`,
  doImovel: (que, preco) => `Bonjour ! J'ai vu sur votre site ${que}${preco ? `, ${preco}` : ""}. Est-ce toujours disponible ? J'aimerais organiser une visite.`,
  anunciar: (nome) => `Bonjour ! J'ai vu le site de ${nome} et je souhaite proposer un bien. Comment ça marche ?`,
  noLugar: (lugar) => `Bonjour ! J'ai vu « ${lugar} » sur votre site. Qu'avez-vous par là ?`,
  procurar: (nome) => `Bonjour ! J'ai vu le site de ${nome} et je cherche un bien. Pouvez-vous m'aider ?`,
};

const DE: TextosImobiliaria = {
  comprar: "Kaufen",
  alugar: "Mieten",
  paraComprar: "Zum Kauf",
  paraAlugar: "Zur Miete",
  tipo: "Immobilientyp",
  quartos: "Zimmer",
  quartosOuMais: (n) => `${n}+ Zimmer`,
  contagem: (n) => (n === 1 ? "1 Immobilie" : `${n} Immobilien`),
  verTodos: "Alle zeigen",
  aPartirDe: "ab",
  posicao: (i, total) => `${i} von ${total}`,
  doImovel: (que, preco) => `Hallo! Ich habe auf Ihrer Website ${que} gesehen${preco ? `, ${preco}` : ""}. Ist das noch verfügbar? Ich würde gern einen Besichtigungstermin vereinbaren.`,
  anunciar: (nome) => `Hallo! Ich habe die Website von ${nome} gesehen und möchte eine Immobilie anbieten. Wie läuft das ab?`,
  noLugar: (lugar) => `Hallo! Ich habe auf Ihrer Website „${lugar}“ gesehen. Was haben Sie dort?`,
  procurar: (nome) => `Hallo! Ich habe die Website von ${nome} gesehen und suche eine Immobilie. Können Sie mir helfen?`,
};

const IT: TextosImobiliaria = {
  comprar: "Comprare",
  alugar: "Affittare",
  paraComprar: "In vendita",
  paraAlugar: "In affitto",
  tipo: "Tipo di immobile",
  quartos: "Camere",
  quartosOuMais: (n) => `${n}+ camere`,
  contagem: (n) => (n === 1 ? "1 immobile" : `${n} immobili`),
  verTodos: "Vedi tutti",
  aPartirDe: "da",
  posicao: (i, total) => `${i} di ${total}`,
  doImovel: (que, preco) => `Ciao! Ho visto sul sito ${que}${preco ? `, ${preco}` : ""}. È ancora disponibile? Vorrei fissare una visita.`,
  anunciar: (nome) => `Ciao! Ho visto il sito di ${nome} e vorrei proporre un immobile. Come funziona?`,
  noLugar: (lugar) => `Ciao! Ho visto sul sito "${lugar}". Che cosa avete in zona?`,
  procurar: (nome) => `Ciao! Ho visto il sito di ${nome} e cerco un immobile. Potete aiutarmi?`,
};

const NL: TextosImobiliaria = {
  comprar: "Kopen",
  alugar: "Huren",
  paraComprar: "Te koop",
  paraAlugar: "Te huur",
  tipo: "Type woning",
  quartos: "Kamers",
  quartosOuMais: (n) => `${n}+ kamers`,
  contagem: (n) => (n === 1 ? "1 woning" : `${n} woningen`),
  verTodos: "Alles tonen",
  aPartirDe: "vanaf",
  posicao: (i, total) => `${i} van ${total}`,
  doImovel: (que, preco) => `Hallo! Ik zag ${que} op jullie website${preco ? `, ${preco}` : ""}. Is dit nog beschikbaar? Ik wil graag een bezichtiging plannen.`,
  anunciar: (nome) => `Hallo! Ik zag de website van ${nome} en wil een woning aanbieden. Hoe werkt dat?`,
  noLugar: (lugar) => `Hallo! Ik zag "${lugar}" op jullie website. Wat hebben jullie daar?`,
  procurar: (nome) => `Hallo! Ik zag de website van ${nome} en zoek een woning. Kunnen jullie helpen?`,
};

const POR_RAIZ: Record<string, TextosImobiliaria> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, it: IT, nl: NL };

const raizDe = (idioma: string | undefined) => (idioma ?? IDIOMA_PADRAO).split("-")[0];

export const textosImobiliaria = (idioma: string | undefined): TextosImobiliaria => POR_RAIZ[raizDe(idioma)] ?? PT;

/**
 * Como a mensagem chama o imóvel. Em português, do jeito que se fala ("a
 * casa de 3 quartos"); nos outros idiomas, e sem o tipo na ficha, pelo nome
 * escrito no site.
 */
export function descreverImovel(imovel: Imovel, nome: string, idioma: string | undefined): string {
  const pt = !(raizDe(idioma) in POR_RAIZ) || raizDe(idioma) === "pt";
  if (!pt) return `"${nome}"`;
  if (!imovel.tipo) return `o imóvel "${nome}"`;
  const quartos = imovel.quartos ? ` de ${imovel.quartos.numero} ${imovel.quartos.rotulo.toLocaleLowerCase()}` : "";
  return `${artigoDoTipo(imovel.tipo)} ${imovel.tipo.toLocaleLowerCase()}${quartos}`;
}
