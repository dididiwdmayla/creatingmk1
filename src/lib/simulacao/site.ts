import { migrarPrecoServico, trocarValorNoTexto } from "@/lib/demos/precos";
import type { DemoData } from "@/lib/demos/types";

import { inteiro } from "./modulos/dados";
import { editavel, MAX_NOME_ITEM, VALOR_ITEM, type ConfigSite, type EdicaoDeItem, type EstadoSite } from "./modulos/site";
import { textoSeguro } from "./texto";

/**
 * "Meu site" na PÁGINA: as mudanças do dono por cima dos dados da demo, na
 * hora de montar. Devolve dados novos; os que recebeu ficam como estavam, e
 * nada aqui escreve no banco.
 */
export function dadosComEdicoes(data: DemoData, config: ConfigSite, { itens }: Pick<EstadoSite, "itens">): DemoData {
  let nova = data;
  for (const [indice, { nome, valorCent }] of Object.entries(itens)) {
    const original = config.itens[Number(indice)];
    if (!editavel(original) || (!nome && !valorCent)) continue;
    const partes = original.origem!.split(".");
    const n = Number(partes.at(-1));
    const troca = <T>(lista: readonly T[], mudar: (item: T) => T) => lista.map((x, i) => (i === n ? mudar(x) : x));

    if (partes[0] === "servicos") {
      nova = {
        ...nova,
        servicos: troca(nova.servicos, (s) => ({
          ...(valorCent ? { ...migrarPrecoServico(s), precoValor: valorCent / 100 } : s),
          ...(nome && { nome }),
        })),
      };
    } else if (partes[0] === "secoes") {
      const secao = nova.secoes[partes[1]];
      if (!secao?.itens) continue;
      const itensDaSecao = troca(secao.itens, (x) => ({
        ...x,
        ...(nome && { titulo: nome }),
        ...(valorCent &&
          x.subtitulo && {
            subtitulo: trocarValorNoTexto(x.subtitulo, original.valorCent!, valorCent, config.idioma, config.moeda),
          }),
      }));
      nova = { ...nova, secoes: { ...nova.secoes, [partes[1]]: { ...secao, itens: itensDaSecao } } };
    } else if (nova.lancheria && (partes[0] === "lanches" || partes[0] === "extras")) {
      const mudar = <T extends { nome: string; precoCent: number }>(x: T): T => ({
        ...x,
        ...(nome && { nome }),
        ...(valorCent && { precoCent: valorCent }),
      });
      const { lancheria } = nova;
      nova = {
        ...nova,
        lancheria:
          partes[0] === "lanches"
            ? { ...lancheria, lanches: troca(lancheria.lanches, mudar) }
            : { ...lancheria, extras: troca(lancheria.extras, mudar) },
      };
    }
  }
  return nova;
}

/** O que aparece escrito na página, em texto: mudou isto, a página se refaz. */
export function assinaturaDaPagina(estado: Pick<EstadoSite, "itens"> | undefined): string {
  const partes = Object.entries(estado?.itens ?? {})
    .filter(([, e]) => e.nome || e.valorCent)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([i, { nome, valorCent }]) => [Number(i), nome ?? 0, valorCent ?? 0]);
  return partes.length > 0 ? JSON.stringify(partes) : "";
}

/**
 * O caminho de volta, para o modo de um celular: ali o servidor não conhece
 * a sessão, e a página recebe as mudanças pelo cookie do próprio aparelho.
 * Tudo o que não for uma mudança possível é ignorado.
 */
export function lerAssinatura(texto: string | undefined, config: ConfigSite | undefined): EstadoSite {
  const itens: Record<string, EdicaoDeItem> = {};
  if (!texto || !config) return { itens };
  let lido: unknown;
  try {
    lido = JSON.parse(texto);
  } catch {
    return { itens };
  }
  for (const parte of Array.isArray(lido) ? lido : []) {
    const [i, cru, valorCent] = Array.isArray(parte) ? parte : [];
    const original = Number.isInteger(i) ? config.itens[i] : undefined;
    if (!editavel(original)) continue;
    const nome = typeof cru === "string" ? textoSeguro(cru, MAX_NOME_ITEM) : "";
    const valor = original.valorCent && inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max) ? valorCent : undefined;
    if (nome || valor) itens[i] = { ...(nome && { nome }), ...(valor && { valorCent: valor }) };
  }
  return { itens };
}

/** Um por sessão: o fim do segredo separa, sem o cookie guardar o segredo. */
export const cookieDoSite = (segredo: string) => `radar-ap-site-${segredo.slice(-10)}`;
/** Acima disto o navegador recusaria o cookie inteiro. */
export const MAX_COOKIE = 3_800;
