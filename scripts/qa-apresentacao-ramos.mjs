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

  /** Abre a folha de um item citado no site (o cartão do carro, do imóvel). */
  async function proposta(browser) {
    console.log("\n── Multimarcas e imobiliária: proposta, contraproposta, visita ──");
    await deRamo(browser, ["multimarcas", "imobiliaria"], async ({ a, b, foto }) => {
      await tocarNoSite(a);
      if (await a.locator(".apx-ajuste").count() === 0) {
        await foto(a, "1-itens");
        await a.locator(".apx-item:enabled").first().tap();
      }
      await a.locator(".apx-trilho .apx-opcao", { hasText: "10%" }).tap();
      await foto(a, "2-valor");
      await botao(a, "Enviar proposta").tap();
      await leia(a, "Proposta enviada");
      await b.locator(".apx-lances").waitFor();
      await foto(b, "3-painel");
      await botao(b, "Mudar o valor").tap();
      await b.locator(".apx-ajuste button").last().tap();
      await b.locator(".apx-ajuste button").last().tap();
      await foto(b, "4-contra");
      await botao(b, "Enviar contraproposta").tap();
      await a.locator(".apx-titulo", { hasText: "Contraproposta" }).waitFor({ timeout: 4000 });
      await foto(a, "5-contraproposta");
      await botao(a, "Aceitar R$").tap();
      await b.locator(".apx-linha", { hasText: "Proposta aceita" }).waitFor({ timeout: 4000 });
      await foto(a, "6-aceita");
      await a.locator(".apx-pe .apx-botao").first().tap();
      await a.locator(".apx-hora").nth(1).tap();
      await a.locator(".apx-pe .apx-botao").last().tap();
      await a.locator(".apx-bilhete").waitFor();
      await foto(a, "7-agendado");
      await b.locator(".apx-cartao.apx-novo").waitFor({ timeout: 4000 });
      await foto(b, "8-painel-fim");
    });
  }

  async function triagem(browser) {
    console.log("\n── Advocacia: três toques, ficha, conversa marcada ──");
    await deRamo(browser, ["advocacia"], async ({ a, b, foto, nome }) => {
      await tocarNoSite(a);
      const passos = [];
      for (let i = 0; (await a.locator(".apx-passos").count()) > 0 && i < 4; i += 1) {
        await foto(a, `${i + 1}-passo`);
        passos.push(await a.locator(".apx-titulo").last().innerText());
        await a.locator(".apx-item").first().tap();
        await a.waitForTimeout(500);
      }
      exigir(passos.length <= 3, `${nome}: no máximo três toques (${passos.length})`);
      await leia(a, "Recebemos seu contato");
      await b.locator(".apx-novo").waitFor({ timeout: 4000 });
      await foto(a, "4-enviado");
      await foto(b, "5-ficha");
      await botao(b, "Marcar como lida").tap();
      await leia(a, "A equipe já leu");
      await botao(a, "Agendar conversa").tap();
      if ((await a.locator(".apx-item[data-escolhido]").count()) === 0) await a.locator(".apx-item").last().tap();
      await a.locator(".apx-hora").nth(1).tap();
      await a.locator(".apx-pe .apx-botao").last().tap();
      await a.locator(".apx-bilhete").waitFor();
      await foto(a, "6-agendado");
      for (const [onde, page] of [["cliente", a], ["painel", b]]) {
        const texto = (await page.locator(".apx").allInnerTexts()).join(" ");
        exigir(!/R\$|sinal|Pix/.test(texto), `${nome}: nenhum preço nem pagamento no ${onde}`);
      }
    });
  }

  async function orcamento(browser) {
    console.log("\n── Estética automotiva e tatuagem: orçamento com foto ──");
    await deRamo(browser, ["automotiva", "tatuagem"], async ({ a, b, foto, nome, alvo }) => {
      if (alvo.skin.startsWith("tatuagem")) {
        // Ali o orçamento é o segundo caminho: um toque dentro da conversa.
        await tocarNoSite(a, ".apx-folha, .msg-tela");
        if (await a.locator(".msg-tela").count()) {
          await a.locator(".msg-barra textarea").fill("quero um orçamento");
          await a.locator(".msg-manda").tap();
          await a.locator(".msg-opcao:enabled", { hasText: "Pedir orçamento" }).last().tap();
          await a.locator(".apx-folha").waitFor();
        }
      } else await tocarNoSite(a);
      await a.locator(".apx-tres .apx-opcao").nth(2).tap();
      // Uma foto de câmera de verdade: grande, e tem de sair reduzida.
      const grande = await a.evaluate(async () => {
        const c = document.createElement("canvas");
        c.width = 3000;
        c.height = 2250;
        const g = c.getContext("2d");
        for (let i = 0; i < 30000; i += 1) {
          g.fillStyle = `hsl(${(i * 47) % 360} 60% ${20 + (i % 60)}%)`;
          g.fillRect((i * 331) % 3000, (i * 173) % 2250, 30 + (i % 50), 24 + (i % 37));
        }
        return c.toDataURL("image/jpeg", 0.95).split(",")[1];
      });
      const bytes = Buffer.from(grande, "base64");
      const subiu = a.waitForRequest((r) => r.url().includes("/arquivo") && r.method() === "POST");
      await a.locator('.apx-corpo input[type="file"]').setInputFiles({ name: "carro.jpg", mimeType: "image/jpeg", buffer: bytes });
      const enviados = Number(await (await subiu).headerValue("content-length"));
      exigir(bytes.length > 400_000 && enviados <= 200 * 1024, `${nome}: foto de ${Math.round(bytes.length / 1024)} KB sai com ${Math.round(enviados / 1024)} KB`);
      await a.locator(".apx-foto img").waitFor();
      if ((await a.locator(".apx-item[data-escolhido]").count()) === 0) await a.locator(".apx-item").first().tap();
      await a.locator(".apx-item").nth(1).tap();
      await a.locator(".apx-corpo").last().evaluate((e) => e.scrollTo(0, 0));
      await foto(a, "1-pedido");
      await botao(a, "Enviar pedido").tap();
      await leia(a, "Pedido enviado");
      await b.locator(".apx-foto img").waitFor({ timeout: 5000 });
      await b.locator(".apx-foto").scrollIntoViewIfNeeded();
      await foto(b, "2-painel");
      await b.locator(".apx-ajuste button").last().tap();
      await b.locator(".apx-hora").nth(2).tap();
      await b.locator(".apx-ajuste").scrollIntoViewIfNeeded();
      await foto(b, "3-responder");
      await botao(b, "Responder com").tap();
      await a.locator(".apx-titulo", { hasText: "Seu orçamento" }).waitFor({ timeout: 4000 });
      await foto(a, "4-resposta");
      await botao(a, "Aceitar e agendar").tap();
      await leia(a, "Orçamento aceito");
      await botao(a, "Ver agendamento").tap();
      await a.locator(".apx-bilhete").waitFor();
      await foto(a, "5-agendado");
      await foto(b, "6-painel-fim");
    });
  }

  return { pedido, proposta, triagem, orcamento };
}
