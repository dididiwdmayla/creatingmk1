/**
 * Os passos da PARTE 3 do modo Apresentação: um roteiro completo por ramo, com
 * dois navegadores, na variante clara e na escura de cada skin em que o módulo
 * aparece. Roda por qa-apresentacao.mjs; ver o cabeçalho de lá.
 */
import path from "node:path";

export function criarPassosDosRamos(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, exigir, emParalelo, conferirLayout, agendar, PASTA, ALVOS, idDe, idCheio, base, cookie } = f;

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

  /** A aba "Site" do painel. */
  const abrirAbaSite = (pagina) => pagina.locator(".apx-abas button", { hasText: "Site" }).tap();

  /** O atalho do resumo mora na aba Ajustes do painel. */
  async function ajuste(pagina, qual) {
    await pagina.locator(".apx-abas button", { hasText: "Ajustes" }).tap();
    await botao(pagina, qual).tap();
  }

  /**
   * A ferramenta do ramo: pelo botão do site que a abre ou, onde nenhum abre,
   * pedindo na conversa.
   */
  async function abrirFerramenta(a, modulo, pedido, atalho) {
    if (await tocarNoSite(a, ".apx-folha", { abre: modulo })) return;
    await tocarNoSite(a, ".msg-tela");
    await a.locator(".msg-barra textarea").fill(pedido);
    await a.locator(".msg-manda").tap();
    await a.locator(".msg-opcao:enabled", { hasText: atalho }).last().tap();
    await a.locator(".apx-folha").waitFor();
  }

  /** O fecho de todo roteiro: "Ver o que aconteceu", com a etiqueta sempre à vista. */
  async function resumir({ b, foto, nome }, espera) {
    while (await b.locator(".apx-x").count()) {
      await b.locator(".apx-x").last().tap();
      await b.waitForTimeout(400);
    }
    await ajuste(b, "Ver o que aconteceu");
    const tela = b.locator(".apx-tela-sobe");
    await tela.locator(".apx-vistos").waitFor();
    await foto(b, "resumo");
    const texto = await tela.innerText();
    for (const parte of espera) exigir(texto.includes(parte), `${nome}: resumo diz "${parte}"`);
    await tela.evaluate((e) => e.scrollTo(0, e.scrollHeight));
    await b.waitForTimeout(200);
    exigir(await tela.locator(".apx-etiqueta").evaluate((e) => e.getBoundingClientRect().top >= 0), `${nome}: "Demonstração" continua à vista no fim`);
    await b.screenshot({ path: path.join(PASTA, `ramo-${nome}-resumo-fim.png`) });
    return texto;
  }

  /** Barbearia, pet shop, estética: conversa, agenda, sinal, lembrete, resumo. */
  async function agenda(browser) {
    console.log("\n── Barbearia, pet shop, estética: conversa, agenda, sinal, lembrete ──");
    await deRamo(browser, ["barbearia", "petshop", "estetica"], async (r) => {
      const { a, b, foto } = r;
      const ultima = (texto) => a.locator(".msg-opcao:enabled", texto && { hasText: texto });
      await tocarNoSite(a, ".apx-folha, .msg-tela");
      if (await a.locator(".msg-tela").count()) {
        await a.locator(".msg-barra textarea").fill("tem horário amanhã?");
        await a.locator(".msg-manda").tap();
        await ultima().first().tap();
        await leia(a, "O que você quer agendar");
        await a.waitForTimeout(700);
        await ultima().last().tap();
        const naLista = a.locator(".msg-baixo .msg-escolha").first();
        if (await naLista.waitFor({ timeout: 1500 }).then(() => true, () => false)) await naLista.tap();
      } else {
        await agendar(a);
      }
      await b.locator(".apx-novo").waitFor({ timeout: 5000 });
      await foto(a, "1-agendado");
      const pagar = a.locator(".msg-opcao[data-cheia], .apx-folha .apx-botao", { hasText: "Pagar" }).last();
      await pagar.tap();
      await a.getByRole("button", { name: "Cartão", exact: true }).tap();
      await a.getByRole("button", { name: /^Pagar/ }).last().tap();
      await a.locator(".apx-certo").waitFor({ timeout: 8000 });
      await foto(a, "2-pago");
      await b.locator(".apx-avanca").tap();
      await b.waitForTimeout(600);
      await foto(b, "3-painel");
      await resumir(r, ["Agendamentos", "Valor simulado", "O cliente paga direto pelo site.", "A combinar"]);
    });
  }

  /** No Radar: o rótulo em /config, o resumo que o obedece e a ficha do lead. */
  async function radar(browser) {
    console.log("\n── /config, resumo e ficha do lead ──");
    const alvo = ALVOS[0];
    const r = await celular(browser, { deviceScaleFactor: 2 });
    await r.ctx.addCookies([{ ...cookie(), url: base() }]);
    const foto = (nome) => r.page.screenshot({ path: path.join(PASTA, `radar-${nome}.png`) });
    try {
      await r.page.goto(`${base()}/config`, { waitUntil: "load" });
      await r.page.getByRole("button", { name: /Recursos da apresentação/ }).tap();
      const campo = (nome) => r.page.locator("label", { hasText: nome }).locator("select");
      await campo("Agendamento").waitFor();
      for (const [nome, valor] of [["Agendamento", "incluido"], ["Mensagens com atendente automático", "proxima"]]) {
        const resposta = r.page.waitForResponse((x) => x.url().includes("/api/config/apresentacao") && x.request().method() === "PUT");
        await campo(nome).selectOption(valor);
        exigir((await resposta).ok(), `/config guarda "${nome}"`);
      }
      await r.page.getByRole("button", { name: /Recursos da apresentação/ }).scrollIntoViewIfNeeded();
      await foto("config");
      await dupla(browser, alvo, async (d) => {
        await tocarNoSite(d.a, ".msg-tela");
        await d.a.locator(".msg-barra textarea").fill("quanto custa?");
        await d.a.locator(".msg-manda").tap();
        await d.a.locator(".msg-opcao:enabled").first().waitFor();
        await abrirAbaSite(d.b);
        await d.b.locator(".apx-miolo .apx-tres .apx-opcao").nth(1).tap();
        await d.b.locator(".apx-miolo .apx-tres .apx-opcao").nth(0).tap();
        await d.b.waitForTimeout(500);
        const texto = await resumir(d, ["Etapa seguinte", "Conversas resolvidas sem ninguém digitar"]);
        exigir(!texto.includes("Incluído no site"), "o que não foi usado não aparece no resumo");
      });
      const status = async () => (await (await r.ctx.request.get(`${base()}/api/leads/${idCheio(alvo)}`)).json()).lead?.status;
      exigir((await status()) === "novo", "o status do lead não mudou");
      await r.page.goto(`${base()}/leads/${idCheio(alvo)}`, { waitUntil: "load" });
      const secao = r.page.locator("section", { has: r.page.getByRole("heading", { name: "Apresentações", exact: true }) });
      await secao.waitFor();
      const ficha = await secao.innerText();
      exigir(/QA/.test(ficha) && /Mudar o site ao vivo\s*2 toques/.test(ficha), `a ficha diz quem e o quê: ${ficha.replaceAll("\n", " | ")}`);
      await secao.scrollIntoViewIfNeeded();
      await foto("ficha");
    } catch (e) {
      await foto("ERRO");
      throw e;
    } finally {
      await r.ctx.close();
    }
  }

  async function pedido(browser) {
    console.log("\n── Lanchonete: pedido, cozinha, pagamento, pausa ──");
    await deRamo(browser, ["lancheria"], async (r) => {
      const { a, b, foto, alvo, nome } = r;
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
      await resumir(r, ["Pedidos", "Valor simulado", "O pedido chega pronto para a cozinha."]);
    });
  }

  /** Abre a folha de um item citado no site (o cartão do carro, do imóvel). */
  async function proposta(browser) {
    console.log("\n── Multimarcas e imobiliária: proposta, contraproposta, visita ──");
    await deRamo(browser, ["multimarcas", "imobiliaria"], async (r) => {
      const { a, b, foto } = r;
      await abrirFerramenta(a, "proposta", "quero fazer uma proposta", "Fazer uma proposta");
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
      await resumir(r, ["Propostas", "Agendamentos", "Valor simulado"]);
    });
  }

  async function triagem(browser) {
    console.log("\n── Advocacia: três toques, ficha, conversa marcada ──");
    await deRamo(browser, ["advocacia"], async (r) => {
      const { a, b, foto, nome } = r;
      await abrirFerramenta(a, "triagem", "quero contar meu caso", "Contar o que preciso");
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
      const resumo = await resumir(r, ["Fichas recebidas", "Agendamentos"]);
      exigir(!/R\$|Valor|paga/i.test(resumo), `${nome}: nem no resumo`);
    });
  }

  async function orcamento(browser) {
    console.log("\n── Estética automotiva e tatuagem: orçamento com foto ──");
    await deRamo(browser, ["automotiva", "tatuagem"], async (r) => {
      const { a, b, foto, nome } = r;
      await abrirFerramenta(a, "orcamento", "quero um orçamento", "Pedir orçamento");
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
      await resumir(r, ["Orçamentos", "Agendamentos", "Valor simulado"]);
    });
  }

  /**
   * "Meu site" em toda skin, com a página do cliente parada no item que vai
   * mudar. Portões: muda sozinho, o elemento é o mesmo (não foi refeito), não
   * pisca, a rolagem não sai do lugar e nada se desloca.
   */
  async function site(browser) {
    console.log("\n── Meu site ao vivo, em todas as skins ──");
    await deRamo(browser, [""], async ({ a, b, foto, nome, alvo }) => {
      await abrirAbaSite(b);
      const linhas = b.locator(".apx-miolo .apx-item");
      await linhas.first().waitFor();
      const original = (await linhas.first().locator("b").innerText()).trim();
      const comPreco = (await linhas.first().locator("span").count()) > 0;
      const rolagem = await a.evaluate(async (texto) => {
        document.documentElement.style.scrollBehavior = "auto";
        // Passa pela página inteira: o que entra ao aparecer já entrou.
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((ok) => setTimeout(ok, 40));
        }
        window.__achar = (qual) => {
          const folhas = [...document.querySelectorAll("body *")].filter(
            (e) => !e.closest("[data-apx],script,style") && e.getClientRects().length && e.textContent.trim().toLowerCase() === qual.toLowerCase(),
          );
          return folhas.find((e) => /servicos\.0\.nome/.test(e.dataset.demoSlot ?? "")) ?? folhas.at(0);
        };
        const alvo = window.__achar(texto);
        if (!alvo) return null;
        alvo.scrollIntoView({ block: "center" });
        await new Promise((ok) => setTimeout(ok, 1200));
        window.__alvo = alvo;
        window.__cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__cls += e.value))).observe({ type: "layout-shift" });
        window.__visivel = 1;
        const passo = () => {
          let o = 1;
          // O pacote da lancheria-2 refaz a árvore quando os dados mudam: segue
          // o elemento novo, que tem de nascer visível e no mesmo lugar.
          if (!window.__alvo.isConnected) {
            window.__refeito = true;
            window.__alvo = window.__achar("Nome Trocado") ?? window.__achar(texto) ?? window.__alvo;
            if (!window.__alvo.isConnected) o = 0;
          }
          for (let e = window.__alvo; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
          window.__visivel = Math.min(window.__visivel, o);
          requestAnimationFrame(passo);
        };
        passo();
        return Math.round(window.scrollY);
      }, original);
      exigir(rolagem !== null, `${nome}: "${original}" está na página`);
      if (rolagem === null) return;
      await foto(a, "1-antes");
      await linhas.first().tap();
      await b.locator(".apx-editar .apx-campo").first().fill("Nome Trocado");
      if (comPreco) await b.locator(".apx-editar .apx-campo").nth(1).fill("77");
      await foto(b, "2-painel");
      await b.locator(".apx-editar .apx-botao").first().tap();
      const t = Date.now();
      await a.waitForFunction(() => /nome trocado/i.test(window.__alvo.textContent), undefined, { timeout: 8000 });
      const levou = Date.now() - t;
      await a.waitForTimeout(900);
      const depois = await a.evaluate(() => ({
        mesmo: !window.__refeito,
        y: Math.round(window.scrollY),
        cls: window.__cls,
        visivel: window.__visivel,
        // Há skin que escreve o "77" e o ",00" em elementos separados.
        preco: /77\s*,00/.test(document.body.innerText),
        redondo: /R\$\s*77(?![\d.,])/.test(document.body.innerText),
      }));
      await foto(a, "3-depois");
      const refaz = alvo.skin === "lancheria-2";
      exigir(depois.mesmo || refaz, `${nome}: mudou no lugar, em ${levou} ms`);
      exigir(Math.abs(depois.y - rolagem) <= 1, `${nome}: rolagem de ${rolagem} para ${depois.y}`);
      exigir(depois.cls <= 0.1, `${nome}: deslocamento ${depois.cls.toFixed(4)}`);
      exigir(depois.visivel > 0.95, `${nome}: sem piscar (${depois.visivel.toFixed(2)})`);
      // A imobiliária escreve preço redondo sem centavos.
      const preco = alvo.skin === "imobiliaria-curada" ? depois.redondo && !depois.preco : depois.preco;
      if (comPreco) exigir(preco, `${nome}: preço novo na página`);

      if (/imobiliaria|multimarcas/.test(alvo.skin)) {
        await linhas.first().tap();
        await botao(b, "Marcar como vendido").tap();
        await a.locator("[data-ap-vendido]").first().waitFor({ timeout: 5000 });
        await foto(a, "4-vendido");
      }
      const pronto = b.locator(".apx-bloco-aviso .apx-trilho .apx-opcao").first();
      const aviso = (await pronto.innerText()).trim();
      await pronto.tap();
      await botao(b, "Mostrar no site").tap();
      await a.locator(".apx-anuncio", { hasText: aviso }).waitFor({ timeout: 5000 });
      await b.locator(".apx-miolo .apx-tres .apx-opcao").nth(1).tap();
      await a.locator(".apx-anuncio", { hasText: "fechado" }).or(a.locator(".apx-anuncio", { hasText: "Fechado" })).first().waitFor({ timeout: 5000 });
      await foto(a, "5-aviso");
      await b.evaluate(() => window.scrollTo(0, 0));
      await foto(b, "6-painel");
      await botao(b, "Desfazer tudo").tap();
      await a.waitForFunction((x) => window.__alvo.textContent.trim().toLowerCase() === x.toLowerCase() && !document.querySelector(".apx-anuncio,[data-ap-vendido]"), original, { timeout: 8000 });
      const fim = await a.evaluate(() => ({ y: Math.round(window.scrollY), mesmo: !window.__refeito }));
      // Rente ao topo, a faixa do aviso leva para o alto de propósito.
      const renteAoTopo = rolagem < 110 && fim.y === 0;
      exigir((fim.mesmo || refaz) && (renteAoTopo || Math.abs(fim.y - rolagem) <= 1), `${nome}: desfeito, rolagem de ${rolagem} para ${fim.y}`);
    });
  }

  /** O mesmo com um celular só: a mudança vai com o aparelho, e sem rede espera por ela. */
  async function siteUm(browser) {
    console.log("\n── Meu site com um celular só ──");
    const alvo = ALVOS[0];
    const { cliente } = await abrirSessao(idDe(alvo));
    const { ctx, page } = await celular(browser, {});
    try {
      await abrirSite(page, `${cliente}&um=1`);
      await page.waitForLoadState("networkidle");
      await tocarNoSite(page);
      await agendar(page);
      await page.locator(".apx-aviso").tap();
      const trocar = async (de, para) => {
        await abrirAbaSite(page);
        await page.locator(".apx-miolo .apx-item", { hasText: de }).first().tap();
        await page.locator(".apx-editar .apx-campo").first().fill(para);
        await page.locator(".apx-editar .apx-botao").first().tap();
        await page.locator(".apx-miolo .apx-item", { hasText: para }).waitFor();
      };
      const naPagina = (t) =>
        page.waitForFunction(
          (x) => [...document.querySelectorAll("body *")].some((e) => !e.closest("[data-apx]") && !e.children.length && e.textContent.trim() === x),
          t,
          { timeout: 8000 },
        );
      const primeiro = await page.evaluate(() => document.querySelector('[data-demo-slot="servicos.0.nome"]').textContent.trim());
      await trocar(primeiro, "Com Rede");
      await naPagina("Com Rede");
      exigir(true, "com rede, a página acompanha");
      await ctx.setOffline(true);
      const url = page.url();
      let recarregou = false;
      page.on("framenavigated", () => (recarregou = true));
      await trocar("Com Rede", "Sem Rede");
      await page.waitForTimeout(1500);
      exigir(!recarregou && page.url() === url, "sem rede, a página não recarrega nem some");
      await ctx.setOffline(false);
      await naPagina("Sem Rede");
      exigir(true, "a rede volta e a página acompanha sozinha");
    } finally {
      await ctx.close();
    }
  }

  return { agenda, pedido, proposta, triagem, orcamento, site, siteUm, radar };
}
