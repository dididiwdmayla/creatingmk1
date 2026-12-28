import { sinalVale } from "./atende";
import { ABERTURA, FECHO, formatoDe } from "./declaracao";
import { pontoAlto } from "./novidade";
import { antesDaMetade, pagina } from "./regras";
import type { Composicao, ComposicaoDaSkin, Fatos, SecaoComposicao, Sinal } from "./types";

/**
 * "Por que ficou assim": de duas a quatro frases, sem IA, tiradas do que
 * pesou na escolha. Recalculadas a cada leitura: se o comércio ganhou uma
 * foto, a frase acompanha.
 */

const NUMEROS = [
  "zero", "um", "dois", "três", "quatro", "cinco", "seis",
  "sete", "oito", "nove", "dez", "onze", "doze",
];

export function porExtenso(n: number, feminino = false): string {
  if (feminino && n === 1) return "uma";
  if (feminino && n === 2) return "duas";
  return NUMEROS[n] ?? String(n);
}

function motivo(
  sinal: Sinal,
  secaoId: string,
  secao: SecaoComposicao,
  fatos: Fatos,
): string {
  const f = fatos.secoes[secaoId];
  switch (sinal) {
    case "muitos-itens":
    case "poucos-itens":
      return f.itens === 1 ? `é só ${porExtenso(1, secao.feminino)}` : `são ${porExtenso(f.itens, secao.feminino)}`;
    case "com-preco":
      return "têm preço";
    case "sem-preco":
      return "não mostram preço";
    case "nomes-curtos":
      if (secaoId !== ABERTURA) return "os nomes são curtos";
      return fatos.nome.length <= 14 ? "o nome é curto" : "o nome cabe nela inteiro";
    case "nomes-longos":
      return secaoId === ABERTURA ? "o nome é comprido" : "há nomes compridos";
    case "com-descricao":
      return "cada item tem descrição";
    case "foto-propria": {
      const n = (secao.fotos ?? []).filter((e) => fatos.fotos[e]?.propria).length;
      return n === 1 ? "você enviou uma foto própria" : `você enviou ${porExtenso(n, true)} fotos próprias`;
    }
    case "sem-foto":
      return "ainda não há foto do próprio negócio";
  }
}

function juntar(partes: string[]): string {
  return partes.length < 2 ? (partes[0] ?? "") : `${partes.slice(0, -1).join(", ")} e ${partes[partes.length - 1]}`;
}

export function porQueFicouAssim(
  decl: ComposicaoDaSkin,
  composicao: Pick<Composicao, "formatos" | "ordem">,
  fatos: Fatos,
  nomes: Record<string, string>,
): string[] {
  const secoes = pagina(fatos.ordemDaPessoa ?? composicao.ordem, fatos);
  const nome = (id: string) =>
    id === ABERTURA ? "Abertura" : (decl.secoes[id]?.nome ?? nomes[id] ?? id);

  const encaixes = secoes.flatMap((id, i) => {
    const secao = decl.secoes[id];
    const formato = formatoDe(decl, id, composicao.formatos[id]);
    if (!secao || !formato?.combina?.length) return [];
    const valem = formato.combina.filter((s) => sinalVale(s, id, secao, fatos));
    if (!valem.length) return [];
    const frase = `${nome(id)} ${formato.como}, porque ${juntar(valem.map((s) => motivo(s, id, secao, fatos)))}.`;
    return [{ frase, forca: valem.length / formato.combina.length + valem.length * 0.2, i }];
  });
  const frases = encaixes
    .sort((a, b) => b.forca - a.forca || a.i - b.i)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((e) => e.frase);

  const [altoSecao, altoFormato] = pontoAlto(decl, composicao.formatos).split(":");
  if (altoSecao && secoes.includes(altoSecao)) {
    const formato = formatoDe(decl, altoSecao, altoFormato);
    frases.push(
      `O ponto alto da página é ${nome(altoSecao)}, ${formato?.como}: uma parte forte só, longe da abertura e do contato.`,
    );
  }
  if (frases.length < 2) {
    const cedo = [...(decl.papeis?.preco ?? []), ...(decl.papeis?.prova ?? [])].filter((id) => {
      const i = secoes.indexOf(id);
      return i > 0 && antesDaMetade(i, secoes.length);
    });
    if (cedo.length)
      frases.push(`${juntar(cedo.map(nome))} antes da metade, que é até onde a maioria rola a tela.`);
  }
  if (frases.length < 2 && secoes[secoes.length - 1] === FECHO)
    frases.push("O contato fecha a página, para a pessoa terminar com o telefone na mão.");
  return frases.slice(0, 4);
}
