/**
 * O PAINEL COMO PRODUTO PRONTO, em toda skin que marca horário, na variante
 * clara e na escura: confirmação na hora mudada ao vivo, nome completo de quem
 * marcou, ficha, clientes, caixa, e o horário que o próprio dono marca. Roda
 * por qa-apresentacao.mjs (--so=dono); as imagens são para OLHAR.
 */
import path from "node:path";

export function criarPassosDoDono(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, exigir, emParalelo, conferirLayout, PASTA, ALVOS, idCheio } = f;
  const NOME = "Marina Duarte de Albuquerque";

  async function roteiro(browser, alvo) {
    const nome = `${alvo.skin}-${alvo.variante}`;
    const urls = await abrirSessao(idCheio(alvo).replace("cheia-", "dono-"));
    const a = await celular(browser, { deviceScaleFactor: 2 });
    const b = await celular(browser, { deviceScaleFactor: 2 });
    const foto = async (page, passo) => {
      await page.waitForTimeout(500);
      const ruins = await page.evaluate(conferirLayout);
      exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
      await page.screenshot({ path: path.join(PASTA, `dono-${nome}-${passo}.png`) });
    };
    const aba = (texto) => b.page.locator(".apx-abas button", { hasText: texto }).tap();
    const fechar = async (page) => {
      await page.locator(".apx-x").last().tap();
      await page.waitForTimeout(350);
    };
    try {
      await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
      await foto(b.page, "1-hoje");
      await aba("Ajustes");
      await b.page.getByRole("radio", { name: /Confirma na hora/ }).tap();
      await b.page.locator('[role=radio][aria-checked=true]', { hasText: "Confirma na hora" }).waitFor({ timeout: 4000 });
      await foto(b.page, "2-ajustes");
      // A consulta do outro celular leva até 1,5 s para trazer o ajuste.
      await a.page.waitForTimeout(1_800);

      await tocarNoSite(a.page);
      await a.page.locator(".apx-folha").waitFor();
      const item = a.page.locator(".apx-item:enabled");
      if (!(await a.page.locator(".apx-item[data-escolhido]").count())) await item.first().tap();
      await a.page.locator(".apx-hora").first().tap();
      const marcar = a.page.locator(".apx-pe .apx-botao").first();
      await marcar.tap();
      exigir(await a.page.locator(".apx-erro").isVisible(), `${nome}: sem nome, a folha diz o que falta`);
      await a.page.locator(".apx-campo").fill(NOME);
      await foto(a.page, "3-nome");
      await marcar.tap();
      await a.page.locator('.apx-status[data-s="confirmado"]').waitFor({ timeout: 4000 });
      exigir((await a.page.locator(".apx-folha").innerText()).includes(NOME), `${nome}: o cliente vê o horário no nome dele`);
      await foto(a.page, "4-confirmado");

      await aba("Hoje");
      await b.page.locator(".apx-novo", { hasText: NOME }).waitFor({ timeout: 4000 });
      exigir((await b.page.locator(".apx-novo .apx-botao").count()) === 0, `${nome}: confirmado sozinho não pede toque ao dono`);
      await foto(b.page, "5-chegou");
      await aba("Agenda");
      await b.page.locator(".apx-compromisso", { hasText: NOME }).tap();
      await foto(b.page, "6-ficha");
      const receber = b.page.locator(".apx-pe .apx-botao", { hasText: "no local" });
      const cobra = (await receber.count()) > 0;
      if (cobra) await receber.tap();
      await fechar(b.page);
      if (cobra) {
        await aba("Caixa");
        await b.page.locator(".apx-extrato li", { hasText: NOME }).waitFor({ timeout: 4000 });
        await foto(b.page, "7-caixa");
      }
      await aba("Clientes");
      exigir((await b.page.locator(".apx-clientes li").first().innerText()).includes(NOME), `${nome}: quem marcou é o primeiro cliente da lista`);
      await foto(b.page, "8-clientes");

      await aba("Agenda");
      await b.page.locator(".apx-miolo>.apx-botao").tap();
      await b.page.locator(".apx-campo").fill("Rita Lemos");
      const hora = b.page.locator(".apx-hora").last();
      await hora.tap();
      await foto(b.page, "9-novo");
      await b.page.locator(".apx-pe .apx-botao").tap();
      await b.page.locator(".apx-compromisso", { hasText: "Rita Lemos" }).waitFor({ timeout: 4000 });
      await foto(b.page, "10-agenda");
    } catch (e) {
      await a.page.screenshot({ path: path.join(PASTA, `dono-${nome}-ERRO-a.png`) }).catch(() => {});
      await b.page.screenshot({ path: path.join(PASTA, `dono-${nome}-ERRO-b.png`) }).catch(() => {});
      exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
    } finally {
      await Promise.all([a.ctx.close(), b.ctx.close()]);
    }
  }

  return {
    async dono(browser) {
      console.log("\n── O painel do dono como produto ──");
      // Lanchonete não marca horário: o roteiro dela é o do pedido.
      await emParalelo(ALVOS.filter((x) => !x.skin.startsWith("lancheria")), (alvo) => roteiro(browser, alvo));
    },
  };
}
