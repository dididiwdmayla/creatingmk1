import type { Tema as TemaLancheria, DadosLancheria, Casa } from "@radar/lancheria-rx/contrato";
import type { ComponentType } from "react";

import type { ModuloId, SimulacaoDemo } from "@/lib/simulacao/tipos";
import type { ModoAgenda } from "./agendaPor";
import type { Composicao, ComposicaoDaSkin, ComposicaoNoTema } from "./composicao/types";
import type { AgendaNaSkin } from "./marcaAgenda";

/**
 * Contratos centrais da Forja de Demos.
 *
 * Uma "skin" é um componente PURO que recebe { data: DemoData, theme: Theme }
 * e renderiza um site de demonstração completo — nenhum texto, imagem ou cor
 * hardcoded no componente. DemoData carrega os slots de conteúdo (o QUE
 * aparece); Theme carrega os tokens visuais (COMO aparece). A demo de um
 * lead nasce do exemplo do template + dados do lead + edições da ficha
 * (ver montarDemoData em ./montar.ts).
 */

/** Um serviço com preço — linha da lista de serviços da demo. */
export interface DemoServico {
  nome: string;
  /**
   * Texto livre de preço — mantido por compatibilidade (demos salvas antes
   * de `precoPrefixo`/`precoValor` existirem, ou serviço cujo preço é só
   * texto, ex. "Grátis"). `formatarPrecoServico` (`lib/demos/precos.ts`) só
   * usa este campo quando nem `precoPrefixo` nem `precoValor` estão
   * definidos — serviço novo prefere os dois campos abaixo.
   */
  preco: string;
  /**
   * Texto ANTES do valor — "A partir de" / "Sob consulta" (sem número
   * junto). É CONTEÚDO: entra no schema de validação/tradução como
   * qualquer outro texto de `DemoData` — NUNCA a moeda/valor numérico.
   */
  precoPrefixo?: string;
  /**
   * Valor numérico do preço. NUNCA é texto, NUNCA entra em schema de
   * tradução/IA (é dado do serviço/lead, como `preco` sempre foi) — sai
   * formatado por `Intl.NumberFormat` na moeda do PAÍS do lead (mapa
   * determinístico `@/lib/moeda`, sem IA) pelo locale da demo.
   */
  precoValor?: number;
  descricao?: string;
  /**
   * Categoria/etiqueta curta do item — usada por skins com filtro (ex.:
   * corpo do veículo num catálogo de carros). Ausente = item some do
   * agrupamento, mas continua na lista "todos".
   */
  categoria?: string;
  /** Badges curtos exibidos como chips (ex.: ano, km, câmbio — specs rápidas). */
  destaques?: string[];
}

/** Depoimento/avaliação exibido na seção de prova social. */
export interface DemoDepoimento {
  autor: string;
  texto: string;
  /** 1–5 estrelas; ausente = depoimento sem nota. */
  nota?: number;
  /** Segunda linha curta sob o autor (ex.: o que comprou/contratou). Opcional. */
  contexto?: string;
}

/**
 * Item genérico de uma seção: pilar de filosofia, passo de agendamento,
 * membro da equipe… O skin decide como renderizar cada lista.
 */
export interface DemoItem {
  titulo: string;
  subtitulo?: string;
  /** Segunda linha curta, com peso visual mais leve que subtitulo (ex.: tempo de experiência). */
  detalhe?: string;
  texto?: string;
}

/** Alinhamento do conteúdo de uma seção (onde a skin declarar alignOptions). */
export type Alinhamento = "esquerda" | "centro" | "direita";

export const ALINHAMENTOS: readonly Alinhamento[] = ["esquerda", "centro", "direita"];

/**
 * Animação de entrada no scroll de UMA seção (override do comportamento
 * default da skin). "typewriter" anima o TÍTULO da seção como máquina de
 * escrever (com fade no bloco); os demais valem para o bloco inteiro.
 * undefined = padrão do template. A intensidade/duração continua vindo do
 * nível global `Theme.animacao` — e `nenhuma` global (ou
 * prefers-reduced-motion) desliga tudo, inclusive estes overrides.
 */
export type AnimacaoEntrada =
  | "nenhuma"
  | "fade"
  | "deslizar-esquerda"
  | "deslizar-direita"
  | "typewriter";

export const ANIMACOES_ENTRADA: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
  "typewriter",
];

/** Bloco de textos de uma seção. Slots que o skin não usa são ignorados. */
export interface DemoSecao {
  /** Etiqueta pequena da seção (ex.: "SERVIÇOS"). */
  rotulo?: string;
  /** Headline da seção. */
  titulo?: string;
  texto?: string;
  cta?: string;
  ctaSecundaria?: string;
  itens?: DemoItem[];
  /** Seção escondida no editor (só para seções não-fixas da skin). */
  oculta?: boolean;
  /** Só vale se a skin declara alignOptions para a seção (ver SkinSecaoDef). */
  alinhamento?: Alinhamento;
  /** Só vale se a skin declara entradaOptions para a seção (ver SkinSecaoDef). */
  animacaoEntrada?: AnimacaoEntrada;
  /**
   * Animação LIGADA nesta seção? Ausente/`true` = ligada (o que toda demo
   * já publicada tem). `false` desliga, nesta seção, as duas coisas que
   * se movem sozinhas:
   *
   *   - a entrada de seção no scroll (o wrapper de reveal e o typewriter
   *     nem chegam a ser montados, como em `Theme.animacao: "nenhuma"`);
   *   - a camada decorativa (efeito de fundo e LED), que some por
   *     INTERPOLAÇÃO conforme a seção entra e sai da viewport — nunca de
   *     uma vez, e sem reiniciar o motor do efeito (ver
   *     `lib/demos/animacao/cobertura.ts`).
   *
   * É ESTRUTURA, não tema (vive em `dados.secoes.{id}`, ao lado de
   * `oculta`/`alinhamento`/`animacaoEntrada`), e vale inclusive para as
   * seções fixas da skin — ao contrário de ocultar/reordenar.
   */
  animacao?: boolean;
}

/**
 * Base do placeholder das imagens sem upload do lead — ver
 * `DemoData.imagensModo` e `baseImagemSlot` em ./imagens-modo.ts.
 */
export type ImagensModo = "foto" | "grafico";

export const IMAGENS_MODOS: readonly ImagensModo[] = ["foto", "grafico"];

/**
 * Slots de conteúdo de uma demo. Os campos de topo (nome, endereço,
 * telefone…) são os que a ficha do lead pré-preenche; `secoes` e `imagens`
 * usam chaves definidas por cada skin.
 */
export type DemoLancheria = Omit<DadosLancheria, "casa"> & {
  funcionamento: Pick<Casa, "abre" | "fecha" | "fuso" | "pagamento"> & { confirmado: boolean };
};

export interface DemoData {
  /** Catálogo comercial. Não contém medidas, sombras ou parâmetros do motor. */
  lancheria?: DemoLancheria;
  nome: string;
  slogan?: string;
  endereco?: string;
  telefone?: string;
  /** Número do wa.me exibido/linkado (formato livre; dígitos são extraídos). */
  whatsapp?: string;
  instagram?: string;
  cidade?: string;
  horarios?: string;
  /**
   * Registro no conselho da profissão, texto livre (ex.: "OAB/PR 0.000",
   * "CRC/PR 000000/O-0 · CNPJ 00.000.000/0001-00"). IDENTIDADE: ausente no
   * exemplo de toda skin, nunca vem do lead, nunca cai em default, nunca
   * entra em schema de IA/tradução; vazio some da página com o rótulo junto.
   * Só aparece nas skins que o declaram em `SkinDefinition.camposIdentidade`.
   */
  registroProfissional?: string;
  servicos: DemoServico[];
  depoimentos: DemoDepoimento[];
  /** Textos por seção; as chaves são definidas por cada skin. */
  secoes: Record<string, DemoSecao>;
  /**
   * Ordem das seções NÃO-fixas da skin (ids de SkinSecaoDef). Ausente =
   * ordem default da skin; ids desconhecidos são ignorados e seção não
   * listada entra antes da primeira seção listada que a sucede na ordem
   * default do contrato (no fim só se nenhuma sucede) — a skin nunca quebra
   * por dado velho de uma versão anterior do contrato, e um contrato que
   * CRESCE não empurra a seção nova para depois do rodapé em demo já salva
   * (ver `ordemEfetiva` em ./estrutura.ts).
   */
  ordemSecoes?: string[];
  /**
   * Imagem por slot (chaves definidas pelo skin, ex.: "hero", "equipe-1").
   * Slot ausente = placeholder default do template (resolvido conforme
   * `imagensModo` — ver ./imagens-modo.ts). Upload do lead sempre vence,
   * em qualquer modo.
   */
  imagens: Record<string, string>;
  /** Texto alternativo por slot, opt-in da skin; vazio marca imagem decorativa. */
  imagensAlt?: Record<string, string>;
  /**
   * Base do placeholder de cada slot de `imagens` sem upload do lead:
   * "foto" usa a foto de produção em `foto/<slot>.webp` quando existe para
   * aquele slot, "grafico" usa o SVG do exemplo da skin. Slot sem foto de
   * produção cai no SVG independentemente do modo (ver `baseImagemSlot` em
   * ./imagens-modo.ts). Upload do lead sempre vence, nos dois modos.
   * Ausente = "foto".
   */
  imagensModo?: ImagensModo;
  /**
   * O que a VARIANTE declarou como imagem padrão (ver
   * `SkinVariante.imagensPadrao`). Vem do template e só dele: `aplicarPatch`
   * ignora e `montarPatch` nunca grava.
   */
  imagensPadrao?: ImagensPadrao;
  /**
   * Medida da foto ENVIADA em cada espaço e o ponto principal dela (aba
   * Imagens). Só existe para foto própria: a do template já vem enquadrada
   * pela skin. Ver ./foto/foco.ts.
   */
  imagensFoco?: Record<string, FocoImagem>;
  /**
   * Vídeo por slot de vídeo-no-texto (chaves = SkinDefinition.videoSlots —
   * opt-in por skin, ver ./registry.ts). Slot ausente = sem vídeo: a skin
   * cai no fallback (imagem do slot correspondente, se houver, senão cor
   * sólida). NUNCA tem placeholder — ao contrário de `imagens`, vídeo é
   * sempre conteúdo real do lead (a Forja não versiona vídeo de terceiros).
   * URL sempre do Storage (upload em /api/leads/[id]/demo/videos).
   */
  videos?: Record<string, string>;
}

/** Medida de uma foto enviada, em px, e o ponto que nenhum recorte pode perder, em %. */
export interface FocoImagem {
  largura: number;
  altura: number;
  x?: number;
  y?: number;
}

/** Densidade de espaçamento vertical das seções. */
export type Densidade = "compacta" | "confortavel" | "arejada";

/**
 * Nível de animação do tema: afeta entrada de seção (scroll reveal),
 * hovers (lift/scale) e transições (duração) — ver aplicarTema em
 * ./tema.ts e a implementação na skin de barbearia.
 */
export type Animacao = "nenhuma" | "sutil" | "marcante";

export const ANIMACOES: readonly Animacao[] = ["nenhuma", "sutil", "marcante"];

/**
 * Micro-interações opcionais do tema. Tudo CSS puro (transform/opacity/
 * box-shadow — custo baixo em mobile), com intensidade escalada pelo nível
 * global `Theme.animacao` e desligado por completo em `nenhuma` /
 * prefers-reduced-motion.
 */

/** Estilo do hover de cards/botões da skin. */
export type HoverEstilo = "lift" | "zoom" | "brilho";

export const HOVER_ESTILOS: readonly HoverEstilo[] = ["lift", "zoom", "brilho"];

/** Animação de clique (pressionar) em botões/CTAs. */
export type CliqueEstilo = "nenhum" | "pressao" | "pulso";

export const CLIQUE_ESTILOS: readonly CliqueEstilo[] = ["nenhum", "pressao", "pulso"];

export interface ThemePaleta {
  /** Papéis semânticos independentes. Obrigatórios nas skins de lancheria com raio-x. */
  quente?: string;
  frio?: string;
  fundo: string;
  fundoAlt: string;
  fundoElevado: string;
  /** Cor de acento (CTAs, etiquetas, hovers). */
  destaque: string;
  /** Cor de texto SOBRE o destaque (contraste garantido pelo preset). */
  destaqueInk: string;
  texto: string;
  textoSuave: string;
  borda: string;
  /** Acento secundário raro — detalhes decorativos (ex.: listra do poste). */
  acentoSecundario: string;
  /** Acento terciário raro — mesmo uso do secundário, para paletas de 3 cores. */
  acentoTerciario: string;
}

/** O que a skin precisa para levar a própria folha à cor do site (ver ./corSite.ts). */
export interface CorSiteDoTema {
  cor: string;
  /** A paleta da personalidade ANTES da cor, de onde sai a tradução. */
  origem: ThemePaleta;
}

/**
 * Famílias tipográficas como valores CSS prontos — normalmente
 * `var(--font-demo-*)` (carregadas via next/font em src/app/demo) + fallback.
 */
export interface ThemeFontes {
  /** Títulos e números grandes. */
  display: string;
  corpo: string;
  /** Etiquetas, preços e dados tabulares. */
  mono: string;
  /** Bios e corpo de texto editorial mais longo. */
  serif: string;
  /** Logotipo/assinatura. */
  decorativa: string;
  /** Citações curtas e taglines em itálico. */
  citacao: string;
  /** Subtítulo de destaque (ex.: linha de abertura do hero). */
  destaque: string;
}

/**
 * Estilo do título principal (hero), independente do resto da tipografia
 * — o editor dá controles próprios pra ele (aba Tema): fonte (da lista
 * curada, papel "display"), escala (multiplica o clamp de tamanho da
 * skin, dentro de SkinDefinition.heroEscalaLimites), espaçamento entre
 * letras e alinhamento do bloco. `texto` continua em DemoData
 * (dados.secoes.hero.titulo — ausente = nome do negócio), já que é
 * conteúdo, não estilo.
 */
export interface HeroTituloTema {
  /** Valor CSS pronto (var(--font-demo-*) + fallback); ausente = fontes.display do tema. */
  fonte: string;
  /** Multiplica o tamanho-base do título hero da skin; 1 = tamanho default. */
  escala: number;
  /**
   * Entre-letras em `em`, SOMADO ao que a skin já usa (a tatuagem tem
   * 0.04em de assinatura) — 0 = o espaçamento da skin, intocado. Em `em`
   * e não em px porque assim acompanha a escala do título em vez de
   * apertar as letras quando o título cresce.
   */
  espacamento: number;
  alinhamento: Alinhamento;
}

/** Preset de LED (efeito lateral) — ver Theme.led. */
export type LedPreset = "desligado" | "sutil" | "marcante";

export const LED_PRESETS: readonly LedPreset[] = ["desligado", "sutil", "marcante"];

/**
 * Modo da COR DA BARRA DO NAVEGADOR (`<meta name="theme-color">` da rota
 * pública — ver `lib/demos/barra`):
 *
 *   - `automatico` — acompanha a seção em foco durante a rolagem,
 *     interpolando entre as cores (default; o único modo que monta um
 *     componente cliente);
 *   - `fundo` — fixo na `paleta.fundo` do tema;
 *   - `destaque` — fixo na `paleta.destaque` do tema;
 *   - `personalizada` — fixo numa cor escolhida (`BarraCorValor.cor`).
 */
export type BarraCorModo = "automatico" | "fundo" | "destaque" | "personalizada";

export const BARRA_COR_MODOS: readonly BarraCorModo[] = [
  "automatico",
  "fundo",
  "destaque",
  "personalizada",
];

/**
 * Modo da barra + a cor dele. `cor` só é lida em `personalizada`; os
 * outros modos derivam do tema (ou da própria página, em `automatico`).
 * Ausente = `{ modo: "automatico" }`.
 */
export interface BarraCorValor {
  modo: BarraCorModo;
  /** Cor hex (#rrggbb) — só usada no modo `personalizada`. */
  cor?: string;
}

/**
 * Cores dos dois blobs do efeito "aura" (ver
 * `src/lib/demos/efeitos/aura/cores.ts`), independentes da paleta do tema.
 * Cada campo ausente cai no default derivado do tema (`paleta.destaque`/
 * `paleta.acentoSecundario`) — mesmo princípio de `TemaPatch.destaque`.
 */
export interface AuraCoresPatch {
  /** Cor do 1º blob (#rrggbb); ausente = paleta.destaque do tema. */
  primaria?: string;
  /** Cor do 2º blob (#rrggbb); ausente = paleta.acentoSecundario do tema. */
  secundaria?: string;
}

/** Preset fixo de cores da aura, deliberadamente independente do tema. */
export type AuraCoresPreset = "fumaca-colorida";

export type AuraCoresValor = AuraCoresPatch | AuraCoresPreset;

/**
 * Modo de cor da camada decorativa — vale para QUALQUER efeito do registro
 * e para qualquer estilo de LED (ver `lib/demos/cores/modos.ts`, onde a
 * resolução mora):
 *
 *   - `tema` — deriva da paleta do tema (default de sempre);
 *   - `fixa` — uma cor escolhida, estática;
 *   - `transicao` — 2 ou 3 cores escolhidas girando lentamente;
 *   - `iridescente` — cores do tema com deslocamento de matiz sutil e contínuo;
 *   - `arco-iris` — percurso completo de matiz, mais saturado.
 */
export type CorModo = "tema" | "fixa" | "transicao" | "iridescente" | "arco-iris";

export const COR_MODOS: readonly CorModo[] = [
  "tema",
  "fixa",
  "transicao",
  "iridescente",
  "arco-iris",
];

/**
 * Modo de cor escolhido + as cores dele. `cores` só é lida nos modos que
 * dependem de escolha explícita (1 em `fixa`, 2–3 em `transicao`); os
 * demais derivam da paleta do tema. Ausente = `{ modo: "tema" }`.
 */
export interface CoresModoValor {
  modo: CorModo;
  /** Cores hex (#rrggbb) escolhidas, na ordem. */
  cores?: string[];
}

/**
 * Composição da `barbearia-editorial`: um DESENHO por variante, cada um com a
 * própria folha (`src/components/demos/barbearia/desenhos/`). Os knobs por
 * seção saíram porque, no celular, deixavam as quatro com a mesma página.
 */
export interface BarbeariaComposicao {
  desenho: "cadeira" | "fachada" | "tabela" | "rolo";
}

/** Composição da `barbearia2-sul`: um desenho (uma folha inteira) por variante. */
export interface Barbearia2Composicao {
  desenho: "parede" | "risca" | "lateral" | "pedido";
}

/** Composição da `petshop-focinho-feliz`: um desenho (uma folha inteira) por variante. */
export interface PetshopComposicao {
  desenho: "escolha" | "olhar" | "visita" | "tabela";
}

/** Composição da `imobiliaria-curada`: um desenho (uma folha inteira) por variante. */
export interface ImobiliariaComposicao {
  desenho: "busca" | "catalogo" | "preco" | "lados";
}

/** Composição da `barbearia-brasileira`: um desenho (uma folha inteira) por variante. */
export interface Barbearia3Composicao {
  desenho: "couro" | "folhinha" | "pente" | "degrade";
}

/**
 * Composição da `tatuagem-editorial`: uma IDENTIDADE por variante, cada uma
 * com a própria marcação e a própria folha
 * (`src/components/demos/tatuagem/identidades/`). Um knob só, e não um por
 * seção: as quatro não trocam peças entre si.
 */
export interface TatuagemComposicao {
  identidade: "vitral" | "decalque" | "botica" | "xilogravura";
}

/**
 * Composição editorial da `lancheria-chapa-burger`: knobs do DESENHO,
 * nunca conteúdo do lead. Cada knob troca o layout de UMA seção — é o que
 * faz as quatro variantes serem quatro TIPOS DE CASA (recorrência, pressa,
 * ocasião, impulso) e não quatro paletas.
 *
 * Existe como parâmetro tipado, e não como quatro caminhos de render, pela
 * mesma razão da tatuagem e da barbearia: o contrato de seções é da SKIN.
 * A variante move, redimensiona e retextura; não renomeia, não remove, não
 * inventa. Ver "Critério de drasticidade" em docs/plano-chapa-burger.md §5.
 *
 * Chama-se `chapa` e não `lancheria`: esse campo já existe (`TemaLancheria`)
 * e é o que `temaCalibrado()` (./variantes.ts) testa para decidir se a skin
 * vem de pacote calibrado — usar o mesmo nome esconderia os controles de
 * tipografia do editor por engano.
 */
export interface ChapaComposicao {
  /** Abertura: cartaz de tela cheia / ficha de balcão / cisão foto+tipografia / pilha sobre campo de cor. */
  abertura: "cartaz" | "ficha" | "cisao" | "pilha";
  /** Cardápio: grade de 3 colunas / comanda de uma coluna / editorial alternado / mural de 2 colunas. */
  cardapio: "grade" | "comanda" | "editorial" | "mural";
  /** Bebidas: trilho horizontal / chips em linha / carta tipográfica sem foto / grade 4-up. */
  bebidas: "trilho" | "chips" | "carta" | "grade4";
  /** Acompanhamentos: trilho horizontal / quadros pequenos em grade / linha discreta sob o cardápio / tira sangrada rolante. */
  acompanhamentos: "trilho" | "quadros" | "linha" | "tira";
  /** Contato: rodapé em três colunas / tarja de uma linha / fecho centralizado / bloco "onde estamos hoje". */
  contato: "rodape" | "tarja" | "fecho" | "bloco";
}

/**
 * Composição editorial da `multimarcas-vortice`: knobs do DESENHO, nunca
 * conteúdo do lead. Cada knob troca o layout de UMA seção — é o que faz as
 * quatro variantes serem quatro TIPOS DE LOJA (seminovos premium, pátio de
 * bairro, boutique de esportivos, picapes e utilitários) e não quatro
 * paletas.
 *
 * Existe como parâmetro tipado, e não como quatro caminhos de render, pela
 * mesma razão da tatuagem, da barbearia e da chapa burger: o contrato de
 * seções é da SKIN. A variante move, redimensiona e retextura; não
 * renomeia, não remove, não inventa. Ver "Critério de drasticidade" em
 * docs/plano-multimarcas.md §6 — as NOVE seções da skin têm layout
 * diferente entre as quatro variantes, uma a mais que o portão pede
 * (abertura/estoque/destaque/avaliação seguram o mínimo mesmo se alguma
 * linha escorregar na execução).
 */
export interface MultimarcasComposicao {
  /** Abertura: tipográfica (nome + diagonal + velocímetro selo) / busca (faixas de preço) / foto sangrada / dividida (nome + foto emoldurada). */
  abertura: "tipografica" | "busca" | "sangrada" | "dividida";
  /** Estoque: grade de 3 colunas / lista densa com parcela em destaque / vitrine de um carro por linha / tabela com miniatura. */
  estoque: "grade" | "lista" | "vitrine" | "tabela";
  /** Vantagens: grade de 4 numerados / faixa de 4 linhas curtas / lista editorial numerada / grade 2×2 com número grande. */
  vantagens: "grade" | "faixa" | "editorial" | "quadrantes";
  /** Números: linha de 3 contadores / selos em pílula / numerais gigantes em coluna / placar em grade com borda. */
  numeros: "linha" | "selos" | "coluna" | "placar";
  /** Destaque (ficha técnica): cartão horizontal / tira "oferta da semana" / catálogo de página inteira / ficha de pátio (tabela larga). */
  destaque: "cartao" | "tira" | "catalogo" | "ficha";
  /** Simulador: dois cartões lado a lado / uma coluna com resultado acima / painel horizontal compacto / cartão único ao lado do texto. */
  simulador: "cartoes" | "coluna" | "painel" | "lateral";
  /** Avaliação (venda seu carro): faixa no acento + marquee / tarja com CTA / linha discreta + marquee lenta / formulário de troca em cartão grande. */
  avaliacao: "faixa" | "tarja" | "linha" | "formulario";
  /** Depoimentos: carrossel arrastável / três cartões empilhados / citação gigante por vez / tira com o veículo em destaque sobre o autor. */
  depoimentos: "carrossel" | "empilhado" | "citacao" | "tira";
  /** Contato: rodapé em duas colunas / tarja de uma linha / fecho centralizado / bloco "onde fica o pátio". */
  contato: "rodape" | "tarja" | "fecho" | "bloco";
}

/**
 * Composição da `tatuagem-pigmento-vivo`: onze seções, quatro desenhos por
 * seção e um único caminho de render. Nenhum valor coincide com o análogo
 * da `TatuagemComposicao` — ver a tabela de separação em
 * docs/plano-tatuagem-pigmento-vivo.md §4.
 */
export interface PigmentoComposicao {
  abertura: "mancha" | "sobreposicao" | "cartela" | "medalhao" | "banho" | "discos";
  portfolio: "trilha" | "vitrine" | "manchas" | "mesa";
  investimento: "gotas" | "regua" | "etiquetas" | "selos";
  processo: "onda" | "camadas" | "quadrinhos" | "ciclo";
  manifesto: "circulo" | "grifo" | "pilha" | "carta";
  estilos: "mostruario" | "bento" | "paleta" | "baralho";
  artistas: "assinaturas" | "monogramas" | "bandeiras" | "livro";
  depoimentos: "bilhetes" | "conversa" | "coro" | "caderno";
  faq: "acordeao" | "fichas" | "manchete" | "respostas";
  agendar: "gota" | "talao" | "diagonal" | "postal";
  contato: "assinatura" | "recibo" | "letreiro" | "colofao";
}

/**
 * Tokens de pigmento da `tatuagem-pigmento-vivo`: os TONS VIVOS, separados
 * da `paleta` (que guarda só as TINTAS legíveis — a mesma cor, escurecida/
 * clareada até ≥4,5:1). Texto, número, estrela e ícone usam a tinta
 * (`paleta.destaque`/`acentoSecundario`/`acentoTerciario`); só mancha e
 * campo de cor usam o vivo. Existe como campo PRÓPRIO, e não dentro de
 * `ThemePaleta`, porque nada que lê `paleta` hoje (editor, LED, barra) pode
 * herdar uma cor que reprova contraste por engano — ver
 * docs/plano-tatuagem-pigmento-vivo.md §2 (regra 1) e §17 D6.
 *
 * Os knobs de `PigmentoComposicao` vivem no mesmo namespace: a variante
 * define a linguagem inteira (forma + pigmento), enquanto a paleta segue
 * guardando apenas as tintas que podem carregar texto.
 */
export interface PigmentoTokens extends PigmentoComposicao {
  /** As três cores vivas, na mesma ordem do ciclo de pigmentos da paleta. */
  manchas: readonly [string, string, string];
}

/**
 * Composição da `advocacia-acervo`: um knob por seção, mais o TOM das
 * gravuras (traço escuro em fundo claro, luz clara em fundo escuro).
 */
export interface AdvocaciaComposicao {
  tom: "escura" | "clara";
  abertura: "gravura" | "eixo" | "assinatura" | "ficha" | "placa" | "ponta";
  areas: "grade" | "indice" | "titulos" | "tabela";
  escritorio: "lado" | "moldura" | "carta" | "quadro";
  metodo: "linha" | "alternada" | "numerais" | "colunas";
  artigos: "faixa" | "estante" | "destaque" | "protocolo";
  duvidas: "lateral" | "central" | "aberta" | "colunas";
  contato: "dupla" | "cartao" | "frase" | "tarja";
}

/**
 * Composição da `estetica-estudio-nove`: um DESENHO por variante, cada um
 * com a própria folha (`src/components/demos/estetica/desenhos/`). Um knob
 * só, e não um por seção: as quatro identidades não trocam peças entre si.
 */
export interface EsteticaComposicao {
  desenho: "pauta" | "leque" | "azulejo" | "toalha";
}

/**
 * Composição da `automotiva-reflexo`: um knob por seção, mais a ARTE, que diz
 * em qual das quatro linguagens (luz, linha, cor, matéria) os slots de
 * imagem são desenhados enquanto o operador não sobe foto própria.
 */
export interface AutomotivaComposicao {
  arte: "farol" | "prancha" | "faixa" | "gota";
  abertura: "palco" | "prancheta" | "pista" | "lente" | "bloco" | "vertical";
  servicos: "lista" | "tabela" | "placas" | "carta";
  resultado: "cena" | "pranchas" | "triptico" | "gotas";
  processo: "luz" | "quadro" | "numeros" | "camadas";
  duvidas: "lateral" | "aberta" | "blocos" | "central";
  contato: "letreiro" | "carimbo" | "campo" | "convite";
}

/** Tokens visuais de um tema de skin. */
export interface Theme {
  /** Knobs da identidade, injetados pela definição da skin. Nunca por URL pública. */
  lancheria?: TemaLancheria;
  barbearia?: BarbeariaComposicao;
  barbearia2?: Barbearia2Composicao;
  barbearia3?: Barbearia3Composicao;
  petshop?: PetshopComposicao;
  imobiliaria?: ImobiliariaComposicao;
  tatuagem?: TatuagemComposicao;
  chapa?: ChapaComposicao;
  multimarcas?: MultimarcasComposicao;
  pigmento?: PigmentoTokens;
  advocacia?: AdvocaciaComposicao;
  estetica?: EsteticaComposicao;
  automotiva?: AutomotivaComposicao;
  /**
   * Formatos e acabamento desta demo (ver ./composicao). Só existe quando ela
   * tem composição: sem o campo, a skin desenha exatamente como antes.
   */
  composicao?: ComposicaoNoTema;
  id: string;
  nome: string;
  paleta: ThemePaleta;
  /**
   * Só com cor do site escolhida (`TemaPatch.corSite`): `paleta` já vem
   * pintada, e isto é o que a skin passa a `folhaNaCor` para as cores que
   * estão escritas na folha dela. Nenhum preset declara.
   */
  corSite?: CorSiteDoTema;
  fontes: ThemeFontes;
  /** Raio de borda base (ex.: "0px" editorial, "12px" soft). */
  raio: string;
  densidade: Densidade;
  /** Nível de animação (entradas de seção, hovers, transições). */
  animacao: Animacao;
  /** Intro/splash de abertura do template ligada? */
  intro: boolean;
  /** Estilo do hover animado de cards/botões. */
  hover: HoverEstilo;
  /** Animação de clique em botões/CTAs. */
  clique: CliqueEstilo;
  /**
   * Efeito sutil de fundo: id de um efeito do registro
   * (`src/lib/demos/efeitos/registry.ts`, ex.: "gradiente"/"particulas"/
   * "aura"/"grao") ou "nenhum" (desligado). A intensidade (0-3) NÃO mora
   * aqui — é resolvida à parte, a partir de `TemaPatch.fundoEfeitoIntensidade`
   * com default vindo do nicho recomendado do efeito (ver
   * `intensidadePadrao` no registro) — presets não precisam declará-la.
   */
  fundoEfeito: string;
  /** Estilo/escala/alinhamento do título hero (texto continua em DemoData). */
  heroTitulo: HeroTituloTema;
  /**
   * Bordas com luz LED na cor de destaque, reagindo a scroll (intensidade)
   * e clique (pulso). CSS puro, custo baixo em mobile; desligado por
   * completo em prefers-reduced-motion. Default "desligado".
   */
  led: LedPreset;
  /**
   * Estilo visual do LED: id de um estilo do registro
   * (`src/lib/demos/led/registry.ts`, ex.: "barra"/"dissipado"/"cantos"/
   * "moldura"). Independente do nível (`led` acima, que liga/desliga e
   * escala intensidade) — o estilo é só a FORMA, o nível continua
   * controlando se aparece e o quanto. "barra" é o estilo original (única
   * opção antes deste registro existir).
   */
  ledEstilo: string;
  /**
   * Modo de cor do EFEITO de fundo (ver CoresModoValor). Ausente = `tema`
   * — o efeito deriva da paleta, como sempre foi. Vale pra qualquer efeito
   * do registro: nenhum efeito conhece este campo, a resolução acontece na
   * camada que monta o efeito (ver `lib/demos/efeitos/EfeitoCamada.tsx`).
   */
  efeitoCores?: CoresModoValor;
  /**
   * Modo de cor do LED (mesmo contrato de `efeitoCores`, namespace
   * próprio: efeito e LED podem estar em modos diferentes). Resolvido
   * dentro de `lib/demos/led/LedEdges.tsx`, que só redefine `--d-accent`
   * localmente — o CSS dos estilos de LED não muda por causa disso.
   */
  ledCores?: CoresModoValor;
  /**
   * Cor da barra do navegador na rota pública (ver BarraCorValor e
   * `lib/demos/barra`). Ausente = `automatico`: a barra acompanha a seção
   * em foco durante a rolagem. Nenhum preset declara — como os modos de
   * cor acima, é escolha do editor.
   */
  barraCor?: BarraCorValor;
  /** Só `false`: a demo não mostra o botão flutuante de WhatsApp. */
  botaoWhatsapp?: false;
}

/** Props que TODO componente de skin recebe. */
export interface SkinProps {
  data: DemoData;
  theme: Theme;
  /**
   * Idioma-alvo (BCP-47) da demo — ver `idiomaEfetivoDemo` em
   * `lib/demos/idioma.ts`. Usado só pela microcópia de CHROME do
   * componente (`lib/demos/microcopy.ts` — indicadores de scroll, rodapé,
   * "X de 5 estrelas"…); o CONTEÚDO em si (`data`) já chega no idioma
   * certo, seja pela IA ou pelo texto que o operador digitou. Ausente =
   * `microcopiaDemo` cai no default `pt` (mesmo comportamento de antes
   * desta prop existir — cobre testes/preview que ainda não a mandam).
   */
  idioma?: string;
  /**
   * Moeda (ISO 4217) da demo — ver `moedaDaDemo` em `lib/demos/moeda.ts`.
   * Usada só para formatar `DemoServico.precoValor` via
   * `formatarPrecoServico` (`lib/demos/precos.ts`); ausente cai no default
   * `MOEDA_PADRAO` ("BRL", `@/lib/moeda`) — mesmo espírito de `idioma`.
   */
  moeda?: string;
  /**
   * Como o cliente agenda, quando a página tem o que aplicar (ver
   * ./agendaNaPagina). Ausente = a página de sempre, byte a byte. A skin só
   * marca os botões com `marcaDoBotao` (./marcaAgenda) e desenha a agenda à
   * vista; o que cada botão abre se decide fora dela.
   */
  agenda?: AgendaNaSkin;
}

/** Os textos de uma seção na versão "site": só o que muda. `itens` é por posição. */
export type SecaoNoSite = Partial<
  Pick<DemoSecao, "rotulo" | "titulo" | "texto" | "cta" | "ctaSecundaria">
> & { itens?: Readonly<Record<number, Partial<DemoItem>>> };

/**
 * O que muda numa personalidade quando o cliente agenda pelo site (ver
 * ./agendaPor): a camada de EXEMPLO na versão "site", abaixo do lead e do que
 * a pessoa escreveu, e que botões dela são do WhatsApp.
 */
export interface AgendaDaVariante {
  /**
   * Slots (`secao.cta`, `secao.ctaSecundaria`) cujo texto padrão nomeia o
   * WhatsApp como CONVERSA. Todo outro botão que leva ao contato é de agendar.
   */
  botoesZap?: readonly string[];
  /**
   * Slots de agendar que dizem QUAL ferramenta abrem ("Agendar consulta" abre
   * a agenda num ramo que começa pela triagem). Os outros abrem a primeira. Se
   * a pessoa trocou a primeira ferramenta da demo, vale a escolha dela.
   */
  abre?: Readonly<Record<string, ModuloId>>;
  slogan?: string;
  secoes?: Readonly<Record<string, SecaoNoSite>>;
}

/**
 * Um flutuante decorativo lateral (imagem com leve parallax vertical no
 * scroll, ancorada na borda inferior de uma seção — fiel ao efeito de
 * comida flutuando nas laterais do material bruto da lancheria). O slot
 * aponta pra uma chave normal de DemoData.imagens (editável no editor como
 * qualquer outra imagem, mesmo upload/placeholder); posição, tamanho e
 * rotação são decorativos e fixos pela skin, não conteúdo do usuário.
 */
export interface DecorativeFloatDef {
  /** Chave em DemoData.imagens (e em SkinDefinition.demoDataExemplo.imagens). */
  slot: string;
  /** Seção (SkinSecaoDef.id) em que o flutuante é ancorado. */
  secaoId: string;
  lado: "esquerda" | "direita";
  /** Tamanho máximo em px — escala pra baixo em telas estreitas via clamp(). */
  tamanho: number;
  /** Rotação fixa em graus. */
  rotacao: number;
}

/**
 * Uma seção declarada pela skin, na ordem default de render. O editor usa
 * esta lista para reordenar/ocultar seções e oferecer alinhamento; a
 * validação do PUT usa `alignOptions` para rejeitar alinhamento onde a
 * skin não suporta.
 */
export interface SkinSecaoDef {
  /** Chave da seção em DemoData.secoes (e em ordemSecoes). */
  id: string;
  /** Nome legível no editor (ex.: "Filosofia"). */
  nome: string;
  /** Fixa = não reordenável nem ocultável (ex.: hero de abertura). */
  fixa?: boolean;
  /** Alinhamentos que a skin suporta nesta seção; ausente = sem opção. */
  alignOptions?: readonly Alinhamento[];
  /**
   * Animações de entrada que a skin suporta nesta seção; ausente = sem
   * seletor no editor. Uma seção com sticky interno, por ex., só declara
   * opções sem transform ("fade"/"typewriter") — ver SectionReveal.
   */
  entradaOptions?: readonly AnimacaoEntrada[];
}

/**
 * Arranjo default de seções de uma variante: a MESMA lista de ids do
 * contrato da skin (`SkinDefinition.secoes`), em outra ordem, com algumas
 * podendo nascer ocultas. É a metade "composição" do que uma variante pode
 * mudar — a outra é textura/paleta, que vive no `Theme` dela.
 */
export interface VarianteArranjo {
  /**
   * PERMUTAÇÃO dos ids de `SkinDefinition.secoes` — todos, inclusive as
   * fixas (que continuam na posição default no render; ver `ordemEfetiva`).
   * Nem renomeia nem remove: id fora do contrato, id faltando ou id
   * repetido é erro de contrato, pego pelo teste das variantes.
   */
  ordem: readonly string[];
  /** Seções que nascem ocultas nesta variante. Só ids de seção NÃO-fixa. */
  ocultas?: readonly string[];
}

/**
 * Imagem padrão por slot, por modo: `{ foto: { hero: "/demos/…/foto/x.webp" } }`.
 * Modo ou slot ausente = a regra geral (`baseImagemSlot`, em ./imagens-modo.ts).
 */
export type ImagensPadrao = Partial<Record<ImagensModo, Readonly<Record<string, string>>>>;

/**
 * Uma VARIANTE de skin — o eixo que substitui o preset de tema quando uma
 * skin tem mais de um mundo visual sobre o MESMO contrato de seções e de
 * slots (ver "Variante de skin" em ARCHITECTURE.md).
 *
 * A variante OCUPA O LUGAR DO PRESET: `id` é o id do `Theme` dela, e é o que
 * `LeadDemo.themeId` persiste — nenhum campo novo no banco, e `getTheme`
 * continua resolvendo pelo mesmo caminho de sempre.
 *
 * O que uma variante PODE mudar: paleta, tipografia e textura (tudo no
 * `theme`), a composição (`arranjo`) e o conteúdo de exemplo (`exemplo`).
 * O que ela NÃO PODE: renomear, remover ou inventar seção, e mudar o
 * conjunto de slots. Essa é a trava, e ela é testada — não é convenção.
 */
export interface SkinVariante {
  /** Id da variante = id do `theme` dela (a variante É o preset). */
  id: string;
  nome: string;
  descricao?: string;
  /**
   * Fundo da variante. O registro exige que uma skin com variantes tenha
   * ao menos uma `claro` e uma `escuro` — quem escolhe a demo precisa dos
   * dois mundos, não de quatro tons do mesmo.
   */
  fundo: "claro" | "escuro";
  /** Paleta + texturas. `theme.id` é sempre igual ao `id` acima. */
  theme: Theme;
  /** Arranjo default de seções (ver VarianteArranjo). */
  arranjo: VarianteArranjo;
  /**
   * Camada de EXEMPLO da variante — é ela que entra como camada 1 de
   * `montarDemoData`, ABAIXO de `dadosDoLead` e do patch do editor (ver
   * `exemploDaSkin` em ./variantes.ts). Já vem com o `arranjo` aplicado em
   * `ordemSecoes`/`secoes[].oculta`, que é a forma que o editor persiste:
   * o operador reordena por cima da variante como reordenaria qualquer skin.
   */
  exemplo: DemoData;
  /**
   * As fotos (e, se quiser, os gráficos) desta variante. É aqui que uma skin
   * mostra imagem diferente em cada personalidade: `exemplo.imagens` continua
   * igual em todas. `criarVariante` copia para o exemplo.
   */
  imagensPadrao?: ImagensPadrao;
  /** Miniatura da variante no seletor da aba Tema e na escolha de skin. */
  thumbnail: string;
  /**
   * Modos de cor da camada decorativa reprovados no portão de fps NESTA
   * variante (mesmo contrato de `EfeitoDefinition.modosDeCorReprovados`).
   * O veredito do portão é por CÉLULA — variante × modo: um modo que
   * reprova é desabilitado sozinho, a variante inteira nunca é.
   */
  modosDeCorReprovados?: readonly string[];
  /** Por que os modos acima reprovaram — texto curto, mostrado no editor. */
  motivoModosReprovados?: string;
  /**
   * Slots de imagem que a COMPOSIÇÃO desta variante não desenha, e o aviso
   * a mostrar na aba Imagens do editor.
   *
   * Existe porque uma variante decide EXIBIR, nunca se o slot existe (o
   * contrato de slots é o mesmo nas quatro — ver a trava). Sem o aviso, o
   * operador sobe uma foto, não vê nada mudar e conclui que está quebrado.
   *
   * O valor é o MOTIVO, fechado em enum, e não um texto livre por variante:
   * a frase mora num lugar só (o editor) e não tem como divergir.
   *   - `nenhum`     — a composição não desenha este slot em lugar nenhum;
   *   - `so-titulo`  — não aparece como foto, mas segue preenchendo as
   *                    letras do título (ver "Vídeo-no-título").
   *
   * É declaração VERIFICADA, não comentário: `scripts/qa-tatuagem.mjs` mede
   * a caixa de cada slot no navegador COM JAVASCRIPT DESLIGADO e exige zero
   * para o que está declarado aqui e maior que zero para o que não está.
   */
  imagensOcultas?: Readonly<Record<string, "nenhum" | "so-titulo">>;
}

/**
 * Ajustes de tema por cima do preset escolhido (LeadDemo.tema). Fontes
 * vêm da lista curada (ids de DEMO_FONTES em ./fontes.ts); `destaque` é a
 * cor primária em hex — o ink sobre ela é recalculado por contraste
 * (ver aplicarTema em ./tema.ts).
 */
export interface TemaPatch {
  /** Comida (preço/CTA) e sistema (medição/estado), sem accent genérico. */
  quente?: string;
  frio?: string;
  /** Id da fonte curada para títulos (fontes.display). */
  fonteDisplay?: string;
  /** Id da fonte curada para o corpo (fontes.corpo). */
  fonteCorpo?: string;
  /**
   * Cor do site (#rrggbb), a do letreiro: leva a paleta INTEIRA da
   * personalidade para a família dela (ver ./corSite.ts). Ausente = as cores
   * da personalidade.
   */
  corSite?: string;
  /**
   * Cor dos botões (#rrggbb): substitui paleta.destaque, e entra DEPOIS de
   * `corSite`, então as duas convivem (fundo do letreiro e botão).
   */
  destaque?: string;
  /** Raio de borda base — um de TEMA_RAIOS (./tema.ts). */
  raio?: string;
  densidade?: Densidade;
  animacao?: Animacao;
  /** Liga/desliga a intro/splash de abertura do template. */
  intro?: boolean;
  hover?: HoverEstilo;
  clique?: CliqueEstilo;
  /** Id de um efeito do registro (ver Theme.fundoEfeito) ou "nenhum". */
  fundoEfeito?: string;
  /**
   * Intensidade (0-3) do efeito escolhido em `fundoEfeito`. Ausente =
   * default calculado do nicho da skin (`intensidadePadrao` no registro
   * de efeitos) — não precisa persistir o caso comum. Ignorado quando
   * `fundoEfeito` é "nenhum"/ausente.
   */
  fundoEfeitoIntensidade?: 0 | 1 | 2 | 3;
  /**
   * Cores do efeito "aura" — ver AuraCoresValor. Só tem efeito quando
   * `fundoEfeito` é "aura"; ignorado (mas ainda válido de persistir) pros
   * demais efeitos. Ausente = deriva do tema (paleta.destaque/
   * acentoSecundario), como antes deste controle existir.
   */
  auraCores?: AuraCoresValor;
  /**
   * Modo de cor do efeito de fundo — vale para QUALQUER efeito do
   * registro (ver Theme.efeitoCores e `lib/demos/cores/modos.ts`).
   * Ausente/`{ modo: "tema" }` = deriva da paleta, como antes deste
   * controle existir. Quando o modo é diferente de `tema`, ele VENCE o
   * `auraCores` acima (que continua valendo no modo `tema`, pra não mudar
   * demo nenhuma já publicada com cores de aura escolhidas).
   */
  efeitoCores?: CoresModoValor;
  /** Modo de cor do LED (mesmo contrato de `efeitoCores`). */
  ledCores?: CoresModoValor;
  /**
   * Cor da barra do navegador na rota pública (ver BarraCorValor).
   * Ausente/`{ modo: "automatico" }` = a barra acompanha a seção em foco.
   */
  barraCor?: BarraCorValor;
  /** Só `false` é gravado: esconde o botão flutuante de WhatsApp. */
  botaoWhatsapp?: false;
  /** Ajustes do título hero por cima do preset (fonte/escala/alinhamento). */
  heroTitulo?: Partial<HeroTituloTema>;
  led?: LedPreset;
  /** Id de um estilo do registro de LED (ver Theme.ledEstilo) — "barra"/"dissipado"/"cantos"/"moldura". */
  ledEstilo?: string;
}

/** Entrada do registro de skins (ver ./registry.tsx). */
export interface SkinDefinition {
  /** Escopo regional explícito de uma skin ainda sem localização. */
  localeFixo?: { idioma: string; moeda: string };
  id: string;
  /** Nicho a que a skin se destina (ex.: "barbearia"). */
  nicho: string;
  /**
   * Sinônimos do nicho, escritos à mão (conhecimento do OPERADOR — nunca
   * gerado por IA: seria uma chamada por noite para uma resposta que não
   * muda, e um casamento errado manda a demo da skin errada para um
   * negócio real). Usado por `skinsDoNicho` (./nicho.ts) para casar o
   * nicho de busca (texto livre digitado pelo operador) com a skin, além
   * do próprio `nicho` acima — comparação sempre EXATA depois de
   * normalizar (minúsculas, sem acento, sem espaço/hífen), nunca
   * substring. Lista vazia = só o `nicho` casa. Skins do mesmo nicho podem
   * compartilhar sinônimos; nenhum sinônimo pode colidir com o nicho ou os
   * sinônimos de uma skin de OUTRO nicho (ver o teste de contrato).
   */
  sinonimos: string[];
  nome: string;
  descricao?: string;
  /**
   * Carrega o componente PESADO da skin — sob demanda, nunca no import
   * estático do registro. Mesmo princípio de `efeitos/dynamicComponents.tsx`
   * (o `import()` por extenso, escrito no nível superior do módulo, é o que
   * deixa o bundler casar um chunk próprio pra cada skin): quem só precisa
   * de metadado (id/nome/tema/thumbnail — ex.: o seletor de skin, a aba
   * Tema do editor) nunca paga o custo de baixar o JSX e os subcomponentes
   * "interactive" de UMA skin sequer, muito menos das outras oito.
   *
   * Não é `next/dynamic`/`React.lazy`: a skin PRECISA sair completa no HTML
   * de quem renderiza no servidor (rota pública, captura de tela, prévia do
   * link) sem depender de hidratação — Suspense em streaming SSR resolve a
   * troca via um `<script>` que só um NAVEGADOR executa, e um leitor de
   * prévia/captura não roda JavaScript. Por isso todo chamador do servidor
   * dá `await` aqui ANTES de montar o elemento (ver `resolverDemo` em
   * `app/demo/comum.tsx`), nunca dentro da árvore React.
   */
  componente: () => Promise<ComponentType<SkinProps>>;
  themeDefault: Theme;
  /** Presets oferecidos na ficha do lead (inclui o default). */
  themePresets: Theme[];
  /**
   * VARIANTES desta skin — opt-in, ausente = a skin não tem o eixo e
   * `themePresets` são presets de tema comuns (ver SkinVariante).
   *
   * Quando presente, a variante ocupa o lugar do preset: `themePresets` é
   * derivado daqui (`variantes.map(v => v.theme)`, na mesma ordem) e
   * `themeDefault`/`demoDataExemplo` são os da primeira. Tudo que já lia
   * `themePresets`/`getTheme` continua funcionando sem saber de variante;
   * quem precisa do arranjo e do exemplo por variante usa ./variantes.ts.
   */
  variantes?: readonly SkinVariante[];
  /** IDs históricos resolvem para o preset/variante canônico, sem migrar o banco. */
  themeAliases?: Readonly<Record<string, string>>;
  demoDataExemplo: DemoData;
  /**
   * Campos OPCIONAIS de identidade que esta skin desenha. Ausente = nenhum:
   * o editor e o diálogo de demo avulsa não oferecem o controle (seria um
   * campo que não muda nada na página).
   */
  camposIdentidade?: readonly "registroProfissional"[];
  /**
   * Restrições obrigatórias de TEXTO (ex.: publicidade regulada por
   * conselho profissional), uma frase por item. Entram no prompt da
   * sugestão por IA e no da tradução (ver `lib/ai/regrasTexto.ts`).
   * Ausente = o prompt da skin não muda em nada.
   */
  regrasTexto?: readonly string[];
  /**
   * A skin nunca desenha o preço dos serviços. O contrato continua exigindo
   * preço no exemplo; isto só tira o controle do editor.
   */
  semPreco?: true;
  /** Seções da skin, na ordem default de render (contrato do editor). */
  secoes: SkinSecaoDef[];
  /**
   * A skin implementa animação de ENTRADA por seção (`DemoSecao.animacao`,
   * o liga/desliga da aba Estrutura)? Ausente = sim, que é o caso das oito
   * skins nativas: cada uma envolve suas seções em `SecaoMarcada` +
   * `SectionReveal` e emite `data-d-secao-anim`.
   *
   * `false` para skin cujo componente vem de um pacote externo e monta as
   * próprias seções — ela marca `data-d-secao` (a âncora de captura), mas
   * não tem wrapper de entrada onde pendurar a animação. Sem isso o painel
   * mostraria um botão que não faz nada.
   */
  animacaoPorSecao?: false;
  /** Limites de escala do título hero oferecidos na aba Tema do editor. */
  heroEscalaLimites: { min: number; max: number };
  /**
   * Slots de vídeo-no-texto que esta skin suporta (opt-in — ausente/vazio
   * = a skin não oferece o efeito). Cada id é uma chave de DemoData.videos
   * (ex.: "titulo"). Upload via /api/leads/[id]/demo/videos valida contra
   * esta lista, igual a `imagens` mas sem placeholder — sem vídeo no slot,
   * a skin cai no fallback (imagem correspondente ou cor sólida).
   */
  videoSlots?: readonly string[];
  /** Miniatura estática (ex.: /demos/<nicho>/thumb.svg) pro passo de escolha de skin no fluxo de criação. */
  thumbnail: string;
  /**
   * Ids de DEMO_FONTES (ver ./fontes.ts) curados para o nicho desta skin —
   * 4 a 6 fontes que combinam com o estilo do negócio (ex.: góticas/
   * condensadas para tatuagem, serifas clássicas para barbearia, displays
   * arredondadas para lanchonete). O seletor de fontes do editor mostra
   * essas primeiro, numa seção "Recomendadas para este nicho", com o
   * restante da lista curada abaixo. Ausente/vazio = sem destaque (mostra
   * a lista inteira, sem seção de recomendadas).
   */
  fontesRecomendadas?: readonly string[];
  /**
   * Flutuantes decorativos (imagens com leve parallax nas laterais das
   * seções — ver DecorativeFloatDef) — opt-in por skin, ausente/vazio =
   * a skin não usa o efeito. Cada slot é editável em DemoData.imagens
   * como qualquer outro (upload/placeholder), só posição/tamanho/rotação
   * vêm fixos daqui.
   */
  decorativeFloats?: readonly DecorativeFloatDef[];
  /**
   * Fontes DEFAULT de CADA VARIANTE, quando elas mudam por variante — opt-in
   * (ausente = as fontes vêm do pacote sempre-carregado
   * `src/app/demo/fonts/core.ts`, como em toda skin sem esse eixo).
   *
   * Import dinâmico por dentro, no mesmo espírito de `componente` acima:
   * `resolverDemo`/o harness de QA/o preview do editor dão `await` aqui
   * ANTES de montar o elemento, então só o `.woff2` da variante ATIVA entra
   * no HTML da requisição — as outras nunca chegam a ser buscadas nem
   * pré-carregadas. Devolve as classes CSS var (`.variable` de cada
   * `next/font/local`) já prontas para aplicar num ANCESTRAL do componente
   * da skin (nunca dentro dele — o componente continua síncrono).
   *
   * `extras` são as fontes que só algum FORMATO da composição pede (ver
   * `FormatoSecao.fonte`): carregadas quando o formato está em uso.
   */
  fontesVariante?: (themeId: string | undefined, extras?: readonly string[]) => Promise<string>;
  /**
   * COMPOSIÇÃO: os formatos de cada seção, o acabamento e as ordens que esta
   * skin aceita (ver ./composicao). Opt-in: skin sem declaração não muda em
   * nada e a tela não mostra o bloco.
   */
  composicao?: ComposicaoDaSkin;
  /**
   * Por id de variante (ou do tema default, na skin sem variantes): os textos
   * na versão "site" e a classe dos botões (ver ./agendaPor). Toda skin nova
   * traz; o teste `agenda-textos` reprova quem ainda manda ao WhatsApp.
   */
  agenda?: Readonly<Record<string, AgendaDaVariante>>;
  /** Desenha os próximos horários na página (`AgendaAVista`), num modo com site. */
  agendaAVista?: true;
  /** Leva os formatos aos knobs da skin (`theme.advocacia`…). Vem junto de `composicao`. */
  comporTema?: (theme: Theme) => Theme;
}

/**
 * Overrides parciais de DemoData salvos na ficha. `secoes` mescla por chave
 * (campos informados sobrescrevem; `itens` substitui a lista inteira);
 * `imagens` mescla por slot; `servicos`/`depoimentos` substituem a lista.
 */
export type DemoDataPatch = Partial<DemoData>;

/**
 * Canal pelo qual um token de envio é disponibilizado — ver `EnvioDemo.canal`.
 * Cada canal mantém seu próprio token "vigente", consumido de forma
 * independente (ver `envioVigente` em ./envio.ts e `registrarVisitaDemo` em
 * lib/leads/repo.ts): copiar o link não queima o token que está na mensagem
 * de WhatsApp já montada, e vice-versa.
 */
export type EnvioCanal = "link" | "whatsapp";

export const ENVIO_CANAIS: readonly EnvioCanal[] = ["link", "whatsapp"];

/** Um token de envio gerado — ver `LeadDemo.envios`. */
export interface EnvioDemo {
  token: string;
  geradoEm: string;
  /**
   * Canal que gerou este token ("Copiar link" da ficha/lista de demos vs.
   * botão "Chamar no WhatsApp"). Entradas gravadas ANTES desta feature não
   * têm o campo — tratadas como "whatsapp" na leitura (era o único canal
   * que de fato usava token antes; ver `canalDoEnvio` em lib/leads/repo.ts).
   */
  canal: EnvioCanal;
}

/** Configuração da demo de um lead (campo `demo` do doc /leads/{id}). */
export interface LeadDemo {
  skinId: string;
  themeId: string;
  dados: DemoDataPatch;
  /** Ajustes de tema por cima do preset (fontes, cor primária, raio, densidade). */
  tema?: TemaPatch;
  /**
   * O arranjo próprio desta demo, já resolvido (ver ./composicao). Ausente =
   * demo de antes da composição, igual a sempre; `null` = "Original do
   * template" por escolha.
   */
  composicao?: Composicao | null;
  /**
   * Quando o arranjo mudou pela última vez (ISO), escrito pelo servidor. É o
   * que diz se os prints são de antes da mudança. Ausente = nunca mudou.
   */
  composicaoEm?: string;
  /**
   * Como o cliente agenda: pelo site, pelo WhatsApp ou pelos dois (ver
   * ./agendaPor). Ausente = ninguém escolheu: a página pública é a de sempre,
   * e a apresentação usa "ambos".
   */
  agendaPor?: ModoAgenda;
  /**
   * Idioma-alvo (BCP-47) dos textos gerados pela IA — sobrescrita manual do
   * seletor do editor por cima do default derivado do país do endereço do
   * lead (ver `lib/demos/idioma.ts#idiomaPadraoDoLead`). Ausente = usa o
   * default derivado (não precisa persistir o caso comum). Um de
   * `IDIOMAS_SUPORTADOS` (`@/lib/idioma`).
   */
  idioma?: string;
  /**
   * Aba "Simulação" do editor: como a demo se comporta no modo Apresentação
   * (ver lib/simulacao). Ausente = padrão do nicho; toda demo de antes desta
   * feature continua válida sem o campo.
   */
  simulacao?: SimulacaoDemo;
  /** Primeiro save da demo — preservado entre edições (ver saveDemo em repo.ts). */
  criadoEm: string;
  /** Usuário do primeiro save — preservado entre edições (métricas por usuário). */
  criadoPor?: string;
  atualizadoEm: string;
  /**
   * Histórico de tokens de envio, de TODOS os canais misturados no mesmo
   * array (mais recente primeiro); o "vigente" de um canal é a entrada mais
   * recente com aquele `canal` (ver `envioVigente(demo, canal)` em
   * ./envio.ts). O botão "Copiar link" (ficha e lista de demos) usa o
   * vigente do canal `"link"`; a variável `{demo}` da mensagem de WhatsApp
   * usa o vigente do canal `"whatsapp"` — cada canal consome (rotaciona)
   * seu próprio token independentemente, montado já no carregamento da
   * página, nunca por um fetch no clique (bloqueio de popup em mobile). Uma
   * visita não-interna que bate o token vigente do seu canal "consome" o
   * envio e empurra um token novo (mesmo canal) para o início (ver
   * lib/demos/envio.ts e registrarVisitaDemo em lib/leads/repo.ts);
   * `geradoEm` de cada entrada é a data do "envio" mostrada na timeline de
   * visitas. "Abrir demo" do EDITOR (preview durante a edição) é o único
   * link que continua sem token, de propósito — evita registrar uma visita
   * a cada refresh de preview. Ausente = nunca gerado (demos de antes desta
   * feature — self-heal no próximo save/leitura, ver garantirEnvioToken).
   */
  envios?: EnvioDemo[];
  /**
   * Quem criou a demo: o operador (ausente ou `"manual"` — toda demo de
   * antes da automação) ou a automação do estoque (`"automacao"`, ver
   * `lib/automacao`). Preservado entre edições por `saveDemo`, como
   * `criadoEm`: editar uma demo automática no editor NÃO a torna manual —
   * senão o PUT do editor furaria o portão de aprovação da fila.
   */
  origem?: OrigemDemo;
  /**
   * Aprovação da demo AUTOMÁTICA — só tem sentido com `origem: "automacao"`.
   * A fila só entrega demo automática `"aprovada"` (ver `motivoEstrutural`,
   * `aguardandoAprovacao`). Ausente numa demo automática = pendente.
   */
  aprovacao?: AprovacaoDemo;
  /** Quando `aprovacao` foi decidida (ISO). */
  aprovacaoEm?: string;
  /** Quem decidiu: userId de quem clicou, ou `"automacao"` (aprovação automática). */
  aprovacaoPor?: string;
  /**
   * Id da execução da automação que criou a demo (`/automacaoExecucoes`).
   * É o que torna a unidade idempotente: uma unidade que morreu DEPOIS de
   * gravar a demo e é retomada reconhece a demo como sua, em vez de pular o
   * lead como "já tinha demo".
   */
  execucaoAutomacao?: string;
}

/** Origem de uma demo — ausente vale `"manual"`. */
export type OrigemDemo = "manual" | "automacao";

/** Estado de aprovação de uma demo automática. */
export type AprovacaoDemo = "pendente" | "aprovada" | "reprovada";
