import { BARBEARIA_AGENDA } from "@/components/demos/barbearia/agenda";
import { BARBEARIA2_AGENDA } from "@/components/demos/barbearia2/agenda";
import { BARBEARIA3_AGENDA } from "@/components/demos/barbearia3/agenda";
import { TATUAGEM_AGENDA } from "@/components/demos/tatuagem/agenda";
import { TATUAGEM2_AGENDA } from "@/components/demos/tatuagem2/agenda";
import { LANCHERIA_AGENDA } from "@/components/demos/lancheria/agenda";
import { IMOBILIARIA_AGENDA } from "@/components/demos/imobiliaria/agenda";
import { MULTIMARCAS_AGENDA } from "@/components/demos/multimarcas/agenda";
import { PETSHOP_AGENDA } from "@/components/demos/petshop/agenda";
import { ADVOCACIA_AGENDA } from "@/components/demos/advocacia/agenda";
import { ESTETICA_AGENDA } from "@/components/demos/estetica/agenda";
import { AUTOMOTIVA_AGENDA } from "@/components/demos/automotiva/agenda";
import { idThemeAtual } from "./variantes";
import { ADVOCACIA_REGRAS_TEXTO } from "@/components/demos/advocacia/regras";
import { fontesAdvocacia } from "@/components/demos/advocacia/fontes";
import { ADVOCACIA_FORMATOS, comporAdvocacia } from "@/components/demos/advocacia/formatos";
import { ADVOCACIA_SECOES } from "@/components/demos/advocacia/secoes";
import { ADVOCACIA_VARIANTES } from "@/components/demos/advocacia/variantes";
import { fontesAutomotivaReflexo } from "@/components/demos/automotiva/fontes";
import { AUTOMOTIVA_FORMATOS, comporAutomotiva } from "@/components/demos/automotiva/formatos";
import { AUTOMOTIVA_SECOES } from "@/components/demos/automotiva/secoes";
import { AUTOMOTIVA_VARIANTES } from "@/components/demos/automotiva/variantes";
import { BARBEARIA_VARIANTES } from "@/components/demos/barbearia/variantes";
import { fontesEstetica } from "@/components/demos/estetica/fontes";
import { fontesBarbearia } from "@/components/demos/barbearia/fontes";
import { ESTETICA_REGRAS_TEXTO } from "@/components/demos/estetica/regras";
import { ESTETICA_SECOES } from "@/components/demos/estetica/secoes";
import { ESTETICA_VARIANTES } from "@/components/demos/estetica/variantes";
import { LANCHERIA_2 } from "@/components/demos/lancheria2";
import { BARBEARIA_SECOES } from "@/components/demos/barbearia/secoes";
import { fontesBarbearia3 } from "@/components/demos/barbearia3/fontes";
import { BARBEARIA3_SECOES } from "@/components/demos/barbearia3/secoes";
import { BARBEARIA3_VARIANTES } from "@/components/demos/barbearia3/variantes";
import { fontesBarbearia2 } from "@/components/demos/barbearia2/fontes";
import { BARBEARIA2_FORMATOS } from "@/components/demos/barbearia2/formatos";
import { BARBEARIA3_FORMATOS } from "@/components/demos/barbearia3/formatos";
import { BARBEARIA2_SECOES } from "@/components/demos/barbearia2/secoes";
import { BARBEARIA2_VARIANTES } from "@/components/demos/barbearia2/variantes";
import { fontesImobiliaria } from "@/components/demos/imobiliaria/fontes";
import { IMOBILIARIA_SECOES } from "@/components/demos/imobiliaria/secoes";
import { IMOBILIARIA_VARIANTES } from "@/components/demos/imobiliaria/variantes";
import { LANCHERIA_DECORATIVE_FLOATS } from "@/components/demos/lancheria/decorativeFloats";
import { LANCHERIA_SECOES } from "@/components/demos/lancheria/secoes";
import { LANCHERIA_VARIANTES } from "@/components/demos/lancheria/variantes";
import { MULTIMARCAS_SECOES } from "@/components/demos/multimarcas/secoes";
import { MULTIMARCAS_VARIANTES } from "@/components/demos/multimarcas/variantes";
import { fontesPetshop } from "@/components/demos/petshop/fontes";
import { PETSHOP_SECOES } from "@/components/demos/petshop/secoes";
import { PETSHOP_VARIANTES } from "@/components/demos/petshop/variantes";
import { fontesTatuagem } from "@/components/demos/tatuagem/fontes";
import { TATUAGEM_SECOES } from "@/components/demos/tatuagem/secoes";
import { TATUAGEM_VARIANTES } from "@/components/demos/tatuagem/variantes";
import { fontesTatuagemPigmentoVivo } from "@/components/demos/tatuagem2/fontes";
import { PIGMENTO_FORMATOS, comporPigmento } from "@/components/demos/tatuagem2/formatos";
import { TATUAGEM2_SECOES } from "@/components/demos/tatuagem2/secoes";
import { TATUAGEM2_VARIANTES } from "@/components/demos/tatuagem2/variantes";
import type { SkinDefinition, Theme } from "./types";

/**
 * Registro de skins da Forja de Demos. Para adicionar uma skin, crie o
 * pacote em src/components/demos/<nicho>/ (Skin.tsx + themes.ts +
 * exemplo.ts) e acrescente a entrada aqui — rota pública e ficha do lead
 * passam a conhecê-la automaticamente. Ver ARCHITECTURE.md.
 *
 * Só o METADADO de cada skin é import estático (tema/exemplo/seções — dado
 * puro, barato de carregar); `componente` é sempre um import dinâmico por
 * extenso (ver o comentário de `SkinDefinition.componente` em ./types.ts) —
 * quem só lista skins (seletor, aba Tema) nunca baixa o JSX de nenhuma.
 */

/**
 * Sinônimos por NICHO (não por skin) — escritos à mão pelo operador, não
 * por IA (ver `SkinDefinition.sinonimos` em ./types.ts). Skins do mesmo
 * nicho compartilham a mesma lista aqui para nunca divergirem uma da
 * outra por descuido de edição.
 */
const SINONIMOS_BARBEARIA = ["barbeiro", "barbershop", "barber"];
const SINONIMOS_TATUAGEM = ["tattoo", "tatuador", "estudio de tatuagem"];
const SINONIMOS_LANCHERIA = [
  "lanchonete",
  "hamburgueria",
  "hamburgeria",
  "casa de lanches",
  "burger",
];
const SINONIMOS_IMOBILIARIA = [
  "corretora de imoveis",
  "corretor de imoveis",
  "agencia imobiliaria",
];
const SINONIMOS_MULTIMARCAS = [
  "revenda de carros",
  "revendedora de veiculos",
  "loja de carros",
  "seminovos",
  "concessionaria de seminovos",
];
const SINONIMOS_PETSHOP = ["banho e tosa", "loja de animais", "clinica veterinaria"];
const SINONIMOS_ADVOCACIA = [
  "advogado",
  "advogada",
  "advogados",
  "escritorio de advocacia",
  "escritorio juridico",
];
// "salao de beleza", "cabeleireiro" e "estetica automotiva" ficam de fora de
// propósito: esta skin é de pele e unhas, e o rodízio mandaria a demo errada.
const SINONIMOS_ESTETICA = [
  "esteticista",
  "clinica de estetica",
  "centro de estetica",
  "nail designer",
  "manicure",
  "design de unhas",
  "design de sobrancelhas",
  "sobrancelha",
];

const SINONIMOS_ESTETICA_AUTOMOTIVA = [
  "estetica de carros",
  "estetica de veiculos",
  "detalhamento automotivo",
  "car detailing",
  "auto detailing",
  "polimento automotivo",
  "vitrificacao automotiva",
  "higienizacao automotiva",
  "lavagem automotiva",
  "lava jato",
  "lava rapido",
  "lava car",
];

export const SKINS: SkinDefinition[] = [
  {
    id: "barbearia-editorial",
    nicho: "barbearia",
    sinonimos: SINONIMOS_BARBEARIA,
    nome: "Barbearia Editorial",
    descricao: "Barbearia de ofício em quatro identidades: couro vinho e níquel, a fachada verde com a foto da loja na tela inteira, a tabela de preços branca e azul e a lona ocre com jeans. Serviços com preço, equipe por especialidade e ritual.",
    componente: () => import("@/components/demos/barbearia/Skin").then((m) => m.BarbeariaEditorial),
    variantes: BARBEARIA_VARIANTES,
    // Ids de versões anteriores: escuro abre em escuro e claro em claro,
    // sempre direto no destino final (alias não aponta para alias).
    themeAliases: {
      norte: "cadeira",
      vinho: "cadeira",
      oliva: "cadeira",
      "meia-noite": "fachada",
      espelho: "fachada",
      creme: "tabela",
      espuma: "tabela",
    },
    themeDefault: BARBEARIA_VARIANTES[0].theme,
    themePresets: BARBEARIA_VARIANTES.map(v => v.theme),
    demoDataExemplo: BARBEARIA_VARIANTES[0].exemplo,
    agenda: BARBEARIA_AGENDA,
    agendaAVista: true,
    secoes: BARBEARIA_SECOES,
    heroEscalaLimites: { min: 0.8, max: 1.2 },
    thumbnail: "/demos/barbearia/thumb.svg",
    // Sem videoSlots: vídeo-no-título é opt-in por skin, e a barbearia não
    // porta o efeito (o material bruto dela não tinha esse recurso).
    fontesVariante: fontesBarbearia,
    // Serifas clássicas/vintage — o registro editorial da barbearia.
    fontesRecomendadas: ["playfair", "cormorant", "libre-baskerville", "merriweather", "lora", "cinzel"],
  },
  {
    id: "barbearia2-sul",
    nicho: "barbearia",
    sinonimos: SINONIMOS_BARBEARIA,
    nome: "Barbearia Sul",
    descricao:
      "A barbearia jovem em quatro estruturas de página: a parede de fotos em que cada corte tem preço, o corte na diagonal, a foto parada na lateral e o pedido de horário que vai sendo montado.",
    componente: () => import("@/components/demos/barbearia2/Skin").then((m) => m.BarbeariaSul),
    variantes: BARBEARIA2_VARIANTES,
    // Ids anteriores ao refazimento: cada um abre na identidade de mesma luminância.
    themeAliases: { musgo: "lateral", ardosia: "lateral", "ouro-da-meia-noite": "lateral", marfim: "parede" },
    themeDefault: BARBEARIA2_VARIANTES[0].theme,
    themePresets: BARBEARIA2_VARIANTES.map((v) => v.theme),
    demoDataExemplo: BARBEARIA2_VARIANTES[0].exemplo,
    agenda: BARBEARIA2_AGENDA,
    agendaAVista: true,
    composicao: BARBEARIA2_FORMATOS,
    secoes: BARBEARIA2_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.25 },
    thumbnail: "/demos/barbearia2/thumb.svg",
    fontesVariante: fontesBarbearia2,
    fontesRecomendadas: ["archivo-black", "oswald", "bebas", "montserrat", "dm-serif"],
  },
  {
    id: "barbearia-brasileira",
    nicho: "barbearia",
    sinonimos: SINONIMOS_BARBEARIA,
    nome: "Barbearia Brasileira",
    descricao:
      "Quatro barbearias, cada uma saída de uma ideia do ofício: a tira de couro, a folhinha de parede em que se toca no dia, o pente em que cada dente é um serviço e a página que clareia como um degradê.",
    componente: () => import("@/components/demos/barbearia3/Skin").then((m) => m.BarbeariaBrasileira),
    variantes: BARBEARIA3_VARIANTES,
    themeDefault: BARBEARIA3_VARIANTES[0].theme,
    themePresets: BARBEARIA3_VARIANTES.map((v) => v.theme),
    demoDataExemplo: BARBEARIA3_VARIANTES[0].exemplo,
    agenda: BARBEARIA3_AGENDA,
    agendaAVista: true,
    secoes: BARBEARIA3_SECOES,
    composicao: BARBEARIA3_FORMATOS,
    heroEscalaLimites: { min: 0.7, max: 1.2 },
    thumbnail: "/demos/barbearia3/thumb.svg",
    fontesVariante: fontesBarbearia3,
    fontesRecomendadas: ["archivo-black", "oswald", "dm-serif", "bebas", "montserrat"],
  },
  {
    id: "tatuagem-editorial",
    nicho: "tatuagem",
    sinonimos: SINONIMOS_TATUAGEM,
    nome: "Tatuagem Editorial Sombria",
    descricao:
      "O sombrio em quatro objetos: Vitral (vidro vermelho e chumbo), Decalque (papel de transferência roxo), Botica (frasco de veneno, em verde) e Xilogravura (bloco talhado, em cinza de osso). Vídeo dentro das letras do título nas quatro.",
    componente: () => import("@/components/demos/tatuagem/Skin").then((m) => m.TatuagemEditorial),
    variantes: TATUAGEM_VARIANTES,
    // Ids das variantes anteriores, gravados em demo publicada: as três
    // escuras abrem nas duas escuras, a clara numa clara.
    themeAliases: { sangue: "vitral", vesperal: "decalque", cripta: "decalque", marfim: "xilogravura" },
    themeDefault: TATUAGEM_VARIANTES[0].theme,
    themePresets: TATUAGEM_VARIANTES.map((v) => v.theme),
    demoDataExemplo: TATUAGEM_VARIANTES[0].exemplo,
    agenda: TATUAGEM_AGENDA,
    agendaAVista: true,
    secoes: TATUAGEM_SECOES,
    heroEscalaLimites: { min: 0.7, max: 1.7 },
    thumbnail: "/demos/tatuagem/thumb.svg",
    // Vídeo dentro das letras do nome: a assinatura da skin.
    videoSlots: ["titulo"],
    // Fonte DEFAULT por variante (ver components/demos/tatuagem/fontes.ts).
    fontesVariante: fontesTatuagem,
    fontesRecomendadas: ["pirata", "archivo-black", "oswald", "bebas", "cinzel", "abril"],
  },
  {
    id: "tatuagem-pigmento-vivo",
    nicho: "tatuagem",
    sinonimos: SINONIMOS_TATUAGEM,
    nome: "Tatuagem Pigmento Vivo",
    descricao:
      "Quatro estúdios em pigmento vivo: Aquarela (ateliê de cor), Boreal (cobertura), Meia-noite (cor pop, escura) e Terra (homenagem e retrato). Manifesto que acende palavra a palavra, portfólio em trilha e cartões com mancha no hover.",
    componente: () => import("@/components/demos/tatuagem2/Skin").then((m) => m.TatuagemPigmentoVivo),
    variantes: TATUAGEM2_VARIANTES,
    // IDs inalterados, sem alias (§17 D5 do plano): aquarela/boreal/
    // meia-noite/terra já são o que LeadDemo.themeId gravava.
    themeDefault: TATUAGEM2_VARIANTES[0].theme,
    themePresets: TATUAGEM2_VARIANTES.map((v) => v.theme),
    demoDataExemplo: TATUAGEM2_VARIANTES[0].exemplo,
    agenda: TATUAGEM2_AGENDA,
    agendaAVista: true,
    secoes: TATUAGEM2_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.25 },
    thumbnail: "/demos/tatuagem2/thumb.svg",
    // Sem videoSlots: o material bruto não tem vídeo-no-título (o hero
    // nem usa foto — só manchas de cor e um traço SVG).
    // Fontes DEFAULT por variante (decisão 7 da sessão de fundação): cada
    // uma vem de um pacote @fontsource local próprio — ver
    // components/demos/tatuagem2/fontes.ts.
    fontesVariante: fontesTatuagemPigmentoVivo,
    composicao: PIGMENTO_FORMATOS,
    comporTema: comporPigmento,
    // Serif dramática + sans editorial — o par tipográfico do material bruto
    // (Aquarela); continua como sugestão da lista curada para quem quiser
    // trocar a fonte no editor por cima da fonte default da variante.
    fontesRecomendadas: ["dm-serif", "archivo", "playfair", "cormorant", "josefin"],
  },
  {
    id: "lancheria-chapa-burger",
    nicho: "lancheria",
    sinonimos: SINONIMOS_LANCHERIA,
    nome: "Lancheria Chapa Burger",
    descricao:
      "Lanchonete artesanal bem-humorada: tipografia poster com contorno, cardápio com efeito de lente no hover e listas compactas de bebidas/acompanhamentos.",
    componente: () => import("@/components/demos/lancheria/Skin").then((m) => m.LancheriaChapaBurger),
    variantes: LANCHERIA_VARIANTES,
    // brasa/diner/neon trocam de id (praca/balcao/sala); chapa é o
    // default e fica inalterado (ver "IDs e aliases" em
    // docs/plano-chapa-burger.md §4). Sem migração de banco: uma demo
    // publicada com o id antigo continua abrindo, na variante certa.
    themeAliases: { brasa: "praca", diner: "balcao", neon: "sala" },
    themeDefault: LANCHERIA_VARIANTES[0].theme,
    themePresets: LANCHERIA_VARIANTES.map((v) => v.theme),
    demoDataExemplo: LANCHERIA_VARIANTES[0].exemplo,
    agenda: LANCHERIA_AGENDA,
    secoes: LANCHERIA_SECOES,
    heroEscalaLimites: { min: 0.7, max: 1.25 },
    thumbnail: "/demos/lancheria/thumb.svg",
    // Sem videoSlots: o material bruto não tem vídeo-no-título.
    // Displays arredondadas/apetitosas — o tom bem-humorado de lanchonete.
    fontesRecomendadas: ["fugaz", "archivo-black", "poppins", "montserrat", "bebas", "dm-sans"],
    // Comida flutuando nas laterais (bacon/queijo/bebida), fiel ao material bruto.
    decorativeFloats: LANCHERIA_DECORATIVE_FLOATS,
  },
  {
    id: "imobiliaria-curada",
    nicho: "imobiliaria",
    sinonimos: SINONIMOS_IMOBILIARIA,
    nome: "Imobiliária Curada",
    descricao:
      "Imobiliária de cidade média em quatro estruturas de página: a pergunta que abre com a busca, um imóvel por tela, a tabela do mais barato ao mais caro e a página partida entre comprar e alugar. Preço grande e botão de WhatsApp em cada imóvel.",
    componente: () => import("@/components/demos/imobiliaria/Skin").then((m) => m.ImobiliariaCurada),
    variantes: IMOBILIARIA_VARIANTES,
    // Ids das variantes anteriores, gravados em demo publicada: a escura abre
    // na escura e as três claras em claras, pela cor de cada uma.
    themeAliases: { terracota: "preco", salvia: "lados", argila: "busca", noturno: "catalogo" },
    themeDefault: IMOBILIARIA_VARIANTES[0].theme,
    themePresets: IMOBILIARIA_VARIANTES.map((v) => v.theme),
    demoDataExemplo: IMOBILIARIA_VARIANTES[0].exemplo,
    agenda: IMOBILIARIA_AGENDA,
    // CRECI.
    camposIdentidade: ["registroProfissional"],
    secoes: IMOBILIARIA_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.3 },
    thumbnail: "/demos/imobiliaria/thumb.svg",
    // Fonte DEFAULT por variante (ver components/demos/imobiliaria/fontes.ts).
    fontesVariante: fontesImobiliaria,
    fontesRecomendadas: ["archivo", "hanken-grotesk", "dm-serif", "oswald", "montserrat", "lora"],
  },
  {
    id: "multimarcas-vortice",
    nicho: "multimarcas",
    sinonimos: SINONIMOS_MULTIMARCAS,
    nome: "Multimarcas Vórtice",
    descricao:
      "Concessionária de seminovos premium: estoque filtrável por categoria, simulador de financiamento com odômetro de dígitos, velocímetro no preloader e carrossel de depoimentos arrastável.",
    componente: () => import("@/components/demos/multimarcas/Skin").then((m) => m.MultimarcasVortice),
    variantes: MULTIMARCAS_VARIANTES,
    // azul-classico/grafite/meia-noite trocam de id (patio/garagem/campo);
    // vortice é o default e fica inalterado (ver "IDs e aliases" em
    // docs/plano-multimarcas.md §4). Sem migração de banco: uma demo
    // publicada com o id antigo continua abrindo, na variante certa.
    themeAliases: { "azul-classico": "patio", grafite: "garagem", "meia-noite": "campo" },
    themeDefault: MULTIMARCAS_VARIANTES[0].theme,
    themePresets: MULTIMARCAS_VARIANTES.map((v) => v.theme),
    demoDataExemplo: MULTIMARCAS_VARIANTES[0].exemplo,
    agenda: MULTIMARCAS_AGENDA,
    secoes: MULTIMARCAS_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.25 },
    thumbnail: "/demos/multimarcas/thumb.svg",
    // Sem videoSlots: o material bruto não tem vídeo-no-título.
    // Serifas dramáticas/condensadas — o tom editorial-premium da skin.
    fontesRecomendadas: ["cinzel", "abril", "playfair", "oswald", "archivo-black", "montserrat"],
  },
  {
    id: "petshop-focinho-feliz",
    nicho: "petshop",
    sinonimos: SINONIMOS_PETSHOP,
    nome: "Petshop Focinho Feliz",
    descricao:
      "Banho e tosa em quatro estruturas de página: a escolha por foto, os olhares de borda a borda, a visita da chegada à saída e a tabela de preços em letra enorme. Nas quatro, o pedido de horário sai escrito para o WhatsApp.",
    componente: () => import("@/components/demos/petshop/Skin").then((m) => m.PetshopFocinhoFeliz),
    variantes: PETSHOP_VARIANTES,
    // Ids anteriores ao refazimento: cada um abre na identidade de mesma luminância.
    themeAliases: { pastel: "escolha", menta: "visita", blush: "tabela", "meia-noite": "olhar" },
    themeDefault: PETSHOP_VARIANTES[0].theme,
    themePresets: PETSHOP_VARIANTES.map((v) => v.theme),
    demoDataExemplo: PETSHOP_VARIANTES[0].exemplo,
    agenda: PETSHOP_AGENDA,
    agendaAVista: true,
    secoes: PETSHOP_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.25 },
    thumbnail: "/demos/petshop/thumb.svg",
    // Sem videoSlots: o nome não recebe vídeo em nenhuma das quatro.
    fontesVariante: fontesPetshop,
    fontesRecomendadas: ["archivo-black", "poppins", "montserrat", "dm-serif", "abril", "oswald"],
  },
  LANCHERIA_2,
  {
    id: "advocacia-acervo",
    nicho: "advocacia",
    sinonimos: SINONIMOS_ADVOCACIA,
    nome: "Advocacia Acervo",
    descricao:
      "Quatro escritórios de advocacia: Acervo (papel e gravura), Gabinete (tradicional), Beca (assinatura) e Cartório (ficha e tabela). Áreas sem preço, linha do tempo com lacres e WhatsApp com mensagem pronta.",
    componente: () => import("@/components/demos/advocacia/Skin").then((m) => m.AdvocaciaAcervo),
    variantes: ADVOCACIA_VARIANTES,
    themeDefault: ADVOCACIA_VARIANTES[0].theme,
    themePresets: ADVOCACIA_VARIANTES.map((v) => v.theme),
    demoDataExemplo: ADVOCACIA_VARIANTES[0].exemplo,
    agenda: ADVOCACIA_AGENDA,
    camposIdentidade: ["registroProfissional"],
    composicao: ADVOCACIA_FORMATOS,
    comporTema: comporAdvocacia,
    fontesVariante: fontesAdvocacia,
    regrasTexto: ADVOCACIA_REGRAS_TEXTO,
    semPreco: true,
    secoes: ADVOCACIA_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.2 },
    thumbnail: "/demos/advocacia/thumb.svg",
    // Serifas de livro + sans de leitura — o registro sóbrio do nicho.
    fontesRecomendadas: ["cormorant", "playfair", "libre-baskerville", "cinzel", "lora", "hanken-grotesk"],
  },
  {
    id: "estetica-estudio-nove",
    nicho: "estetica",
    sinonimos: SINONIMOS_ESTETICA,
    nome: "Estética Estúdio Nove",
    descricao:
      "Estética e unhas em quatro identidades: Dia (papel pautado), Leque (mostruário de cores), Azulejo (o nome assentado na parede) e Toalha (o nome bordado). Serviços com preço inicial, contraindicação e cuidado posterior.",
    componente: () => import("@/components/demos/estetica/Skin").then((m) => m.EsteticaEstudioNove),
    variantes: ESTETICA_VARIANTES,
    fontesVariante: fontesEstetica,
    themeDefault: ESTETICA_VARIANTES[0].theme,
    themePresets: ESTETICA_VARIANTES.map((v) => v.theme),
    demoDataExemplo: ESTETICA_VARIANTES[0].exemplo,
    agenda: ESTETICA_AGENDA,
    agendaAVista: true,
    camposIdentidade: ["registroProfissional"],
    regrasTexto: ESTETICA_REGRAS_TEXTO,
    secoes: ESTETICA_SECOES,
    heroEscalaLimites: { min: 0.75, max: 1.15 },
    thumbnail: "/demos/estetica/thumb.svg",
    fontesRecomendadas: ["dm-serif", "archivo", "josefin", "fugaz", "hanken-grotesk", "instrument-sans"],
  },
  {
    id: "automotiva-reflexo",
    nicho: "estetica automotiva",
    sinonimos: SINONIMOS_ESTETICA_AUTOMOTIVA,
    nome: "Automotiva Reflexo",
    descricao:
      "Quatro casas de estética automotiva: Farol (estúdio à noite), Prancha (desenho técnico), Faixa (clássico de pista) e Gota (cosmética de pintura). Fotos próprias em cada uma, trocáveis pelas do cliente; página curta, sem efeito preso à rolagem.",
    componente: () => import("@/components/demos/automotiva/Skin").then((m) => m.AutomotivaReflexo),
    variantes: AUTOMOTIVA_VARIANTES,
    themeDefault: AUTOMOTIVA_VARIANTES[0].theme,
    themePresets: AUTOMOTIVA_VARIANTES.map((v) => v.theme),
    demoDataExemplo: AUTOMOTIVA_VARIANTES[0].exemplo,
    agenda: AUTOMOTIVA_AGENDA,
    agendaAVista: true,
    composicao: AUTOMOTIVA_FORMATOS,
    comporTema: comporAutomotiva,
    secoes: AUTOMOTIVA_SECOES,
    heroEscalaLimites: { min: 0.7, max: 1.2 },
    thumbnail: "/demos/automotiva/thumb.svg",
    fontesVariante: fontesAutomotivaReflexo,
    // Sem serifa e largas/compactas — o registro automotivo do nicho.
    fontesRecomendadas: ["archivo", "archivo-black", "oswald", "montserrat", "bebas"],
  },
];

export const DEFAULT_SKIN: SkinDefinition = SKINS[0];

/**
 * skinId aposentado → skinId atual. As quatro lancherias do raio-x
 * entraram no registro como quatro skins e viraram QUATRO VARIANTES de uma
 * só (`lancheria-2`) — o id da variante é o mesmo `themeId` que a demo já
 * gravava, então uma demo salva com o id antigo continua abrindo, na
 * variante certa, sem migração no banco. Mesma filosofia de
 * `EFEITOS_MIGRADOS`: a regra mora no registro e é aplicada na RESOLUÇÃO.
 */
const SKINS_MIGRADAS: Record<string, string> = {
  "lancheria-meia-noite": "lancheria-2",
  "lancheria-diner": "lancheria-2",
  "lancheria-pratico": "lancheria-2",
  "lancheria-cantina": "lancheria-2",
};

/** O id atual de uma skin (ela mesma, quando não foi migrada). */
export function idSkinAtual(id: string): string {
  return SKINS_MIGRADAS[id] ?? id;
}

export function getSkin(id: string | undefined): SkinDefinition | undefined {
  if (id === undefined) return undefined;
  const atual = idSkinAtual(id);
  return SKINS.find((skin) => skin.id === atual);
}

/** Tema do preset pedido; desconhecido/ausente cai no default da skin. */
export function getTheme(skin: SkinDefinition, themeId: string | undefined): Theme {
  themeId = idThemeAtual(skin, themeId);
  return skin.themePresets.find((theme) => theme.id === themeId) ?? skin.themeDefault;
}
