import {
  diaDe,
  diasAbertos,
  HORIZONTE_DIAS,
  horariosDoDia,
  horariosLivres,
  MIN_DIA,
  minutoLocal,
} from "../agenda";
import type { Agendamento, ConfigAgendamento } from "../modulos/agendamento";
import type { Periodo } from "./entender";

/** Quantas opções o atendente oferece por vez. */
export const OPCOES_DE_HORARIO = 3;

export interface PedidoDeVaga {
  dia?: number;
  dias?: readonly number[];
  periodo?: Periodo;
  /** Minuto do dia. */
  hora?: number;
  /** Agendamento que está sendo remarcado: o próprio não conta como tomado. */
  ignorar?: string;
}

export interface VagasOferecidas {
  /** Até três, em ordem de horário (a hora exata pedida vem primeiro). */
  inicios: number[];
  /** Por que não são exatamente o que a pessoa pediu. */
  motivo?: "fechado" | "semVaga" | "semHora";
  /** Todos do dia pedido? */
  noDia: boolean;
}

function periodoDe(minuto: number): Periodo {
  const hora = Math.floor((((minuto % MIN_DIA) + MIN_DIA) % MIN_DIA) / 60);
  return hora < 12 && hora >= 4 ? "manha" : hora < 18 && hora >= 4 ? "tarde" : "noite";
}

/** Três bem espalhados: o primeiro, o do meio e um do fim. */
function espalhar(livres: readonly number[], quantos: number): number[] {
  if (livres.length <= quantos) return [...livres];
  const passo = (livres.length - 1) / (quantos - 1 || 1);
  return Array.from({ length: quantos }, (_, i) => livres[Math.round(i * passo)]);
}

export function escolherVagas(
  config: ConfigAgendamento,
  lista: readonly Agendamento[],
  agora: number,
  { dia, dias, periodo, hora, ignorar }: PedidoDeVaga,
): VagasOferecidas {
  const atual = ignorar && lista.find((a) => a.id === ignorar)?.inicio;
  const livresDe = (d: number) =>
    horariosLivres(config, lista, d, agora, { ignorar }).filter((h) => h !== atual);
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  const abertos = diasAbertos(config, agora);
  const pedidos = dia !== undefined ? [dia] : dias;

  const doPeriodo = (h: number) => periodo === undefined || periodoDe(h) === periodo;
  const daHora = (h: number) => hora === undefined || h % MIN_DIA === hora;
  const maisPerto = (livres: readonly number[]) =>
    hora === undefined
      ? livres
      : [...livres].sort((a, b) => Math.abs((a % MIN_DIA) - hora) - Math.abs((b % MIN_DIA) - hora));

  const alvo = (pedidos ?? abertos).filter((d) => d >= hoje && d <= hoje + HORIZONTE_DIAS);
  const noAlvo = alvo.flatMap(livresDe);
  const servem = noAlvo.filter((h) => doPeriodo(h));
  const exatos = servem.filter(daHora);

  let inicios: number[];
  let motivo: VagasOferecidas["motivo"];
  if (hora !== undefined && exatos.length > 0) {
    // A hora pedida primeiro; as outras duas são as vizinhas do mesmo dia.
    const mesmo = noAlvo.filter((h) => diaDe(h) === diaDe(exatos[0]) && h !== exatos[0]);
    return completar([exatos[0], ...maisPerto(mesmo).slice(0, 2).sort((a, b) => a - b)]);
  }
  if (hora !== undefined && noAlvo.length > 0) {
    const primeiro = diaDe(noAlvo[0]);
    inicios = maisPerto(noAlvo.filter((h) => diaDe(h) === primeiro))
      .slice(0, OPCOES_DE_HORARIO)
      .sort((a, b) => a - b);
    motivo = "semHora";
  } else if (servem.length > 0) {
    if (pedidos && pedidos.length === 1) inicios = espalhar(servem, OPCOES_DE_HORARIO);
    else {
      // Sem dia escolhido: dois no primeiro dia com vaga e um no seguinte.
      const [primeiro, segundo] = [...new Set(servem.map(diaDe))];
      const de = (d: number) => servem.filter((h) => diaDe(h) === d);
      inicios =
        segundo === undefined
          ? espalhar(de(primeiro), OPCOES_DE_HORARIO)
          : [...espalhar(de(primeiro), 3).slice(0, 2), espalhar(de(segundo), 3)[0]];
    }
  } else {
    inicios = espalhar(noAlvo, OPCOES_DE_HORARIO);
    motivo = pedidos?.every((d) => horariosDoDia(config, d).length === 0) ? "fechado" : "semVaga";
  }
  return completar(inicios);

  function completar(escolhidos: number[]): VagasOferecidas {
    const noDia = escolhidos.length > 0 && alvo.length > 0 && !!pedidos;
    const faltam = OPCOES_DE_HORARIO - escolhidos.length;
    if (faltam > 0) {
      const primeiro = pedidos ? Math.min(...pedidos) : hoje;
      const resto = [
        ...abertos.filter((d) => d >= primeiro),
        ...abertos.filter((d) => d < primeiro).reverse(),
      ].flatMap(livresDe);
      const novos = resto.filter((h) => !escolhidos.includes(h));
      const periodoAntes = [...novos.filter(doPeriodo), ...novos.filter((h) => !doPeriodo(h))];
      escolhidos = [...escolhidos, ...periodoAntes.slice(0, faltam)];
    }
    return {
      inicios: escolhidos,
      ...(motivo && { motivo }),
      noDia: noDia && escolhidos.every((h) => alvo.includes(diaDe(h))),
    };
  }
}
