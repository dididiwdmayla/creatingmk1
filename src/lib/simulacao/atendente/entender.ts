import { diaDaSemana } from "../agenda";
import type { RaizFalas } from "../falas";
import { LEXICOS, type Lexico } from "./lexico";
import { palavras, parecida } from "./texto";

/**
 * TEXTO LIVRE → INTENÇÃO, sem IA e sem rede: palavras conhecidas, na ordem
 * de quem manda mais. O que não casa com nada vira `undefined`, e chama uma
 * pessoa: melhor passar adiante do que responder outra coisa.
 */
export type Intencao =
  | "pessoa"
  | "cancelar"
  | "remarcar"
  | "confirmar"
  | "promessa"
  | "preco"
  | "onde"
  | "funcionamento"
  | "agendar"
  | "meuHorario"
  | "servicos"
  | "saudacao"
  | "obrigado";

export type Periodo = "manha" | "tarde" | "noite";

export interface Entendido {
  /** Em ordem de resposta; no máximo duas. Vazia = não entendeu. */
  intencoes: Intencao[];
  /** Índices dos serviços citados; mais de um = a pessoa foi vaga. */
  itens: number[];
  /** Dia local da agenda (ver ../agenda.ts). */
  dia?: number;
  /** Vários dias pedidos de uma vez ("fim de semana"). */
  dias?: number[];
  periodo?: Periodo;
  /** Minuto do dia pedido ("às 15h"). */
  hora?: number;
  /** "agora", "está aberto?" sem dia. */
  agora: boolean;
}

/** A pessoa escreveu só um número: resposta a uma lista de opções. */
export function numeroDaOpcao(texto: string): number | undefined {
  const m = /^\s*(?:op[cç][aã]o\s*|n[uú]mero\s*|option\s*)?(\d{1,2})\s*[).°ºª]*\s*$/i.exec(texto);
  return m ? Number(m[1]) : undefined;
}

class Frase {
  readonly tokens: string[];
  private readonly conhecidas: Set<string>;

  constructor(texto: string, lexico: Lexico) {
    this.conhecidas = vocabulario(lexico);
    this.tokens = palavras(texto).flatMap((p) =>
      Object.hasOwn(lexico.abrevia, p) ? lexico.abrevia[p].split(" ") : [p],
    );
  }

  /** Palavra certa de outra coisa não vale como erro desta. */
  private igual(token: string, certa: string): boolean {
    return token === certa || (!this.conhecidas.has(token) && parecida(token, certa));
  }

  /** Onde a expressão aparece; `-1` se não aparece. */
  private achar(expressao: string): number {
    const partes = expressao.split(" ");
    for (let i = 0; i + partes.length <= this.tokens.length; i += 1) {
      if (partes.every((p, j) => this.igual(this.tokens[i + j], p))) return i;
    }
    return -1;
  }

  tem(expressoes: readonly string[]): boolean {
    return expressoes.some((e) => this.achar(e) >= 0);
  }

  /** Acha a mais longa e a tira de circulação ("depois de amanhã" não é "amanhã"). */
  consumir(expressoes: readonly string[]): boolean {
    for (const e of [...expressoes].sort((a, b) => b.length - a.length)) {
      const i = this.achar(e);
      if (i < 0) continue;
      const n = e.split(" ").length;
      for (let j = i; j < i + n; j += 1) {
        this.tokens[j] = "";
      }
      return true;
    }
    return false;
  }

  cita(palavra: string): boolean {
    return this.tokens.some((t) => t !== "" && this.igual(t, palavra));
  }
}

const vocabularios = new WeakMap<Lexico, Set<string>>();
function vocabulario(lexico: Lexico): Set<string> {
  let pronto = vocabularios.get(lexico);
  if (!pronto) {
    const todas = Object.values(lexico).flatMap((v): string[] =>
      Array.isArray(v) ? v.flat() : Object.values(v as Record<string, string>),
    );
    pronto = new Set(todas.flatMap((e) => e.split(" ")).filter((p) => p.length > 1));
    vocabularios.set(lexico, pronto);
  }
  return pronto;
}

/**
 * Os serviços citados. Nome inteiro na frase ganha de nome pela metade; com
 * empate ("corte", numa casa que tem três cortes), voltam todos.
 */
export function itensCitados(
  frase: { cita(palavra: string): boolean },
  itens: readonly { nome: string; fora?: true }[],
  vazias: readonly string[],
): number[] {
  const notas = itens.map(({ nome, fora }, indice) => {
    const partes = fora ? [] : [...new Set(palavras(nome))].filter((p) => p.length >= 3 && !vazias.includes(p));
    const achadas = partes.filter((p) => frase.cita(p)).length;
    return { indice, achadas, inteiro: achadas > 0 && achadas === partes.length };
  });
  const maior = Math.max(0, ...notas.map((n) => n.achadas));
  if (maior === 0) return [];
  const melhores = notas.filter((n) => n.achadas === maior);
  const inteiros = melhores.filter((n) => n.inteiro);
  return (inteiros.length > 0 ? inteiros : melhores).map((n) => n.indice);
}

/** "15:30", "15h", "às 3 da tarde", "meio-dia" → minuto do dia. */
function horaPedida(tokens: readonly string[], lexico: Lexico, periodo: Periodo | undefined): number | undefined {
  const texto = ` ${tokens.filter(Boolean).join(" ")} `;
  if (lexico.meioDia.some((m) => texto.includes(` ${m} `))) return 12 * 60;
  const antes = [...lexico.as].sort((a, b) => b.length - a.length).join("|");
  const depois = lexico.horas.join("|");
  const m =
    / (\d{1,2}):(\d{2}) /.exec(texto) ??
    / (\d{1,2})h /.exec(texto) ??
    new RegExp(` (\\d{1,2}) ?(?:${depois}) `).exec(texto) ??
    / (\d{1,2})(?:am|pm) /.exec(texto) ??
    new RegExp(` (?:${antes}) (\\d{1,2}) `).exec(texto);
  if (!m) return undefined;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0) || (texto.includes(" e meia ") ? 30 : 0);
  if (h > 24 || min > 59) return undefined;
  // "às 3" num comércio é da tarde; "às 8 da noite" são 20h.
  const deTarde = periodo === "tarde" || periodo === "noite" || / \d{1,2}pm /.test(texto);
  if (h < 12 && (deTarde || (h < 7 && periodo !== "manha"))) h += 12;
  return (h % 24) * 60 + min;
}

export function entender(
  texto: string,
  {
    raiz,
    itens,
    hoje,
  }: { raiz: RaizFalas; itens: readonly { nome: string; fora?: true }[]; /** Dia local de hoje. */ hoje: number },
): Entendido {
  const lexico = LEXICOS[raiz];
  const frase = new Frase(texto, lexico);
  const citados = itensCitados(frase, itens, lexico.vazias);

  const intencoes = new Set<Intencao>();
  const fora = frase.tem(lexico.fora);
  const saudou = frase.consumir(lexico.saudacao);
  // "bom dia, tudo bem?" são duas saudações.
  if (saudou) frase.consumir(lexico.saudacao);

  const meu = frase.tem(lexico.meuHorario);
  const mexe = frase.tem(lexico.remarcar) ? "remarcar" : frase.tem(lexico.cancelar) ? "cancelar" : undefined;
  const pessoa = frase.tem(lexico.pessoa);
  const promessa = frase.tem(lexico.promessa);
  const preco = frase.tem(lexico.preco);
  const onde = frase.tem(lexico.onde);
  const abre = frase.tem(lexico.funcionamento);
  const abreComDia = frase.tem(lexico.funcionamentoComDia);
  const pede = frase.tem(lexico.agendar);
  const servicos = frase.tem(lexico.servicos);
  const agradece = frase.tem(lexico.obrigado);
  const confirma = frase.tem(lexico.confirmar);
  const agora = frase.tem(lexico.hoje.filter((p) => !["hoje", "today", "hoy", "oggi", "heute", "vandaag"].includes(p)));

  // A ordem importa: cada `consumir` tira o que já foi lido.
  let dia: number | undefined;
  let dias: number[] | undefined;
  if (frase.consumir(lexico.depoisDeAmanha)) dia = hoje + 2;
  const periodo: Periodo | undefined = frase.tem(lexico.noite)
    ? "noite"
    : frase.tem(lexico.tarde)
      ? "tarde"
      : frase.tem(lexico.manha)
        ? "manha"
        : undefined;
  const hora = horaPedida(frase.tokens, lexico, periodo);
  const proximo = (semana: number) => hoje + ((semana - diaDaSemana(hoje) + 7) % 7);
  if (dia === undefined) {
    if (frase.consumir(lexico.semanaQueVem)) {
      const segunda = hoje + ((1 - diaDaSemana(hoje) + 7) % 7 || 7);
      const pedido = lexico.dias.findIndex((nomes) => frase.tem(nomes));
      if (pedido >= 0) dia = segunda + ((pedido + 6) % 7);
      else dias = Array.from({ length: 7 }, (_, i) => segunda + i);
    } else if (frase.tem(lexico.fimDeSemana)) {
      dias = [proximo(6), proximo(0)].sort((a, b) => a - b);
    } else if (frase.tem(lexico.amanha)) {
      dia = hoje + 1;
    } else {
      const pedido = lexico.dias.findIndex((nomes) => frase.tem(nomes));
      if (pedido >= 0) dia = proximo(pedido);
      else if (frase.tem(lexico.hoje)) dia = hoje;
    }
  }
  const temQuando = dia !== undefined || dias !== undefined || hora !== undefined || periodo !== undefined;

  if (fora) return { intencoes: [], itens: [], agora };
  if (mexe) intencoes.add(mexe);
  else if (pessoa) intencoes.add("pessoa");
  else if (promessa) intencoes.add("promessa");
  else {
    if (preco) intencoes.add("preco");
    if (onde) intencoes.add("onde");
    if (meu) intencoes.add("meuHorario");
    else if (abre || (abreComDia && (temQuando || agora))) intencoes.add("funcionamento");
    else if (pede) intencoes.add("agendar");
    else if (servicos && intencoes.size === 0) intencoes.add("servicos");
  }
  if (intencoes.size === 0) {
    if (confirma && !agradece) intencoes.add("confirmar");
    // "amanhã às 15h", "corte", "sábado de manhã": sem verbo, é um pedido.
    else if (temQuando || citados.length > 0) intencoes.add("agendar");
    else if (agradece) intencoes.add("obrigado");
    else if (saudou) intencoes.add("saudacao");
  }
  return {
    intencoes: [...intencoes].slice(0, 2),
    itens: citados,
    ...(dia !== undefined && { dia }),
    ...(dias && { dias }),
    ...(periodo && { periodo }),
    ...(hora !== undefined && { hora }),
    agora,
  };
}

/** Só os serviços: a resposta à pergunta "o que você quer agendar?". */
export function itensCitadosNoTexto(
  texto: string,
  itens: readonly { nome: string }[],
  raiz: RaizFalas,
): number[] {
  const lexico = LEXICOS[raiz];
  return itensCitados(new Frase(texto, lexico), itens, lexico.vazias);
}
