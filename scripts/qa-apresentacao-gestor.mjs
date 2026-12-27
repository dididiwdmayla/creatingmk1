/**
 * Os passos da ÁREA DO DONO (aba "Site" do painel): os dois celulares lado a
 * lado, um roteiro por skin. Roda por qa-apresentacao.mjs; ver o cabeçalho de lá.
 */
import path from "node:path";

export function criarPassosDoGestor(f) {
  const { celular, abrirSessao, exigir, emParalelo, conferirLayout, PASTA, ALVOS, idCheio } = f;
  const abrirAba = (page) => page.locator(".apx-abas button", { hasText: "Site" }).tap();

  /** A aba em 360 px, a miniatura, e o site aberto de dentro do painel. */
  async function abaSite(browser) {
    console.log("\n── A aba Site em 360 px ──");
    await emParalelo(ALVOS, async (alvo) => {
      const nome = `${alvo.skin}-${alvo.variante}`;
      const urls = await abrirSessao(idCheio(alvo));
      const { ctx, page } = await celular(browser, { deviceScaleFactor: 2, viewport: { width: 360, height: 740 } });
      const foto = async (passo) => {
        await page.waitForTimeout(500);
        const ruins = await page.evaluate(conferirLayout);
        exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
        await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-${passo}.png`) });
      };
      try {
        await page.goto(urls.painel, { waitUntil: "load" });
        await abrirAba(page);
        await page.locator(".apx-vitrine").waitFor();
        await foto("1-aba");
        await page.locator(".apx-vitrine").tap();
        const site = page.frameLocator(".apx-olhar iframe");
        await site.locator("[data-demo-slot]").first().waitFor({ state: "attached" });
        exigir((await site.locator(".apx-folha").count()) === 0, `${nome}: o site aberto pelo painel só mostra`);
        await page.waitForTimeout(1200);
        await foto("2-como-o-cliente-ve");
        await page.locator(".apx-olhar .apx-volta").tap();
        await page.locator(".apx-olhar").waitFor({ state: "detached" });
      } catch (e) {
        await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-ERRO.png`) }).catch(() => {});
        exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
      } finally {
        await ctx.close();
      }
    });
  }

  return { abaSite };
}
