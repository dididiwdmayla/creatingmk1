/**
 * Os passos da PARTE 3 do modo Apresentação: um roteiro completo por ramo, com
 * dois navegadores, na variante clara e na escura de cada skin em que o módulo
 * aparece. Roda por qa-apresentacao.mjs; ver o cabeçalho de lá.
 */
import path from "node:path";

export function criarPassosDosRamos(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, exigir, emParalelo, conferirLayout, PASTA, ALVOS, idCheio } = f;

  /** Os dois celulares de um alvo, com a foto que confere antes de fotografar. */
  async function dupla(browser, alvo, roteiro) {
    const nome = `${alvo.skin}-${alvo.variante}`;
    const urls = await abrirSessao(idCheio(alvo));
    const a = await celular(browser, { deviceScaleFactor: 2 });
    const b = await celular(browser, { deviceScaleFactor: 2 });
    const foto = async (page, passo) => {
      await page.waitForTimeout(650);
      const ruins = await page.evaluate(conferirLayout);
      exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
      await page.screenshot({ path: path.join(PASTA, `ramo-${nome}-${passo}.png`) });
    };
    try {
      await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
      await roteiro({ a: a.page, b: b.page, foto, nome, urls, alvo });
    } catch (e) {
      await a.page.screenshot({ path: path.join(PASTA, `ramo-${nome}-ERRO-a.png`) }).catch(() => {});
      await b.page.screenshot({ path: path.join(PASTA, `ramo-${nome}-ERRO-b.png`) }).catch(() => {});
      exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
    } finally {
      await Promise.all([a.ctx.close(), b.ctx.close()]);
    }
  }
  const deRamo = (browser, skins, roteiro) =>
    emParalelo(ALVOS.filter((x) => skins.some((s) => x.skin.startsWith(s))), (alvo) => dupla(browser, alvo, roteiro));
  const botao = (page, texto) => page.locator(".apx button", { hasText: texto }).last();
  const leia = (page, texto) => page.getByText(texto).last().waitFor({ timeout: 5000 });

  async function pedido(browser) {
    console.log("\n── Lanchonete: pedido, cozinha, pagamento, pausa ──");
    await deRamo(browser, ["lancheria"], async ({ a, b, foto, alvo, nome }) => {
      const carrinhoDaSkin = alvo.skin === "lancheria-2";
      if (carrinhoDaSkin) {
        // O carrinho é da skin: o fechamento dela abre a folha já com os itens.
        const mais = a.locator("[data-add]:visible");
        await mais.nth(0).tap();
        await a.waitForTimeout(900);
        await mais.nth(1).tap();
        await a.waitForTimeout(900);
        await a.getByText("Abrir pedido").last().tap();
        await a.locator("#carrinho-resumo").tap();
        await a.locator('input[name="recebimento"][value="retirada"]').waitFor({ state: "attached" });
        await foto(a, "1-carrinho-da-skin");
        await a.locator("#carrinho-enviar").tap();
        await a.locator(".apx-opcao[aria-pressed=true]", { hasText: "Retirada" }).waitFor();
        exigir((await a.locator(".apx-conta li").count()) === 2, `${nome}: a folha já abre com os dois itens do carrinho`);
      } else {
        await tocarNoSite(a);
        await foto(a, "1-cardapio");
        const mais = a.locator(".apx-cardapio li .apx-passo button:last-child");
        await mais.nth(0).tap();
        await mais.nth(2).tap();
        await foto(a, "2-escolhidos");
        await botao(a, "Continuar").tap();
      }
      await foto(a, "3-receber");
      await botao(a, "Fechar pedido").tap();
      await leia(a, "Recebido");
      await b.locator(".apx-comanda").waitFor();
      await foto(b, "4-cozinha");
      await botao(b, "Começar a preparar").tap();
      await a.locator(".apx-etapas [aria-current]", { hasText: "Em preparo" }).waitFor({ timeout: 4000 });
      await foto(a, "5-preparo");
      await botao(a, "Pagar agora").tap();
      await foto(a, "6-pagar");
      await a.locator(".apx-x").last().tap();
      await botao(b, "Cozinha cheia").tap();
      await a.locator(".apx-anuncio").waitFor({ timeout: 4000 });
      await foto(b, "7-pausada");
      while (await a.locator(".apx-x").count()) {
        await a.locator(".apx-x").last().tap();
        await a.waitForTimeout(400);
      }
      await foto(a, "8-aviso-no-site");
      await a.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await foto(a, "9-aviso-no-topo");
      const antes = await a.evaluate(() => { window.scrollTo({ top: 700, behavior: "instant" }); return window.scrollY - document.body.getBoundingClientRect().top; });
      await botao(b, "Voltar a receber").tap();
      await a.locator(".apx-anuncio").waitFor({ state: "detached", timeout: 4000 });
      exigir(antes > 0, `${nome}: o aviso some com um toque`);
    });
  }

  return { pedido };
}
