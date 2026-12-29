import type { Composicao } from "@/lib/demos/composicao/types";
import { formatarPrecoServico, trocarValorNoTexto } from "@/lib/demos/precos";

import { diaDe, MIN_DIA, minutoLocal } from "../agenda";
import { comAjustes, lerAjustes, type Ajustes } from "../ajustes";
import type { AvisoPronto } from "../falas/gestor";
import type { FuncaoDoRamo, Marca, Oferta, Ramo, TipoDeNovo } from "../ramos";
import { textoSeguro } from "../texto";
import type { EntradaDoNovo, FotoDoSite } from "../trabalhos";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ItemAgenda } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";
import { indiceDe, inteiro, recusa, soTemChaves, umDe } from "./dados";

/**
 * MÓDULO "SITE" — a área do dono: ele cuida do próprio site na frente do
 * cliente. Aqui só se guarda O QUE MUDOU; o original fica na configuração,
 * intacto. A demo nunca é escrita: desfazer é esquecer as mudanças.
 */

/** Um item como a demo o tem. `origem` diz onde ele mora na página. */
export type ItemDoSite = ItemAgenda & { origem?: string };

/** O que o ramo deixa fazer NESTA demo (ver ../ramos.ts). */
export interface RamoDaSessao {
  novo: TipoDeNovo;
  escolhe: Ramo["escolhe"];
  marcas: Marca[];
  oferta?: Oferta;
  avisos: AvisoPronto[];
  funcoes: FuncaoDoRamo[];
}

/** As versões de "A cara do seu site". A primeira é a demo como está. */
export interface CaraDoSite {
  skinId: string;
  themeId: string;
  /** `semFoto`: espaços de imagem que os formatos dela não mostram. */
  versoes: { composicao?: Composicao; semFoto?: string[] }[];
}

export interface ConfigSite {
  idioma: string;
  moeda: string;
  /** Na mesma ordem de `ConfigAgendamento.itens`. */
  itens: ItemDoSite[];
  /** Carro, imóvel: coisa única, que se vende e sai. */
  catalogo?: true;
  /** Ausentes em sessão aberta antes da área do dono: ali só há o de sempre. */
  ramo?: RamoDaSessao;
  fotos?: FotoDoSite[];
  novo?: EntradaDoNovo;
  /** Só em skin com composição (ver ../versoes.ts). */
  cara?: CaraDoSite;
}

/** Só o que mudou em relação à demo. */
export interface EdicaoDeItem {
  nome?: string;
  valorCent?: number;
  /** Não se escolhe: vendido ou, com `marca`, por outro motivo. */
  vendido?: true;
  marca?: Exclude<Marca, "vendido">;
  /** Em oferta: o preço de antes, que aparece riscado. */
  antesCent?: number;
}

/**
 * Um item que o dono criou. O índice dele na agenda, no pedido e na proposta
 * é `config.itens.length` mais a posição aqui, e não muda nunca: removido, o
 * lugar fica (`fora`), e quem já tinha marcado continua com o nome certo.
 */
export interface ItemNovo extends EdicaoDeItem {
  nome: string;
  /** Id do arquivo (ver ../arquivos.ts). */
  foto?: string;
  texto?: string;
  /** Desenho pronto, à espera de dono: só uma etiqueta no cartão. */
  disponivel?: true;
  fora?: true;
}

/** Hoje o horário é outro. Minutos do dia; vale só no dia em que foi dito. */
export interface HorarioDeHoje {
  dia: number;
  de: number;
  ate: number;
}

export interface EstadoSite {
  /** Pelo índice do item, em texto. */
  itens: Record<string, EdicaoDeItem>;
  novos?: ItemNovo[];
  /** Pelo espaço ORIGINAL da foto; o valor é o id do arquivo. */
  fotos?: Record<string, string>;
  /** A faixa no alto do site. */
  aviso?: string;
  /** Dito pelo dono; ausente, vale o horário de funcionamento. */
  aberto?: boolean;
  /** Quem não atende neste dia, pelo índice em `profissionais`. */
  folga?: { dia: number; quem: number[] };
  /** Agenda do mês fechada: o primeiro minuto em que se volta a marcar. */
  agendaDesde?: number;
  /** Minutos para o pedido sair. */
  espera?: number;
  horario?: HorarioDeHoje;
  /** Como o negócio trabalha, mudado ao vivo (ver ../ajustes.ts). */
  ajustes?: Ajustes;
  /** Qual versão de "A cara do seu site" está no ar; ausente, a da demo. */
  cara?: number;
}

export const MAX_NOME_ITEM = 80;
export const MAX_AVISO = 90;
export const MAX_TEXTO_NOVO = 160;
export const VALOR_ITEM = { min: 1, max: 100_000_000_00 };
/** À vista ao mesmo tempo, e no total da sessão com os removidos. */
export const MAX_NOVOS = 8;
export const MAX_NOVOS_SESSAO = 24;
export const ESPERAS = [20, 30, 40, 60, 90] as const;

type Resultado = { ok: true; estado: EstadoSite } | { ok: false; motivo: MotivoRecusa };

/** O dono pode mudar este item? O genérico não existe na página. */
export const editavel = (item: ItemDoSite | undefined): item is ItemDoSite => !!item?.origem;

const ID_ARQUIVO = /^[a-z0-9]{12,40}$/;
const ehArquivo = (valor: unknown): valor is string => typeof valor === "string" && ID_ARQUIVO.test(valor);

/** Os que estão no site, do mais novo ao mais antigo: a ordem em que aparecem. */
export function novosNoSite({ novos = [] }: Pick<EstadoSite, "novos">): { k: number; novo: ItemNovo }[] {
  return novos.map((novo, k) => ({ k, novo })).filter(({ novo }) => !novo.fora).reverse();
}

/** Os arquivos que o site está mostrando agora. */
export function fotosEmUso({ fotos = {}, novos = [] }: Pick<EstadoSite, "fotos" | "novos">): Set<string> {
  return new Set([...Object.values(fotos), ...novos.flatMap((x) => x.foto ?? [])]);
}

/** Tira do estado as chaves que deixaram de ser mudança. */
function sem<K extends keyof EstadoSite>(estado: EstadoSite, ...chaves: K[]): EstadoSite {
  const resto = { ...estado };
  for (const chave of chaves) delete resto[chave];
  return resto;
}

/** Junta a mudança ao que já havia; o que voltou ao original deixa de ser mudança. */
function comEdicao(estado: EstadoSite, indice: number, original: ItemDoSite, nova: EdicaoDeItem): EstadoSite {
  const { nome, valorCent, vendido, marca, antesCent } = nova;
  const limpa: EdicaoDeItem = {
    ...(nome && nome !== original.nome && { nome }),
    ...(valorCent && valorCent !== original.valorCent && { valorCent }),
    ...(vendido && { vendido, ...(marca && { marca }) }),
    ...(antesCent && { antesCent }),
  };
  const itens = { ...estado.itens };
  delete itens[indice];
  return { ...estado, itens: Object.keys(limpa).length > 0 ? { ...itens, [indice]: limpa } : itens };
}

/** O item como está agora, seja da demo ou criado pelo dono, e como guardar outro no lugar. */
function alvoDe(config: ConfigSite, estado: EstadoSite, item: unknown) {
  const novos = estado.novos ?? [];
  if (!indiceDe(item, config.itens.length + novos.length)) return undefined;
  const k = item - config.itens.length;
  if (k < 0) {
    const original = config.itens[item];
    if (!editavel(original)) return undefined;
    const atual = estado.itens[item] ?? {};
    return {
      atual,
      valorCent: atual.valorCent ?? original.valorCent,
      trocar: (nova: EdicaoDeItem) => comEdicao(estado, item, original, nova),
    };
  }
  const atual = novos[k];
  if (atual.fora) return undefined;
  return {
    atual: atual as EdicaoDeItem,
    valorCent: atual.valorCent,
    trocar: (nova: EdicaoDeItem) => {
      const { nome = atual.nome, valorCent, vendido, marca, antesCent } = nova;
      const { foto, texto, disponivel } = atual;
      const trocado: ItemNovo = {
        nome,
        ...(valorCent && { valorCent }),
        ...(vendido && { vendido, ...(marca && { marca }) }),
        ...(antesCent && { antesCent }),
        ...(foto && { foto }),
        ...(texto && { texto }),
        ...(disponivel && { disponivel }),
      };
      return { ...estado, novos: novos.map((x, i) => (i === k ? trocado : x)) };
    },
  };
}

/** Fora do site, mas não da memória: o índice e o nome continuam valendo. */
const lapide = ({ nome, valorCent }: ItemNovo): ItemNovo => ({ nome, ...(valorCent && { valorCent }), fora: true });

function criar(config: ConfigSite, estado: EstadoSite, dados: Record<string, unknown>): Resultado {
  const { novo, ramo } = config;
  if (!novo || !ramo || !soTemChaves(dados, ["nome", "valorCent", "texto", "arquivo", "disponivel"])) return recusa("invalido");
  const novos = estado.novos ?? [];
  if (novosNoSite(estado).length >= MAX_NOVOS || novos.length >= MAX_NOVOS_SESSAO) return recusa("limite");
  const { valorCent, arquivo, disponivel } = dados;
  const nome = typeof dados.nome === "string" ? textoSeguro(dados.nome, MAX_NOME_ITEM) : "";
  const texto = typeof dados.texto === "string" ? textoSeguro(dados.texto, MAX_TEXTO_NOVO) : "";
  if (!nome || (dados.texto !== undefined && ramo.novo !== "comunicado")) return recusa("invalido");
  if (valorCent === undefined ? novo.preco === "sempre" : !novo.preco || !inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max)) {
    return recusa("invalido");
  }
  if (arquivo === undefined ? novo.foto === "precisa" : !novo.foto || !ehArquivo(arquivo)) return recusa("invalido");
  if (disponivel !== undefined && (disponivel !== true || !ramo.funcoes.includes("disponivel"))) return recusa("invalido");
  return {
    ok: true,
    estado: {
      ...estado,
      novos: [
        ...novos,
        {
          nome,
          ...(valorCent !== undefined && { valorCent: valorCent as number }),
          ...(arquivo !== undefined && { foto: arquivo as string }),
          ...(texto && { texto }),
          ...(disponivel && { disponivel: true as const }),
        },
      ],
      // A lista tem uma foto só: a do item novo entra no lugar dela.
      ...(novo.capa && arquivo !== undefined && { fotos: { ...estado.fotos, [novo.capa]: arquivo as string } }),
    },
  };
}

function trocarFoto(config: ConfigSite, estado: EstadoSite, dados: Record<string, unknown>): Resultado {
  if (!soTemChaves(dados, ["slot", "arquivo"])) return recusa("invalido");
  const { slot, arquivo } = dados;
  if (!config.fotos?.some((f) => f.slot === slot)) return recusa("invalido");
  if (arquivo !== undefined && !ehArquivo(arquivo)) return recusa("invalido");
  const fotos = { ...estado.fotos };
  delete fotos[slot as string];
  if (arquivo !== undefined) fotos[slot as string] = arquivo;
  return { ok: true, estado: { ...sem(estado, "fotos"), ...(Object.keys(fotos).length > 0 && { fotos }) } };
}

/** O que vale só hoje, ou só neste mês. Quem decide que dia é hoje é o relógio da sessão. */
function doDia(
  config: ConfigSite,
  estado: EstadoSite,
  { tipo, dados, em }: EventoSimulacao,
  { config: { agendamento } }: EstadoApresentacao,
): Resultado {
  const funcoes = config.ramo?.funcoes ?? [];
  if (!agendamento) return recusa("invalido");
  const agora = minutoLocal(em, agendamento.offsetMin);
  const hoje = diaDe(agora);

  if (tipo === "folga") {
    const { quem, valor } = dados;
    if (!funcoes.includes("folga") || !soTemChaves(dados, ["quem", "valor"]) || typeof valor !== "boolean") return recusa("invalido");
    if (!indiceDe(quem, agendamento.profissionais.length)) return recusa("invalido");
    const antes = estado.folga?.dia === hoje ? estado.folga.quem : [];
    const agoraFora = [...antes.filter((q) => q !== quem), ...(valor ? [quem] : [])].sort((a, b) => a - b);
    return { ok: true, estado: { ...sem(estado, "folga"), ...(agoraFora.length > 0 && { folga: { dia: hoje, quem: agoraFora } }) } };
  }
  if (tipo === "agendaDoMes") {
    if (!funcoes.includes("agendaDoMes") || !soTemChaves(dados, ["aberta"]) || typeof dados.aberta !== "boolean") return recusa("invalido");
    const data = new Date(agora * 60_000);
    const desde = Date.UTC(data.getUTCFullYear(), data.getUTCMonth() + 1, 1) / 60_000;
    return { ok: true, estado: { ...sem(estado, "agendaDesde"), ...(!dados.aberta && { agendaDesde: desde }) } };
  }
  if (tipo === "espera") {
    const { min } = dados;
    if (!funcoes.includes("espera") || !soTemChaves(dados, ["min"])) return recusa("invalido");
    if (min !== undefined && !ESPERAS.some((e) => e === min)) return recusa("invalido");
    return { ok: true, estado: { ...sem(estado, "espera"), ...(min !== undefined && { espera: min as number }) } };
  }
  const { de, ate } = dados;
  if (!funcoes.includes("horario") || !soTemChaves(dados, ["de", "ate"])) return recusa("invalido");
  if (de === undefined && ate === undefined) return { ok: true, estado: sem(estado, "horario") };
  if (!inteiro(de, 0, MIN_DIA - 1) || !inteiro(ate, 1, MIN_DIA) || de >= ate) return recusa("invalido");
  return { ok: true, estado: { ...estado, horario: { dia: hoje, de, ate } } };
}

function aplicar(
  config: ConfigSite,
  estado: EstadoSite,
  evento: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  const { tipo, dados } = evento;
  if (tipo === "ajustar") {
    const novo = lerAjustes(dados, sessao.config);
    return novo ? { ok: true, estado: { ...estado, ajustes: { ...estado.ajustes, ...novo } } } : recusa("invalido");
  }
  if (tipo === "desfazer") {
    if (!soTemChaves(dados, [])) return recusa("invalido");
    const { ajustes, novos } = estado;
    // Desfazer é do site; como o negócio trabalha continua como o dono deixou.
    return { ok: true, estado: { itens: {}, ...(novos && { novos: novos.map(lapide) }), ...(ajustes && { ajustes }) } };
  }
  if (tipo === "aviso") {
    if (!soTemChaves(dados, ["texto"]) || typeof dados.texto !== "string") return recusa("invalido");
    const aviso = textoSeguro(dados.texto, MAX_AVISO);
    return { ok: true, estado: { ...sem(estado, "aviso"), ...(aviso && { aviso }) } };
  }
  if (tipo === "aberto") {
    const { valor } = dados;
    if (!soTemChaves(dados, ["valor"]) || (valor !== undefined && typeof valor !== "boolean")) return recusa("invalido");
    return { ok: true, estado: { ...sem(estado, "aberto"), ...(typeof valor === "boolean" && { aberto: valor }) } };
  }
  if (tipo === "cara") {
    const { versao } = dados;
    if (!soTemChaves(dados, ["versao"]) || !indiceDe(versao, config.cara?.versoes.length ?? 0)) return recusa("invalido");
    return { ok: true, estado: { ...sem(estado, "cara"), ...(versao > 0 && { cara: versao }) } };
  }
  if (tipo === "novo") return criar(config, estado, dados);
  if (tipo === "foto") return trocarFoto(config, estado, dados);
  if (["folga", "agendaDoMes", "espera", "horario"].includes(tipo)) return doDia(config, estado, evento, sessao);

  const alvo = alvoDe(config, estado, dados.item);
  if (!alvo) return recusa("invalido");
  if (tipo === "remover") {
    const k = (dados.item as number) - config.itens.length;
    if (k < 0 || !soTemChaves(dados, ["item"])) return recusa("invalido");
    const novos = estado.novos!;
    const { foto } = novos[k];
    const capa = config.novo?.capa;
    const semEle = { ...estado, novos: novos.map((x, i) => (i === k ? lapide(x) : x)) };
    // A foto que ele trouxe para o alto da lista vai embora com ele.
    return capa && foto && estado.fotos?.[capa] === foto
      ? trocarFoto(config, semEle, { slot: capa })
      : { ok: true, estado: semEle };
  }
  if (tipo === "vender") {
    const { vendido, marca = config.catalogo && "vendido" } = dados;
    if (!soTemChaves(dados, ["item", "vendido", "marca"]) || typeof vendido !== "boolean") return recusa("invalido");
    const certa = umDe(marca, config.ramo?.marcas ?? (config.catalogo ? ["vendido"] : []));
    if (!certa) return recusa("invalido");
    return {
      ok: true,
      estado: alvo.trocar({
        ...alvo.atual,
        vendido: vendido || undefined,
        marca: vendido && certa !== "vendido" ? certa : undefined,
      }),
    };
  }

  if (!soTemChaves(dados, ["item", "nome", "valorCent", "promo"])) return recusa("invalido");
  const { nome, valorCent, promo } = dados;
  const limpo = typeof nome === "string" ? textoSeguro(nome, MAX_NOME_ITEM) : undefined;
  if (nome !== undefined && !limpo) return recusa("invalido");
  // Onde a demo não mostra preço, não se inventa um.
  if (valorCent !== undefined && (!alvo.valorCent || !inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max))) {
    return recusa("invalido");
  }
  const antesCent = promo ? (alvo.atual.antesCent ?? alvo.valorCent) : undefined;
  if (promo !== undefined) {
    // Riscar um preço menor que o novo seria enganar o cliente.
    if (promo !== true || !config.ramo?.oferta || !antesCent || valorCent === undefined || valorCent >= antesCent) {
      return recusa("invalido");
    }
  }
  return {
    ok: true,
    estado: alvo.trocar({
      ...alvo.atual,
      ...(limpo && { nome: limpo }),
      ...(valorCent !== undefined && { valorCent, antesCent }),
    }),
  };
}

export const site: ModuloSimulacao<ConfigSite, EstadoSite> = {
  eventos: {
    editar: ["painel"],
    vender: ["painel"],
    novo: ["painel"],
    remover: ["painel"],
    foto: ["painel"],
    folga: ["painel"],
    agendaDoMes: ["painel"],
    espera: ["painel"],
    horario: ["painel"],
    aviso: ["painel"],
    aberto: ["painel"],
    cara: ["painel"],
    desfazer: ["painel"],
    ajustar: ["painel"],
  },
  iniciar: () => ({ itens: {} }),
  aplicar,
};

export function mudouAlgo(estado: EstadoSite): boolean {
  const { itens, fotos, aviso, aberto, folga, agendaDesde, espera, horario, cara } = estado;
  return (
    Object.keys(itens).length > 0 ||
    novosNoSite(estado).length > 0 ||
    [fotos, aviso, aberto, folga, agendaDesde, espera, horario, cara].some((x) => x !== undefined)
  );
}

/** Os itens como o cliente deve ver agora: os da demo e, depois, os que o dono criou. */
export function itensDoSite({ itens, idioma, moeda, ramo }: ConfigSite, estado: EstadoSite): ItemAgenda[] {
  const situacao = ({ vendido, marca }: EdicaoDeItem) => ({
    ...(vendido && { vendido: true as const, ...(marca && { marca }) }),
  });
  const preco = (cent: number) => formatarPrecoServico({ preco: "", precoValor: cent / 100 }, idioma, moeda);
  const daDemo = itens.map((original, i): ItemAgenda => {
    const { nome, preco: escrito, valorCent } = original;
    const edicao = estado.itens[i];
    const novo = edicao?.valorCent;
    return {
      nome: edicao?.nome ?? nome,
      ...(escrito && { preco: novo && valorCent ? trocarValorNoTexto(escrito, valorCent, novo, idioma, moeda) : escrito }),
      ...(valorCent && { valorCent: novo ?? valorCent }),
      ...(edicao?.antesCent && { precoAntes: preco(edicao.antesCent) }),
      ...(edicao && situacao(edicao)),
    };
  });
  const doDono = (estado.novos ?? []).map((novo): ItemAgenda => {
    const { nome, valorCent, antesCent, fora } = novo;
    const escolhe = ramo?.escolhe === "sempre" || (ramo?.escolhe === "comPreco" && !!valorCent);
    // Fora das listas é também não poder ser escolhido: o caminho do "vendido".
    if (fora || !escolhe) return { nome, vendido: true, fora: true };
    return {
      nome,
      novo: true,
      ...(valorCent && { preco: preco(valorCent), valorCent }),
      ...(antesCent && { precoAntes: preco(antesCent) }),
      ...situacao(novo),
    };
  });
  return [...daDemo, ...doDono];
}

/**
 * O estado com o site do jeito que o dono deixou. Sai sempre dos originais
 * guardados em `config.site`: aplicar duas vezes dá no mesmo, e desfazer
 * devolve exatamente o que era.
 */
export function comSite(estado: EstadoApresentacao): EstadoApresentacao {
  const { config, modulos } = estado;
  if (!config.site || !modulos.site || !config.agendamento) {
    // O canal vale mesmo no ramo sem agenda, ou com o site fora dos módulos.
    const novo = comAjustes(config, modulos.site?.ajustes);
    return novo === config ? estado : { ...estado, config: novo };
  }
  const { aberto, folga, agendaDesde, horario, ajustes } = modulos.site;
  const agenda = { ...config.agendamento };
  for (const doDono of ["aberto", "folgaDoDia", "desde", "excecao"] as const) delete agenda[doDono];
  const agendamento = {
    ...agenda,
    itens: itensDoSite(config.site, modulos.site),
    ...(aberto !== undefined && { aberto }),
    ...(folga && { folgaDoDia: folga }),
    ...(agendaDesde && { desde: agendaDesde }),
    ...(horario && { excecao: horario }),
  };
  return { ...estado, config: comAjustes({ ...config, agendamento }, ajustes) };
}
