import { diaDaSemana, diaDe, MIN_DIA } from "./agenda";
import { falasDe } from "./falas";
import { formatarHora } from "./formato";
import type { Vocabulario } from "./modulos/agendamento";
import { preencher } from "./texto";

/**
 * A MENSAGEM QUE A PESSOA MANDA na página pública, já escrita: "Olá! Quero
 * marcar Corte na quinta, 8 de janeiro, 14h. Meu nome é Ana."
 *
 * O dia vai por extenso, nunca "hoje" ou "amanhã": quem lê pode ler depois.
 */

export const PERIODOS = ["manha", "tarde", "noite"] as const;
export type Periodo = (typeof PERIODOS)[number];

/** Quando a pessoa quer: um horário da grade, ou só o dia e o período. */
export type Quando = { minuto: number } | { dia: number; periodo: Periodo };

const raiz = (idioma: string) => idioma.split("-")[0];

function diaPorExtenso(dia: number, idioma: string): string {
  const texto = new Intl.DateTimeFormat(idioma, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(dia * MIN_DIA * 60_000);
  // Ninguém escreve "quinta-feira" numa mensagem.
  return raiz(idioma) === "pt" ? texto.replace("-feira", "") : texto;
}

function horaNaFala(minuto: number, idioma: string): string {
  if (raiz(idioma) !== "pt") return formatarHora(minuto, idioma);
  const [h, m] = [Math.floor((((minuto % MIN_DIA) + MIN_DIA) % MIN_DIA) / 60), ((minuto % 60) + 60) % 60];
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

export function quandoNaMensagem(quando: Quando, idioma: string): string {
  const f = falasDe(idioma).pub;
  const dia = "minuto" in quando ? diaDe(quando.minuto) : quando.dia;
  const parte =
    "minuto" in quando
      ? horaNaFala(quando.minuto, idioma)
      : { manha: f.mManha, tarde: f.mTarde, noite: f.mNoite }[quando.periodo];
  const frase = preencher(f.mNoDia, { quando: `${diaPorExtenso(dia, idioma)}, ${parte}` });
  // Sábado e domingo são "no".
  return raiz(idioma) === "pt" && [0, 6].includes(diaDaSemana(dia)) ? frase.replace(/^na /, "no ") : frase;
}

/** As frases na ordem, com a saudação antes e o nome depois. */
function mensagem(idioma: string, frases: readonly string[], nome?: string, separador = " "): string {
  const f = falasDe(idioma).pub;
  return [f.mOi, ...frases, ...(nome ? [preencher(f.mNome, { nome })] : [])].join(separador);
}

const MODELOS = {
  horario: ["mHorario", "mHorarioSem"],
  visita: ["mVisita", "mVisitaSem"],
  testdrive: ["mTestdrive", "mTestdriveSem"],
  retirada: ["mRetirada", "mRetiradaSem"],
  consulta: ["mConsulta", "mConsultaSem"],
} as const satisfies Record<Vocabulario, readonly [string, string]>;

export function mensagemDeHorario(
  idioma: string,
  { vocabulario, item, quem, quando, nome }: { vocabulario: Vocabulario; item?: string; quem?: string; quando: Quando; nome?: string },
): string {
  const f = falasDe(idioma).pub;
  const [com, sem] = MODELOS[vocabulario];
  const pedido = item ? preencher(f[com], { item }) : f[sem];
  const partes = [pedido, quem && preencher(f.mCom, { quem }), quandoNaMensagem(quando, idioma)];
  return mensagem(idioma, [`${partes.filter(Boolean).join(" ")}.`], nome);
}

export function mensagemDePedido(
  idioma: string,
  {
    linhas,
    total,
    modo,
    nome,
  }: { linhas: readonly { nome: string; qtd: number; obs?: string }[]; total: string; modo: string; nome?: string },
): string {
  const f = falasDe(idioma).pub;
  const itens = linhas.map((l) => `${l.qtd}× ${l.nome}${l.obs ? ` (${l.obs})` : ""}`);
  return mensagem(idioma, [f.mPedido, ...itens, preencher(f.mTotal, { valor: total }), modo], nome, "\n");
}

export function mensagemDeTriagem(
  idioma: string,
  { assunto, lugar, prazo, nome }: { assunto?: string; lugar: string; prazo: string; nome?: string },
): string {
  const f = falasDe(idioma).pub;
  return mensagem(
    idioma,
    [
      assunto ? preencher(f.mAssunto, { assunto }) : f.mFalar,
      preencher(f.mOnde, { lugar }),
      preencher(f.mPrazo, { prazo }),
    ],
    nome,
  );
}

export function mensagemDeOrcamento(
  idioma: string,
  { servicos, medida, porte, nome }: { servicos: readonly string[]; medida: string; porte: string; nome?: string },
): string {
  const f = falasDe(idioma).pub;
  return mensagem(
    idioma,
    [preencher(f.mOrcamento, { servicos: servicos.join(" + ") }), `${medida}: ${porte}.`],
    nome,
  );
}

export function mensagemDeProposta(
  idioma: string,
  { item, preco, valor, nome }: { item: string; preco: string; valor: string; nome?: string },
): string {
  return mensagem(idioma, [preencher(falasDe(idioma).pub.mProposta, { item, preco, valor })], nome);
}
