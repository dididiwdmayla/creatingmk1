import { MODULOS } from "./modulos";
import type { ModuloSimulacao } from "./modulos/contrato";
import { ligar } from "./modulos/ligacoes";
import { comSite } from "./modulos/site";
import { agoraDaSessao } from "./relogio";
import { contarFeito } from "./mudancas";
import { contarToque } from "./uso";
import {
  LIMITE_EVENTOS,
  MAX_ESTADO_BYTES,
  type ConfigPorModulo,
  type ConfigSessao,
  type EstadoApresentacao,
  type EstadoPorModulo,
  type EventoEntrada,
  type EventoSimulacao,
  type ModuloId,
  type ResultadoEvento,
  type VisaoApresentacao,
} from "./tipos";

/**
 * AS REGRAS DA APRESENTAÇÃO, puras: sem rede, sem banco, sem relógio. O
 * servidor aplica isto dentro da transação; o navegador aplica a mesma
 * função para responder ao toque antes da rede e para rodar inteiro sem
 * internet no modo de um celular. Uma regra nova entra aqui (ou no módulo),
 * nunca num dos dois lados.
 */

const ID_EVENTO = /^[a-z0-9]{12,40}$/;

/** O evento que chegou de fora tem a forma certa? O conteúdo é do módulo. */
export function eventoValido(valor: unknown): valor is EventoEntrada {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  const v = valor as Record<string, unknown>;
  return (
    Object.keys(v).every((chave) => ["id", "modulo", "tipo", "dados"].includes(chave)) &&
    typeof v.id === "string" &&
    ID_EVENTO.test(v.id) &&
    typeof v.modulo === "string" &&
    typeof v.tipo === "string" &&
    typeof v.dados === "object" &&
    v.dados !== null &&
    !Array.isArray(v.dados)
  );
}

export function aplicarEvento(
  cru: EstadoApresentacao,
  evento: EventoSimulacao,
): ResultadoEvento {
  // As regras valem para o site como ele está agora ("Meu site"); o que se
  // guarda continua sendo o original e a lista do que mudou.
  const estado = comSite(cru);
  if (evento.em >= estado.expiraEm) return { ok: false, motivo: "encerrada" };
  // Antes do limite: reenviar o último evento permitido continua sendo sucesso.
  if (estado.vistos.includes(evento.id)) return { ok: true, estado: cru, repetido: true };
  if (estado.seq >= LIMITE_EVENTOS) return { ok: false, motivo: "limite" };
  if (!eventoValido({ id: evento.id, modulo: evento.modulo, tipo: evento.tipo, dados: evento.dados })) {
    return { ok: false, motivo: "invalido" };
  }

  const id = estado.config.modulos.find((m) => m === evento.modulo);
  if (!id) return { ok: false, motivo: "invalido" };
  // Daqui para dentro a hora é a da sessão: quem avança o tempo no painel
  // avança também a agenda, a cobrança e o carimbo das mensagens.
  const naSessao = { ...evento, em: agoraDaSessao(estado, evento.em) };
  const resultado = aplicarNoModulo(id, estado, naSessao);
  if (!resultado.ok) return resultado;

  const depois: EstadoApresentacao = {
    ...estado,
    seq: estado.seq + 1,
    vistos: [...estado.vistos, evento.id],
    uso: contarToque(estado.uso, evento),
    modulos: { ...estado.modulos, ...resultado.outros, [id]: resultado.estado },
  };
  const doSite = cru.config.site;
  const dono = doSite && id === "site" && contarFeito(doSite, depois.uso?.dono, estado.modulos.site!, depois.modulos.site!);
  if (dono && depois.uso) depois.uso = { ...depois.uso, dono };
  const ligado = { ...ligar(estado, depois, naSessao), config: cru.config };
  if (tamanhoDoEstado(ligado) > MAX_ESTADO_BYTES) return { ok: false, motivo: "limite" };
  return { ok: true, estado: ligado };
}

/** Em bytes de verdade: letra com acento e emoji contam pelo que ocupam. */
export function tamanhoDoEstado(estado: EstadoApresentacao): number {
  return new TextEncoder().encode(JSON.stringify(estado)).length;
}

function aplicarNoModulo<Id extends ModuloId>(
  id: Id,
  estado: EstadoApresentacao,
  evento: EventoSimulacao,
) {
  const modulo: ModuloSimulacao<ConfigPorModulo[Id], EstadoPorModulo[Id]> = MODULOS[id];
  const config = estado.config[id] as ConfigPorModulo[Id] | undefined;
  const atual = estado.modulos[id] as EstadoPorModulo[Id] | undefined;
  if (!config || !atual) return { ok: false, motivo: "invalido" } as const;
  // `hasOwn`: "constructor" não é um tipo de evento.
  if (!Object.hasOwn(modulo.eventos, evento.tipo)) {
    return { ok: false, motivo: "invalido" } as const;
  }
  if (!modulo.eventos[evento.tipo].includes(evento.autor)) {
    return { ok: false, motivo: "proibido" } as const;
  }
  return modulo.aplicar(config, atual, evento, estado);
}

/** Estado zero de uma sessão: cada módulo ligado monta o seu. */
export function iniciarEstado(
  config: ConfigSessao,
  { agora, expiraEm, semente }: { agora: number; expiraEm: number; semente: string },
): EstadoApresentacao {
  const modulos: Partial<EstadoPorModulo> = {};
  const ligarModulo = <Id extends ModuloId>(id: Id) => {
    const modulo: ModuloSimulacao<ConfigPorModulo[Id], EstadoPorModulo[Id]> = MODULOS[id];
    const configModulo = config[id] as ConfigPorModulo[Id] | undefined;
    if (configModulo) modulos[id] = modulo.iniciar(configModulo, agora, semente) as (typeof modulos)[Id];
  };
  config.modulos.forEach((id) => ligarModulo(id));
  return { expiraEm, seq: 0, vistos: [], config, modulos };
}

/** O que sai na consulta: sem config (já foi com a página) e sem a lista de ids. */
export function visaoPublica(estado: EstadoApresentacao): VisaoApresentacao {
  const { seq, modulos, uso } = estado;
  return { seq, modulos, ...(uso && { uso }), ...(estado.zap && { zap: estado.zap }) };
}

/** Id de evento gerado no aparelho — `getRandomValues` existe até fora de HTTPS. */
export function novoIdEvento(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
