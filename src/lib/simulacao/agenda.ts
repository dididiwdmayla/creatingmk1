import type { Agendamento, ConfigAgendamento } from "./modulos/agendamento";

/**
 * A conta da agenda: dias, horários e quem está livre. Pura.
 *
 * Todo horário é um inteiro só, o MINUTO LOCAL do negócio desde a época
 * (`floor((ms + fuso) / 60000)`). Some, compara e viaja sem fuso nenhum;
 * para mostrar, basta ler os campos UTC de `new Date(minuto * 60000)` — o
 * mesmo truque de lib/leads/horarios.ts.
 */

export const MIN_DIA = 1_440;
const MIN_SEMANA = 7 * MIN_DIA;

/** Quantos dias com horário a folha oferece, e até onde ela procura. */
export const DIAS_OFERECIDOS = 7;
export const HORIZONTE_DIAS = 14;

/** Quanto depois da hora marcada um pedido ainda entra (fila sem sinal). */
const TOLERANCIA_PASSADO_MIN = 15;

/** Uma janela de funcionamento em minutos da semana (0 = domingo 00:00). */
export interface FaixaSemana {
  de: number;
  /** Sempre maior que `de`; passa de uma semana quando cruza o domingo. */
  ate: number;
}

export function minutoLocal(agora: number, offsetMin: number): number {
  return Math.floor(agora / 60_000) + offsetMin;
}

export function diaDe(minuto: number): number {
  return Math.floor(minuto / MIN_DIA);
}

/** 0 = domingo … 6 = sábado (a época caiu numa quinta). */
export function diaDaSemana(dia: number): number {
  return (((dia + 4) % 7) + 7) % 7;
}

/** Todos os horários de um dia do calendário, livres ou não, em ordem. */
export function horariosDoDia(config: ConfigAgendamento, dia: number): number[] {
  const domingo = (dia - diaDaSemana(dia)) * MIN_DIA;
  const inicioDia = dia * MIN_DIA;
  const fimDia = inicioDia + MIN_DIA;
  const horarios = new Set<number>();
  const { excecao } = config;
  // Dia com horário próprio: uma janela só, no lugar das da semana.
  const faixas =
    excecao?.dia === dia
      ? [{ de: inicioDia - domingo + excecao.de, ate: inicioDia - domingo + excecao.ate }]
      : config.faixas;
  for (const faixa of faixas) {
    // A janela que abriu na semana passada pode chegar até aqui (sábado
    // 18h às 2h de domingo): por isso as duas voltas.
    for (const semana of [-MIN_SEMANA, 0]) {
      const abre = domingo + semana + faixa.de;
      const fecha = domingo + semana + faixa.ate;
      if (fecha <= inicioDia || abre >= fimDia) continue;
      const passo = config.duracaoMin + (config.folgaMin ?? 0);
      const pulos = Math.max(0, Math.ceil((inicioDia - abre) / passo));
      for (let h = abre + pulos * passo; h + config.duracaoMin <= fecha && h < fimDia; h += passo) {
        horarios.add(h);
      }
    }
  }
  return [...horarios].sort((a, b) => a - b);
}

function ocupa(agendamento: Agendamento, inicio: number, duracao: number): boolean {
  return (
    agendamento.status !== "recusado" &&
    agendamento.status !== "cancelado" &&
    agendamento.inicio < inicio + duracao &&
    agendamento.inicio + duracao > inicio
  );
}

/**
 * Em que cadeira este horário cabe: o índice do profissional (0 quando o
 * negócio não declarou nenhum), ou `undefined` quando está tomado.
 * `pedido` restringe a um profissional; `ignorar` tira da conta o próprio
 * agendamento que está sendo remarcado.
 */
export function vagaEm(
  config: ConfigAgendamento,
  lista: readonly Agendamento[],
  inicio: number,
  { pedido, preferido, ignorar }: { pedido?: number; preferido?: number; ignorar?: string } = {},
): number | undefined {
  const cadeiras = Math.max(1, config.profissionais.length);
  const tomadas = new Set<number>();
  for (const agendamento of lista) {
    if (agendamento.id !== ignorar && ocupa(agendamento, inicio, config.duracaoMin + (config.folgaMin ?? 0))) {
      tomadas.add(agendamento.profissional ?? 0);
    }
  }
  if (config.folgaDoDia?.dia === diaDe(inicio)) config.folgaDoDia.quem.forEach((q) => tomadas.add(q));
  if (pedido !== undefined) return tomadas.has(pedido) ? undefined : pedido;
  if (preferido !== undefined && !tomadas.has(preferido)) return preferido;
  for (let cadeira = 0; cadeira < cadeiras; cadeira += 1) {
    if (!tomadas.has(cadeira)) return cadeira;
  }
  return undefined;
}

/** Daqui para a frente dá para marcar: agora, mais a antecedência, e com a agenda aberta. */
export function primeiroMinuto(config: ConfigAgendamento, agora: number): number {
  return Math.max(minutoLocal(agora, config.offsetMin) + (config.antecedenciaMin ?? 0), (config.desde ?? 0) - 1);
}

/** O dia em que a oferta começa: hoje, ou quando a agenda reabre. */
function primeiroDia(config: ConfigAgendamento, agora: number): number {
  return Math.max(diaDe(minutoLocal(agora, config.offsetMin)), diaDe(config.desde ?? 0));
}

/** A mesma agenda sem antecedência nem mês fechado: quem está no balcão encaixa na hora. */
export function semAntecedencia(config: ConfigAgendamento): ConfigAgendamento {
  return config.antecedenciaMin || config.desde ? { ...config, antecedenciaMin: 0, desde: undefined } : config;
}

/** Os horários que a tela oferece: do dia, ainda por vir, com vaga. */
export function horariosLivres(
  config: ConfigAgendamento,
  lista: readonly Agendamento[],
  dia: number,
  agora: number,
  filtro: { pedido?: number; ignorar?: string } = {},
): number[] {
  const corte = primeiroMinuto(config, agora);
  return horariosDoDia(config, dia).filter(
    (h) => h > corte && vagaEm(config, lista, h, filtro) !== undefined,
  );
}

/** As janelas de sempre deste dia, em minutos dele, sem olhar o que o dono mudou hoje. */
export function janelasSemExcecao({ faixas }: Pick<ConfigAgendamento, "faixas">, dia: number): { de: number; ate: number }[] {
  const base = diaDaSemana(dia) * MIN_DIA;
  return faixas
    .map(({ de, ate }) => ({ de: Math.max(0, de - base), ate: Math.min(MIN_DIA, ate - base) }))
    .filter(({ de, ate }) => ate > de && de < MIN_DIA)
    .sort((a, b) => a.de - b.de);
}

/** Os próximos dias em que o negócio atende, a partir de hoje ou da reabertura. */
export function diasAbertos(config: ConfigAgendamento, agora: number): number[] {
  const corte = primeiroMinuto(config, agora);
  const primeiro = primeiroDia(config, agora);
  const dias: number[] = [];
  for (let d = primeiro; d < primeiro + HORIZONTE_DIAS && dias.length < DIAS_OFERECIDOS; d += 1) {
    if (horariosDoDia(config, d).some((h) => h > corte)) dias.push(d);
  }
  return dias;
}

/** O horário pedido existe na grade e não ficou para trás? */
export function situacaoDoHorario(
  config: ConfigAgendamento,
  inicio: number,
  agora: number,
): "ok" | "passou" | "invalido" {
  const corte = primeiroMinuto(config, agora);
  const dia = diaDe(inicio);
  if (dia > primeiroDia(config, agora) + HORIZONTE_DIAS) return "invalido";
  if (!horariosDoDia(config, dia).includes(inicio)) return "invalido";
  return inicio + TOLERANCIA_PASSADO_MIN < corte ? "passou" : "ok";
}

/** Sorteio repetível: a mesma sessão nasce sempre com a mesma agenda. */
function sorteador(semente: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < semente.length; i += 1) {
    h = Math.imul(h ^ semente.charCodeAt(i), 16777619);
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Dias que nascem com movimento, e quantos exemplos cabem em cada um. */
const DIAS_COM_EXEMPLO = 3;
const EXEMPLOS_POR_DIA = 4;

/**
 * Agenda vazia não parece agenda. Alguns horários já nascem tomados, sempre
 * marcados `exemplo: true` — a tela diz que são exemplo, e nenhuma ação
 * mexe neles. No máximo um terço de cada dia: sobra escolha de verdade.
 */
export function agendaDeExemplo(
  config: ConfigAgendamento,
  agora: number,
  semente: string,
): Agendamento[] {
  if (config.vazia) return [];
  const sortear = sorteador(semente);
  const nomes = config.exemplos ?? [];
  // Começa em um nome diferente a cada sessão, sem repetir enquanto der.
  const primeiro = nomes.length > 0 ? Math.floor(sorteador(`${semente}nomes`)() * nomes.length) : 0;
  const corte = minutoLocal(agora, config.offsetMin);
  const cadeiras = Math.max(1, config.profissionais.length);
  const lista: Agendamento[] = [];
  for (const dia of diasAbertos(config, agora).slice(0, DIAS_COM_EXEMPLO)) {
    const futuros = horariosDoDia(config, dia).filter((h) => h > corte);
    const quantos = Math.min(EXEMPLOS_POR_DIA, Math.floor(futuros.length / 3));
    for (let n = 0; n < quantos; n += 1) {
      const [inicio] = futuros.splice(Math.floor(sortear() * futuros.length), 1);
      const numero = lista.length;
      lista.push({
        id: `exemplo${numero}`,
        // Em roda, e não no sorteio: quatro "Corte" seguidos não parecem uma agenda.
        item: (primeiro + numero) % config.itens.length,
        ...(config.profissionais.length > 0 && { profissional: numero % cadeiras }),
        ...(nomes.length > 0 && { cliente: nomes[(primeiro + numero) % nomes.length] }),
        inicio,
        status: "confirmado",
        em: agora,
        exemplo: true,
      });
    }
  }
  return lista.sort((a, b) => a.inicio - b.inicio);
}
