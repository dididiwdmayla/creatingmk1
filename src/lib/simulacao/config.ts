import { MODO_AGENDA_PADRAO, type ModoAgenda } from "@/lib/demos/agendaPor";
import type { DemoData } from "@/lib/demos/types";
import type { FaixaHorario } from "@/lib/places/client";

import { MIN_DIA, type FaixaSemana } from "./agenda";
import {
  ANTECEDENCIAS,
  antecedenciaValida,
  COBRANCAS,
  CONFIRMACOES,
  FOLGAS,
  folgaValida,
  metodosValidos,
} from "./ajustes";
import { nomesDeExemplo } from "./falas";
import { itensComOrigem, semOrigem } from "./itens";
import type { ConfigConversa } from "./modulos/conversa";
import { SINAL_LIMITES, SINAL_PADRAO_PCT, type Metodo } from "./modulos/pagamento";
import type { CaraDoSite, ConfigSite } from "./modulos/site";
import { padraoDoNicho, type PadraoNicho } from "./nichos";
import { ramoDoNicho, type FuncaoDoRamo } from "./ramos";
import { textoSeguro } from "./texto";
import { trabalhoDaDemo } from "./trabalhos";
import {
  MODULOS_DE_ESCOLHA,
  type ConfigSessao,
  type FuncionamentoSimulacao,
  type ModuloId,
  type SimulacaoDemo,
} from "./tipos";

/**
 * Do que a demo diz para o que a sessão usa. Três fontes, nesta ordem:
 * o dado real do lead, a aba "Simulação" do editor, o padrão do nicho.
 */

export const DURACAO_LIMITES = { min: 10, max: 240 };
export const MAX_PROFISSIONAIS = 6;
export const MAX_NOME_PROFISSIONAL = 30;

const HORA_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function minutosDe(hora: string): number {
  const [, h, m] = HORA_RE.exec(hora) ?? [];
  return Number(h) * 60 + Number(m);
}

/** As janelas da semana a partir dos dias e da hora digitados. */
export function faixasDoFuncionamento({ dias, abre, fecha }: FuncionamentoSimulacao): FaixaSemana[] {
  const inicio = minutosDe(abre);
  const fim = minutosDe(fecha);
  const duracao = fim > inicio ? fim - inicio : fim + MIN_DIA - inicio;
  return [...new Set(dias)]
    .sort((a, b) => a - b)
    .map((dia) => ({ de: dia * MIN_DIA + inicio, ate: dia * MIN_DIA + inicio + duracao }));
}

/** As janelas da semana a partir do funcionamento real do lead (Google). */
export function faixasDoLead(faixas: readonly FaixaHorario[]): FaixaSemana[] {
  return faixas.map((f) => {
    const de = f.diaAbre * MIN_DIA + f.horaAbre * 60 + f.minAbre;
    const ate = f.diaFecha * MIN_DIA + f.horaFecha * 60 + f.minFecha;
    return { de, ate: ate <= de ? ate + 7 * MIN_DIA : ate };
  });
}

export interface FonteSimulacao {
  /** Nicho da SKIN (`SkinDefinition.nicho`), não o texto livre do lead. */
  nicho: string;
  data: DemoData;
  idioma: string;
  moeda: string;
  simulacao?: SimulacaoDemo;
  /** A escolha da demo; ausente, a apresentação usa os dois. */
  agendaPor?: ModoAgenda;
  /** Faixas reais do lead; ausente ou vazio cai no digitado, depois no nicho. */
  faixasReais?: readonly FaixaHorario[];
  offsetMin: number;
  /** Textos no idioma da demo. */
  generico: string;
  cliente: string;
  palavras: ConfigConversa["palavras"];
  /** O nome que o cliente vê no site. */
  negocio: string;
  /** A skin não mostra preço (`SkinDefinition.semPreco`). */
  semPreco?: boolean;
  /** A skin tem regras de texto (`SkinDefinition.regrasTexto`). */
  restrito?: boolean;
  /** Qual skin e qual variante: é o que diz que fotos são do dono (./trabalhos.ts). */
  skinId?: string;
  variante?: string;
  /** Ver ./versoes.ts. */
  cara?: CaraDoSite;
}

/** Quem depende de quem: um módulo sem a sua base não teria onde aparecer. */
function modulosPossiveis(pedidos: readonly ModuloId[], { proibidos }: PadraoNicho, temPreco: boolean) {
  const comPreco: ModuloId[] = ["pagamento", "pedido", "proposta"];
  const base = pedidos.filter((m) => m !== "site" && !proibidos.includes(m) && (temPreco || !comPreco.includes(m)));
  const tem = (m: ModuloId) => base.includes(m);
  return base.filter(
    (m) =>
      (m !== "pagamento" || tem("agendamento") || tem("pedido")) &&
      (m !== "orcamento" || tem("agendamento")) &&
      (m !== "tempo" || (tem("agendamento") && tem("conversa"))),
  );
}

function escolhidos(simulacao: Pick<SimulacaoDemo, "modulos">, padrao: PadraoNicho, temPreco: boolean): ModuloId[] {
  const possiveis = modulosPossiveis(simulacao.modulos?.length ? simulacao.modulos : padrao.modulos, padrao, temPreco);
  return possiveis.length > 0 ? possiveis : ["agendamento"];
}

/** Os módulos que a sessão desta demo teria, sem montar a sessão. */
export function modulosDaSessao({
  nicho,
  data,
  semPreco,
  simulacao = {},
  idioma,
  moeda,
}: Pick<FonteSimulacao, "nicho" | "data" | "semPreco" | "idioma" | "moeda"> & {
  simulacao?: Pick<SimulacaoDemo, "modulos">;
}): ModuloId[] {
  const padrao = padraoDoNicho(nicho);
  const itens = itensComOrigem(data, {
    idioma,
    moeda,
    generico: "",
    semPreco: semPreco || padrao.semPreco,
    cardapio: padrao.cardapio,
  });
  return escolhidos(simulacao, padrao, itens.some((i) => i.valorCent));
}

/** Pix é do Brasil: vale quando a demo cobra em real. */
function metodosDaMoeda(moeda: string): Metodo[] {
  return moeda === "BRL" ? ["pix", "cartao"] : ["cartao"];
}

/** Só o que está ligado E vale neste país; desligar tudo que vale não desliga nada. */
function metodosLigados(pedidos: readonly Metodo[] | undefined, possiveis: Metodo[]): Metodo[] {
  const certos = possiveis.filter((m) => !pedidos || pedidos.includes(m));
  return certos.length > 0 ? certos : possiveis;
}

/** O que o dono pode fazer no próprio site, nesta demo e com estes módulos. */
function areaDoDono(
  { nicho, skinId = "", variante = "", data, simulacao = {} }: FonteSimulacao,
  modulos: readonly ModuloId[],
  temPreco: boolean,
): Pick<ConfigSite, "ramo" | "fotos" | "novo"> {
  const { novo, escolhe, marcas, oferta, avisos, funcoes } = ramoDoNicho(nicho);
  const trabalho = trabalhoDaDemo({ skinId, variante, data }, ramoDoNicho(nicho), { temPreco });
  const temAgenda = modulos.includes("agendamento");
  const cabe: Partial<Record<FuncaoDoRamo, boolean>> = {
    folga: temAgenda && (simulacao.profissionais?.length ?? 0) > 1,
    agendaDoMes: temAgenda,
    disponivel: !!trabalho.novo?.preco,
    espera: modulos.includes("pedido"),
    pronto: modulos.includes("conversa"),
    antesDepois: !!trabalho.novo?.foto,
  };
  return {
    ramo: {
      novo,
      escolhe,
      marcas: [...marcas],
      ...(oferta && temPreco && { oferta }),
      avisos: [...avisos],
      funcoes: funcoes.filter((f) => cabe[f] ?? true),
    },
    ...(trabalho.fotos.length > 0 && { fotos: trabalho.fotos }),
    ...(trabalho.novo && { novo: trabalho.novo }),
  };
}

export function montarConfigSessao(fonte: FonteSimulacao): ConfigSessao {
  const padrao = padraoDoNicho(fonte.nicho);
  const { simulacao = {} } = fonte;
  const faixas = fonte.faixasReais?.length
    ? faixasDoLead(fonte.faixasReais)
    : faixasDoFuncionamento(simulacao.funcionamento ?? padrao.funcionamento);
  const { idioma, moeda, negocio, data, palavras } = fonte;
  const doSite = itensComOrigem(data, {
    ...fonte,
    semPreco: fonte.semPreco || padrao.semPreco,
    cardapio: padrao.cardapio,
  });
  const itens = semOrigem(doSite);
  const modulos: ModuloId[] = [...escolhidos(simulacao, padrao, itens.some((i) => i.valorCent)), "site"];
  const cidade = textoSeguro((data.cidade ?? "").split(/\s+-\s+|,/)[0], 40);
  const endereco = textoSeguro(data.endereco ?? "", 160);
  // O horário escrito na página vence o suposto; o do Google já é o real.
  const escritos =
    fonte.faixasReais?.length || simulacao.funcionamento
      ? []
      : (data.horarios ?? "").split("\n").map((l) => textoSeguro(l, 80)).filter(Boolean).slice(0, 8);
  return {
    modulos,
    agendaPor: fonte.agendaPor ?? MODO_AGENDA_PADRAO,
    ...(modulos.includes("conversa") && {
      conversa: {
        negocio: textoSeguro(negocio, 60),
        idioma,
        moeda,
        palavras,
        ...(endereco && { endereco }),
        ...(escritos.length > 0 && { horariosTexto: escritos }),
        ...((fonte.restrito || padrao.semPreco) && { restrito: true as const }),
        ...(padrao.semAvaliacao && { semAvaliacao: true as const }),
      },
    }),
    ...(modulos.includes("pagamento") && {
      pagamento: {
        percentual: simulacao.sinalPct ?? SINAL_PADRAO_PCT,
        metodos: metodosLigados(simulacao.metodos, metodosDaMoeda(moeda)),
        possiveis: metodosDaMoeda(moeda),
        ...(simulacao.cobranca && { cobranca: simulacao.cobranca }),
        idioma,
        moeda,
        negocio: textoSeguro(negocio, 60),
      },
    }),
    ...(modulos.includes("pedido") && { pedido: { idioma, moeda } }),
    ...(modulos.includes("proposta") && { proposta: { idioma, moeda } }),
    ...(modulos.includes("triagem") && { triagem: { idioma, ...(cidade && { cidade }) } }),
    ...(modulos.includes("orcamento") && { orcamento: { idioma, moeda, medida: padrao.medida } }),
    ...(modulos.includes("tempo") && { tempo: { idioma } }),
    site: {
      idioma,
      moeda,
      itens: doSite,
      ...(padrao.catalogo && { catalogo: true as const }),
      ...areaDoDono(fonte, modulos, itens.some((i) => i.valorCent)),
      ...(fonte.cara && { cara: fonte.cara }),
    },
    agendamento: {
      vocabulario: padrao.vocabulario,
      itens,
      profissionais: simulacao.profissionais ?? [],
      duracaoMin: simulacao.duracaoMin ?? padrao.duracaoMin,
      faixas,
      offsetMin: fonte.offsetMin,
      cliente: fonte.cliente,
      confirmacao:
        simulacao.confirmacao === "pago" && !modulos.includes("pagamento")
          ? "hora"
          : (simulacao.confirmacao ?? "dono"),
      exemplos: nomesDeExemplo(idioma),
      ...(simulacao.pedirNome !== false && { pedirNome: true as const }),
      ...(simulacao.antecedenciaMin && { antecedenciaMin: simulacao.antecedenciaMin }),
      ...(simulacao.folgaMin && { folgaMin: simulacao.folgaMin }),
      ...(simulacao.agendaVazia && { vazia: true as const }),
    },
  };
}

/** O que a aba do editor manda gravar: sem linha em branco e sem campo vazio. */
export function limparSimulacao(simulacao: SimulacaoDemo): SimulacaoDemo | undefined {
  const { modulos, duracaoMin, funcionamento, sinalPct } = simulacao;
  const { confirmacao, cobranca, metodos, antecedenciaMin, folgaMin, pedirNome, agendaVazia } = simulacao;
  const profissionais = simulacao.profissionais?.map((p) => p.trim()).filter(Boolean) ?? [];
  const limpa: SimulacaoDemo = {
    ...(modulos && { modulos }),
    ...(duracaoMin && { duracaoMin }),
    ...(profissionais.length > 0 && { profissionais }),
    ...(funcionamento && { funcionamento }),
    ...(sinalPct && { sinalPct }),
    ...(confirmacao && { confirmacao }),
    ...(cobranca && { cobranca }),
    ...(metodos?.length && { metodos }),
    ...(antecedenciaMin && { antecedenciaMin }),
    ...(folgaMin && { folgaMin }),
    ...(pedirNome === false && { pedirNome }),
    ...(agendaVazia && { agendaVazia }),
  };
  return Object.keys(limpa).length > 0 ? limpa : undefined;
}

const CHAVES = [
  "modulos",
  "duracaoMin",
  "profissionais",
  "funcionamento",
  "sinalPct",
  "confirmacao",
  "cobranca",
  "metodos",
  "antecedenciaMin",
  "folgaMin",
  "pedirNome",
  "agendaVazia",
];

/** Mesma regra do resto de validate.ts: chave desconhecida é erro, nunca silêncio. */
export function validaSimulacao(valor: unknown, problemas: string[]): SimulacaoDemo | undefined {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    problemas.push("simulacao deve ser objeto");
    return undefined;
  }
  const v = valor as Record<string, unknown>;
  const antes = problemas.length;
  for (const chave of Object.keys(v)) {
    if (!CHAVES.includes(chave)) {
      problemas.push(`simulacao.${chave}: chave desconhecida`);
    }
  }

  const saida: SimulacaoDemo = {};
  if (v.modulos !== undefined) {
    const lista = Array.isArray(v.modulos) ? v.modulos : [];
    const validos = MODULOS_DE_ESCOLHA.filter((id) => lista.includes(id));
    if (lista.length === 0 || validos.length !== lista.length) {
      problemas.push(`simulacao.modulos deve ter ao menos um de: ${MODULOS_DE_ESCOLHA.join(", ")}`);
    }
    // A ordem escolhida é a prioridade; a validação não a troca.
    saida.modulos = lista as SimulacaoDemo["modulos"];
  }

  if (v.duracaoMin !== undefined) {
    const { min, max } = DURACAO_LIMITES;
    if (!Number.isInteger(v.duracaoMin) || (v.duracaoMin as number) < min || (v.duracaoMin as number) > max) {
      problemas.push(`simulacao.duracaoMin deve ser inteiro entre ${min} e ${max}`);
    }
    saida.duracaoMin = v.duracaoMin as number;
  }

  if (v.sinalPct !== undefined) {
    const { min, max } = SINAL_LIMITES;
    if (!Number.isInteger(v.sinalPct) || (v.sinalPct as number) < min || (v.sinalPct as number) > max) {
      problemas.push(`simulacao.sinalPct deve ser inteiro entre ${min} e ${max}`);
    }
    saida.sinalPct = v.sinalPct as number;
  }

  if (v.confirmacao !== undefined) {
    saida.confirmacao = CONFIRMACOES.find((c) => c === v.confirmacao);
    if (!saida.confirmacao) problemas.push(`simulacao.confirmacao deve ser: ${CONFIRMACOES.join(", ")}`);
  }
  if (v.cobranca !== undefined) {
    saida.cobranca = COBRANCAS.find((c) => c === v.cobranca);
    if (!saida.cobranca) problemas.push(`simulacao.cobranca deve ser: ${COBRANCAS.join(", ")}`);
  }
  if (v.metodos !== undefined) {
    saida.metodos = metodosValidos(v.metodos);
    if (!saida.metodos) problemas.push("simulacao.metodos deve ter pix, cartao ou os dois");
  }
  if (v.antecedenciaMin !== undefined) {
    saida.antecedenciaMin = antecedenciaValida(v.antecedenciaMin);
    if (saida.antecedenciaMin === undefined) problemas.push(`simulacao.antecedenciaMin deve ser: ${ANTECEDENCIAS.join(", ")}`);
  }
  if (v.folgaMin !== undefined) {
    saida.folgaMin = folgaValida(v.folgaMin);
    if (saida.folgaMin === undefined) problemas.push(`simulacao.folgaMin deve ser: ${FOLGAS.join(", ")}`);
  }
  if (v.pedirNome !== undefined) {
    if (v.pedirNome !== false) problemas.push("simulacao.pedirNome só aceita false");
    saida.pedirNome = false;
  }
  if (v.agendaVazia !== undefined) {
    if (v.agendaVazia !== true) problemas.push("simulacao.agendaVazia só aceita true");
    saida.agendaVazia = true;
  }

  if (v.profissionais !== undefined) {
    if (
      !Array.isArray(v.profissionais) ||
      v.profissionais.length > MAX_PROFISSIONAIS ||
      v.profissionais.some((p) => typeof p !== "string")
    ) {
      problemas.push(`simulacao.profissionais deve ter até ${MAX_PROFISSIONAIS} nomes`);
    } else {
      const nomes = (v.profissionais as string[])
        .map((p) => textoSeguro(p, MAX_NOME_PROFISSIONAL))
        .filter(Boolean);
      if (nomes.length > 0) saida.profissionais = [...new Set(nomes)];
    }
  }

  if (v.funcionamento !== undefined) {
    const f = v.funcionamento as Record<string, unknown>;
    const ok =
      typeof f === "object" &&
      f !== null &&
      Object.keys(f).every((chave) => ["dias", "abre", "fecha"].includes(chave)) &&
      Array.isArray(f.dias) &&
      f.dias.length > 0 &&
      f.dias.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) &&
      typeof f.abre === "string" &&
      HORA_RE.test(f.abre) &&
      typeof f.fecha === "string" &&
      HORA_RE.test(f.fecha);
    if (!ok) {
      problemas.push("simulacao.funcionamento deve ter dias (0 a 6) e abre/fecha em HH:MM");
    } else {
      saida.funcionamento = {
        dias: [...new Set(f.dias as number[])].sort((a, b) => a - b),
        abre: f.abre as string,
        fecha: f.fecha as string,
      };
    }
  }

  return problemas.length === antes ? saida : undefined;
}
