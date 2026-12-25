import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { formatarPrecoServico } from "../precos";
import { montarDemoData } from "../montar";
import { getTheme, SKINS } from "../registry";
import { aplicarTema } from "../tema";

/**
 * Preços das 8 skins, ponta a ponta, nos três locais pedidos: pt-BR (BRL),
 * de-CH e fr-CH (CHF — mesma moeda, dois idiomas oficiais da Suíça,
 * confirmando que a MOEDA vem do país e o FORMATO/separadores vêm do
 * idioma, nunca de um símbolo cravado no componente). Sem IA em nenhuma
 * parte: `Intl.NumberFormat` + o mapa determinístico país→moeda
 * (`@/lib/moeda`).
 *
 * Asserção POSITIVA (contém o preço formatado esperado), não negativa
 * ("não contém R$") — algumas skins (lancheria) têm outros preços fora do
 * contrato `DemoServico` (bebidas/acompanhamentos, texto livre em
 * `DemoItem.subtitulo`, fora do escopo desta separação), então varrer a
 * página inteira por "R$" daria falso positivo. O que importa é que CADA
 * `servico.precoValor` apareça formatado corretamente no HTML.
 */
const LOCALES = [
  { idioma: "pt-BR", moeda: "BRL" },
  { idioma: "de-CH", moeda: "CHF" },
  { idioma: "fr-CH", moeda: "CHF" },
] as const;

/**
 * O texto que se lê: "a partir de" e o valor podem ter tamanhos diferentes
 * (duas tags), desde que saiam juntos e na ordem.
 *
 * `renderToStaticMarkup` escapa aspas simples em texto (ex.: "499'000" via
 * `Intl.NumberFormat("de-CH", …)`, que usa apóstrofo como separador de
 * milhar) como entidade `&#x27;` — decodificação mínima só pra comparar
 * com a string "crua" que `formatarPrecoServico` devolve; o navegador
 * decodifica a entidade normalmente, então não é um bug de verdade.
 */
function textoLido(html: string): string {
  return html.replace(/<style[^>]*>[^]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/&#39;/g, "'");
}

async function renderComLocale(skin: (typeof SKINS)[number], idioma: string, moeda: string) {
  const data = montarDemoData(skin.demoDataExemplo);
  const theme = aplicarTema(getTheme(skin, undefined), undefined, skin.heroEscalaLimites);
  const Skin = await skin.componente();
  const html = textoLido(
    renderToStaticMarkup(<Skin data={data} theme={theme} idioma={idioma} moeda={moeda} />),
  );
  return { html, data };
}

describe("preços: precoValor formatado pelo locale/moeda da demo, nunca hardcoded — TODA skin do registro", () => {
  for (const skin of SKINS) {
    if (skin.localeFixo) {
      it(`${skin.id}: catálogo comercial em centavos no locale fixo declarado`,async ()=>{
        expect(skin.localeFixo).toEqual({idioma:'pt-BR',moeda:'BRL'});
        const {html,data}=await renderComLocale(skin,'pt-BR','BRL');
        expect(data.lancheria!.lanches.length).toBeGreaterThan(0);
        for(const lanche of data.lancheria!.lanches.filter(l=>skin.themeDefault.lancheria!.filtroInicial==='todos'||l.forma===data.lancheria!.lanches[0].forma))expect(html).toContain(`R$ ${(lanche.precoCent/100).toFixed(2).replace('.',',')}`);
      });
    } else if (skin.semPreco) {
      it(`${skin.id}: semPreco — nenhum preço no HTML, nem com o dado preenchido`, async () => {
        const data = montarDemoData({
          ...skin.demoDataExemplo,
          servicos: skin.demoDataExemplo.servicos.map((s) => ({ ...s, preco: "R$ 987", precoPrefixo: "Sob consulta", precoValor: 987 })),
        });
        const Skin = await skin.componente();
        const html = renderToStaticMarkup(<Skin data={data} theme={skin.themeDefault} idioma="pt-BR" moeda="BRL" />);
        expect(html).not.toMatch(/987|R\$|Sob consulta/);
      });
    } else {
      for (const { idioma, moeda } of LOCALES) {
        it(`${skin.id}: cada serviço com precoValor aparece formatado em ${idioma}/${moeda}`, async () => {
          const { html, data } = await renderComLocale(skin, idioma, moeda);
          const comValor = data.servicos.filter((s) => s.precoValor !== undefined);
          expect(
            comValor.length,
            `${skin.id}: nenhum serviço com precoValor após a migração`,
          ).toBeGreaterThan(0);

          for (const servico of comValor) {
            const formatado = formatarPrecoServico(servico, idioma, moeda);
            // Imóvel sai sem centavos: "R$ 499.000".
            const esperado = skin.nicho === "imobiliaria" ? formatado.replace(/[.,]00(?!\d)/, "") : formatado;
            expect(html, `"${servico.nome}" (${esperado}) não apareceu no HTML`).toContain(esperado);
          }
        });
      }
    }
  }
});
