import { ABERTURA, FECHO } from "./declaracao";
import { ordemCompleta } from "./motor";
import { espalhar } from "./sorteio";
import {
  EIXOS_ACABAMENTO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type VersaoCodigo,
} from "./types";

/**
 * Código da combinação (`AD-3K9F2X`): curto, para mandar por mensagem, e
 * completo: sozinho reconstrói formatos, acabamento e ordem.
 *
 * É um número em base mista escrito em base 32, mais um dígito de conferência.
 * A versão dos tamanhos entra no prefixo a partir da segunda (`AD2-…`): código
 * antigo continua valendo quando a skin ganha um formato.
 */

const DIGITOS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

interface Roda {
  tamanho: number;
  ler(composicao: Pick<Composicao, "formatos" | "acabamento" | "ordem">): number;
}

function rodas(decl: ComposicaoDaSkin, versao: VersaoCodigo): Roda[] {
  return [
    ...Object.keys(versao.formatos).map((secao) => ({
      tamanho: versao.formatos[secao],
      ler: (c: Pick<Composicao, "formatos">) =>
        decl.secoes[secao].formatos.findIndex((f) => f.id === c.formatos[secao]),
    })),
    // Posição 0 do acabamento = o da personalidade.
    ...EIXOS_ACABAMENTO.filter((eixo) => versao.acabamento[eixo]).map((eixo) => ({
      tamanho: (versao.acabamento[eixo] ?? 0) + 1,
      ler: (c: Pick<Composicao, "acabamento">) =>
        (decl.acabamento[eixo] ?? []).findIndex((v) => v.id === c.acabamento[eixo]) + 1,
    })),
    {
      tamanho: versao.ordens,
      ler: (c: Pick<Composicao, "ordem">) =>
        decl.ordens.findIndex((o) => ordemCompleta(decl, o).join() === c.ordem.join()),
    },
  ];
}

function casas(todas: readonly Roda[]): number {
  const total = todas.reduce((t, r) => t * r.tamanho, 1);
  let n = 1;
  for (let teto = DIGITOS.length; teto < total; teto *= DIGITOS.length) n++;
  return n;
}

function conferencia(prefixo: string, corpo: string): string {
  return DIGITOS[espalhar(`${prefixo}-${corpo}`) % DIGITOS.length];
}

export function codigoDaComposicao(
  decl: ComposicaoDaSkin,
  composicao: Pick<Composicao, "formatos" | "acabamento" | "ordem">,
): string {
  const numero = decl.codigo.versoes.length;
  const todas = rodas(decl, decl.codigo.versoes[numero - 1]);
  let valor = 0;
  for (const roda of todas) {
    const i = roda.ler(composicao);
    valor = valor * roda.tamanho + (i >= 0 && i < roda.tamanho ? i : 0);
  }
  let corpo = "";
  for (let k = casas(todas); k > 0; k--) {
    corpo = DIGITOS[valor % DIGITOS.length] + corpo;
    valor = Math.floor(valor / DIGITOS.length);
  }
  const prefixo = `${decl.codigo.prefixo}${numero > 1 ? numero : ""}`;
  return `${prefixo}-${corpo}${conferencia(prefixo, corpo)}`;
}

export type CodigoLido =
  | { ok: true; formatos: Record<string, string>; acabamento: Acabamento; ordem: string[] }
  | { ok: false; erro: string };

export function lerCodigo(decl: ComposicaoDaSkin, texto: string): CodigoLido {
  const limpo = texto.trim().toUpperCase().replace(/\s+/g, "");
  const partes = /^([A-Z]+)(\d*)-([0-9A-Z-]+)$/.exec(limpo);
  if (!partes) return { ok: false, erro: `Um código deste template é assim: ${exemplo(decl)}.` };
  const [, letras, numeroTexto, resto] = partes;
  if (letras !== decl.codigo.prefixo)
    return {
      ok: false,
      erro: `Este código é de outro template. Os deste começam com ${decl.codigo.prefixo}.`,
    };
  const numero = numeroTexto ? Number(numeroTexto) : 1;
  const versao = decl.codigo.versoes[numero - 1];
  if (!versao) return { ok: false, erro: "Este código é de uma versão mais nova do Radar." };
  const corpoTodo = resto.replace(/-/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  const todas = rodas(decl, versao);
  const n = casas(todas);
  const corpo = corpoTodo.slice(0, n);
  const prefixo = `${letras}${numero > 1 ? numero : ""}`;
  if (corpoTodo.length !== n + 1 || corpoTodo[n] !== conferencia(prefixo, corpo))
    return { ok: false, erro: "Código incompleto ou com uma letra trocada. Confira e cole de novo." };

  let valor = 0;
  for (const d of corpo) valor = valor * DIGITOS.length + DIGITOS.indexOf(d);
  const indices: number[] = [];
  for (const roda of [...todas].reverse()) {
    indices.unshift(valor % roda.tamanho);
    valor = Math.floor(valor / roda.tamanho);
  }
  const formatos: Record<string, string> = {};
  Object.keys(versao.formatos).forEach((secao, i) => {
    formatos[secao] = decl.secoes[secao].formatos[indices[i]].id;
  });
  const acabamento: Acabamento = {};
  const depois = Object.keys(versao.formatos).length;
  EIXOS_ACABAMENTO.filter((eixo) => versao.acabamento[eixo]).forEach((eixo, i) => {
    const valorEixo = decl.acabamento[eixo]?.[indices[depois + i] - 1];
    if (valorEixo) acabamento[eixo] = valorEixo.id;
  });
  return {
    ok: true,
    formatos,
    acabamento,
    ordem: ordemCompleta(decl, decl.ordens[indices[indices.length - 1]] ?? decl.ordens[0]),
  };
}

function exemplo(decl: ComposicaoDaSkin): string {
  const persona = Object.keys(decl.original)[0];
  return codigoDaComposicao(decl, {
    formatos: decl.original[persona],
    acabamento: {},
    ordem: ordemCompleta(decl, decl.ordens[0]),
  });
}

/** O tamanho das listas hoje: o teste compara com a última versão declarada. */
export function versaoDeHoje(decl: ComposicaoDaSkin): VersaoCodigo {
  const secoes = [ABERTURA, ...Object.keys(decl.secoes).filter((s) => s !== ABERTURA && s !== FECHO), FECHO];
  return {
    formatos: Object.fromEntries(
      secoes.filter((s) => decl.secoes[s]).map((s) => [s, decl.secoes[s].formatos.length]),
    ),
    acabamento: Object.fromEntries(
      EIXOS_ACABAMENTO.filter((e) => decl.acabamento[e]?.length).map((e) => [
        e,
        decl.acabamento[e]!.length,
      ]),
    ),
    ordens: decl.ordens.length,
  };
}
