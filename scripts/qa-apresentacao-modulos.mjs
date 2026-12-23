/**
 * Os passos da PARTE 2 do modo Apresentação (mensagens, WhatsApp de verdade,
 * pagamento e avanço no tempo). Rodam por qa-apresentacao.mjs, que sobe o
 * servidor e empresta as ferramentas; ver o cabeçalho de lá.
 */
import crypto from "node:crypto";
import path from "node:path";

export function criarPassosDosModulos(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, quando, exigir, emParalelo, PASTA, ALVOS, idCheio, base, cookie, CHAVE_APARELHO } = f;
  const foto = (page, nome) => page.screenshot({ path: path.join(PASTA, `${nome}.png`) });
  const segredoDe = (url) => new URL(url).searchParams.get("ap") ?? url.split("/").at(-1);
  const novoId = () => crypto.randomBytes(10).toString("hex");

  async function evento(segredo, modulo, tipo, dados = {}) {
    const res = await fetch(`${base()}/api/demo-apresentacao`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ segredo, evento: { id: novoId(), modulo, tipo, dados } }),
    });
    const corpo = await res.json();
    if (!corpo.ok) throw new Error(`${modulo}.${tipo}: ${res.status} ${JSON.stringify(corpo).slice(0, 200)}`);
    return corpo.visao.modulos;
  }
  const ultimaDe = (modulos) => modulos.conversa.mensagens.at(-1);

  /** Marca pela conversa, por requisição, até sobrar o botão de pagar (se a demo cobra). */
  async function marcarPelaApi(segredo) {
    let m = await evento(segredo, "conversa", "texto", { texto: "tem horário amanhã?" });
    m = await evento(segredo, "conversa", "toque", { mensagem: ultimaDe(m).id, opcao: 0 });
    const { id, opcoes } = ultimaDe(m);
    if (opcoes?.[0]?.acao.t === "item") {
      const comPreco = opcoes.findIndex((o) => /\d/.test(o.detalhe ?? ""));
      m = await evento(segredo, "conversa", "toque", { mensagem: id, opcao: Math.max(0, comPreco) });
    }
    return m;
  }
  const escrever = async (page, texto) => {
    await page.locator(".msg-barra textarea").fill(texto);
    await page.locator(".msg-manda").tap();
  };
  const opcao = (page, texto) => page.locator(".msg-opcao:enabled", texto ? { hasText: texto } : {}).last();

  /** Nada estoura, nada corta, e a última mensagem está à vista acima da barra. */
  const conferirConversa = () => {
    const ruins = [];
    const largura = document.documentElement.clientWidth;
    const tela = [...document.querySelectorAll(".msg-tela")].at(-1);
    for (const el of tela.querySelectorAll("*")) {
      if (el.closest(".msg-prontas, svg") || !el.getClientRects().length) continue;
      const r = el.getBoundingClientRect();
      if (r.right > largura + 1 || r.left < -1) ruins.push(`estoura: ${el.className || el.tagName}`);
    }
    for (const b of tela.querySelectorAll("button")) {
      const r = b.getBoundingClientRect();
      if (r.width && r.height < 36) ruins.push(`alvo pequeno: ${b.className} ${Math.round(r.height)}`);
    }
    const rolo = tela.querySelector(".msg-rolo");
    if (rolo?.lastElementChild) {
      const fim = rolo.lastElementChild.getBoundingClientRect().bottom;
      const pe = tela.querySelector(".msg-meio").getBoundingClientRect().bottom;
      if (fim > pe + 1) ruins.push(`última mensagem coberta: ${Math.round(fim - pe)} px`);
      if (tela.getBoundingClientRect().bottom > window.innerHeight + 1) ruins.push("a barra passa da tela");
    }
    return [...new Set(ruins)];
  };

  /** O aplicativo de mensagens nos dois lados, claro e escuro, em três larguras. */
  async function mensagens(browser) {
    console.log("\n── Mensagens: dois lados, claro e escuro, 360/390/430 ──");
    const casos = [360, 390, 430].flatMap((largura) => ["light", "dark"].map((esquema) => ({ largura, esquema })));
    // Os ramos em que o botão do site abre a conversa direto.
    const comConversa = ALVOS.filter((a) => /barbearia|tatuagem|petshop|estetica/.test(a.skin));
    await emParalelo(casos.map((c, i) => ({ ...c, i })), async ({ largura, esquema, i }) => {
      const nome = `msg-${largura}-${esquema === "light" ? "claro" : "escuro"}`;
      const urls = await abrirSessao(idCheio(comConversa[(i * 3) % comConversa.length]));
      const viewport = { width: largura, height: 780 };
      const a = await celular(browser, { viewport, colorScheme: esquema });
      const b = await celular(browser, { viewport, colorScheme: esquema });
      const conferir = async (page, passo) => {
        await page.waitForTimeout(450);
        const ruins = await page.evaluate(conferirConversa);
        exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
        await foto(page, `${nome}-${passo}`);
      };
      /** Teclado aberto: a área visível encolhe e o campo tem o foco. */
      const teclado = async (page, aberto) => {
        await page.setViewportSize({ width: largura, height: aberto ? 780 - 300 : 780 });
        if (aberto) await page.locator(".msg-barra textarea").focus();
        else await page.locator(".msg-barra textarea").blur();
      };
      await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
      await tocarNoSite(a.page, ".msg-tela");
      await conferir(a.page, "c1-abriu");
      await escrever(a.page, "Oi! vcs abrem sábado?");
      await a.page.waitForSelector(".msg-digita");
      await quando(a.page, () => document.querySelectorAll(".msg-linha").length >= 2 && !document.querySelector(".msg-digita"));
      await escrever(a.page, "tem horário amanhã?");
      await opcao(a.page).waitFor();
      await conferir(a.page, "c2-horarios");
      await teclado(a.page, true);
      await conferir(a.page, "c3-teclado");
      await teclado(a.page, false);
      await b.page.locator(".apx-conversas .msg-escolha").tap();
      await conferir(b.page, "p1-lista");
      await b.page.locator(".msg-tela .msg-contato").first().tap();
      await conferir(b.page, "p2-conversa");
      await teclado(b.page, true);
      await b.page.locator(".msg-barra textarea").fill("Oi, aqui é da equipe. Amanhã está ótimo!");
      await conferir(b.page, "p3-teclado");
      await quando(a.page, () => document.querySelector(".msg-sub[data-vivo]"));
      await b.page.locator(".msg-manda").tap();
      await quando(a.page, () => document.body.innerText.includes("aqui é da equipe"));
      await quando(b.page, () => /Lido/.test(document.querySelector(".msg-estado")?.textContent ?? ""));
      await conferir(b.page, "p4-lido");
      await a.page.locator(".msg-quem").tap();
      await conferir(a.page, "c4-perfil");
      await Promise.all([a.ctx.close(), b.ctx.close()]);
    });
  }

  /** Três celulares e a sequência inteira, com pausa de gente em cada toque. */
  async function tres(browser) {
    console.log("\n── Três celulares: conversar, agendar, pagar, lembrar ──");
    const urls = await abrirSessao(idCheio(ALVOS[0]));
    const [a, b, c] = await Promise.all([1, 2, 3].map(() => celular(browser, { deviceScaleFactor: 2 })));
    await b.page.goto(urls.painel, { waitUntil: "load" });
    const marcos = [];
    const inicio = Date.now();
    const marco = (nome) => marcos.push(`${nome} ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
    const tocar = async (alvo) => {
      await alvo.waitFor();
      await alvo.page().waitForTimeout(1_500);
      await alvo.tap();
    };
    await abrirSite(a.page, urls.cliente);
    marco("site");
    await a.page.waitForTimeout(3_000);
    await tocarNoSite(a.page, ".msg-tela");
    await a.page.waitForTimeout(4_000);
    await escrever(a.page, "tem horário amanhã?");
    await tocar(opcao(a.page));
    marco("conversou");
    // Sem saber o serviço, o atendente pergunta: lista ou botões.
    const lista = a.page.locator(".msg-opcao:enabled").last();
    await quando(a.page, () => document.body.innerText.includes("O que você quer agendar"));
    await tocar(lista);
    const naFolha = a.page.locator(".msg-baixo .msg-escolha", { hasText: "R$" }).first();
    if (await naFolha.waitFor({ timeout: 1_500 }).then(() => true, () => false)) await tocar(naFolha);
    const pagar = a.page.locator(".msg-opcao[data-cheia]").last();
    await pagar.waitFor();
    await b.page.waitForSelector(".apx-novo");
    exigir((await b.page.locator(".apx-novo").innerText()).includes("Aguardando sinal"), "painel: horário novo, aguardando sinal");
    marco("agendou");
    await foto(a.page, "tres-1-agendado");
    await tocar(pagar);
    await tocar(a.page.getByRole("button", { name: "Pix", exact: true }));
    await a.page.waitForSelector(".apx-qr svg path");
    await a.page.waitForTimeout(400);
    await foto(a.page, "tres-2-qr");
    const visao = await (
      await fetch(`${base()}/api/demo-apresentacao?visto=0&outro=0&sinais=x`, { headers: { "x-apresentacao": segredoDe(urls.cliente) } })
    ).json();
    const cobranca = visao.modulos.pagamento.cobrancas[0].id;
    await c.page.goto(`${base()}/demo/pagar/${segredoDe(urls.cliente).slice(0, 24)}${cobranca}`, { waitUntil: "load" });
    await foto(c.page, "tres-3-quem-paga");
    // Sobrou no painel desde o "Recebido hoje": o valor só muda aprovado.
    const aprovado = [a, b].map(({ page }, i) =>
      quando(page, (painel) => (painel ? document.body.innerText.includes("Garantido") : !!document.querySelector(".apx-certo")), i === 1),
    );
    await tocar(c.page.getByRole("button", { name: "Pagar", exact: true }));
    const [emA, emB] = await Promise.all(aprovado);
    marco("pagou");
    exigir(Math.abs(emA - emB) <= 1_000, `aprovado nos dois celulares com ${Math.abs(emA - emB)} ms de diferença`);
    exigir(await c.page.waitForSelector(".apx-certo"), "aprovado também em quem pagou");
    await a.page.waitForTimeout(400);
    await foto(a.page, "tres-4-aprovado");
    await foto(c.page, "tres-5-pago");
    await tocar(a.page.locator(".apx-pe .apx-botao"));
    await b.page.screenshot({ path: path.join(PASTA, "tres-6-painel.png"), fullPage: true });
    await tocar(b.page.locator(".apx-avanca"));
    await quando(a.page, () => document.body.innerText.includes("Lembrete:"));
    marco("lembrete");
    const total = (Date.now() - inicio) / 1000;
    await a.page.waitForTimeout(400);
    await foto(a.page, "tres-7-lembrete");
    console.log(`  ${marcos.join(" · ")}`);
    exigir(total <= 90, `a sequência inteira cabe em 90 s: ${total.toFixed(1)} s`);

    await tocar(opcao(a.page, "Cancelar"));
    const oferecer = b.page.getByRole("button", { name: "Oferecer a vaga" });
    await oferecer.waitFor();
    await b.page.waitForTimeout(700);
    await b.page.screenshot({ path: path.join(PASTA, "tres-8-vaga.png"), fullPage: true });
    await tocar(oferecer);
    await quando(b.page, () => document.body.innerText.includes("Paula aceitou"));
    exigir(true, "cancelar libera a vaga, e o painel a passa adiante");
    await Promise.all([a, b, c].map(({ ctx }) => ctx.close()));
  }

  /** O aparelho com MacroDroid, simulado por requisições reais à rota. */
  async function zap(browser) {
    console.log("\n── WhatsApp de verdade, com o aparelho simulado ──");
    const demoId = idCheio(ALVOS[0]);
    const urls = await abrirSessao(demoId);
    const doRadar = (rota, corpo) =>
      fetch(`${base()}/api/apresentacoes/${rota}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: `${cookie().name}=${cookie().value}` },
        body: JSON.stringify({ demoId, avulsa: false, ...corpo }),
      }).then((r) => r.json());
    const canal = await doRadar("canal", { canal: "zap" });
    exigir(canal.canal === "zap", `canal ligado ${JSON.stringify(canal).slice(0, 120)}`);
    const ensaio = await doRadar("testar", {});
    exigir(ensaio.codigo && ensaio.aparelho && !!ensaio.resposta, `ensaio: ${ensaio.ms} ms no servidor`);

    const a = await celular(browser, { deviceScaleFactor: 2 });
    const b = await celular(browser, { deviceScaleFactor: 2 });
    // O WhatsApp não existe aqui: a aba nova só interessa pelo endereço.
    await a.ctx.route(/wa\.me|whatsapp/, (r) => r.fulfill({ body: "ok" }));
    await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
    const aba = a.ctx.waitForEvent("page");
    await tocarNoSite(a.page, null);
    const link = new URL((await aba).url());
    exigir(link.href.startsWith("https://wa.me/5544999990000?"), `o botão abre o número da apresentação: ${link.pathname}`);
    const texto = link.searchParams.get("text");
    exigir(/\(cód\. [A-Z0-9]{4}\)$/.test(texto), `mensagem pronta: "${texto}"`);
    await quando(b.page, () => document.body.innerText.includes("O cliente abriu o WhatsApp"));

    const tempos = [];
    const chegar = async (mensagem) => {
      const t = performance.now();
      const res = await fetch(`${base()}/api/fila/mensagem-recebida`, {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: `Bearer ${CHAVE_APARELHO}` },
        body: JSON.stringify({
          remetente: "+55 44 98457-0105",
          texto: mensagem,
          canal: "individual_chat_defaults_1",
          recebidoEm: new Date().toISOString(),
          chave: novoId(),
        }),
      });
      const corpo = await res.json();
      tempos.push(Math.round(performance.now() - t));
      return corpo.responder;
    };
    const falas = [];
    for (const m of [texto, "quanto custa?", "tem horário amanhã?", "1", "1"]) falas.push([m, await chegar(m)]);
    exigir(falas.every(([, r]) => r), `toda mensagem teve resposta em ${tempos.join(", ")} ms`);
    exigir(Math.max(...tempos) <= 1_000, `da mensagem ao campo responder em até 1 s (pior: ${Math.max(...tempos)} ms)`);
    for (const [m, r] of falas) console.log(`    > ${m}\n${(r ?? "").replace(/^/gm, "    < ")}`);
    await b.page.waitForSelector(".apx-novo");
    await b.page.screenshot({ path: path.join(PASTA, "zap-painel.png"), fullPage: true });
    await b.page.locator(".apx-conversas .msg-contato").tap();
    await b.page.waitForTimeout(500);
    await foto(b.page, "zap-conversa");
    await b.page.locator(".msg-faixa .msg-chapa").tap();
    await b.page.waitForTimeout(600);
    exigir((await chegar("alguém aí?")) === undefined, "assumiu: o automático para");
    await quando(b.page, () => document.body.innerText.includes("alguém aí?"));
    await b.page.waitForTimeout(400);
    await foto(b.page, "zap-assumiu");
    await Promise.all([a.ctx.close(), b.ctx.close()]);
  }

  /** Onde se escolhe o canal, onde se grava o número e o plano B. Para OLHAR. */
  async function telas(browser) {
    console.log("\n── Apresentar, /config e plano B ──");
    const alvo = ALVOS[2] ?? ALVOS[0];
    const id = idCheio(alvo);
    const { ctx, page } = await celular(browser);
    await ctx.addCookies([{ ...cookie(), url: base() }]);
    const janela = page.locator("dialog[open]");
    const inteira = async (nome) => {
      await page.setViewportSize({ width: 390, height: 1700 });
      await page.waitForTimeout(500);
      await foto(page, nome);
      await page.setViewportSize({ width: 390, height: 844 });
    };
    await page.goto(`${base()}/leads/${id}`, { waitUntil: "load" });
    await page.getByRole("button", { name: "Apresentar", exact: true }).first().tap();
    await janela.locator("svg[role=img] path").first().waitFor({ state: "attached" });
    await inteira("tela-apresentar-site");
    await janela.getByText("WhatsApp de verdade").first().tap();
    await janela.getByRole("button", { name: "Testar agora" }).tap();
    await page.waitForTimeout(1_500);
    for (const d of await janela.locator("details:not([open]) summary").all()) await d.tap();
    await inteira("tela-apresentar-zap");
    const sobra = await janela.evaluate((el) => el.scrollWidth - el.clientWidth);
    exigir(sobra <= 0, `janela Apresentar: nada estoura (${sobra} px)`);

    // Tocou no botão do site e nada chegou: o painel avisa e abre as prontas.
    const urls = await abrirSessao(id, false);
    const b = await celular(browser);
    await b.page.goto(urls.painel, { waitUntil: "load" });
    await evento(segredoDe(urls.cliente), "conversa", "zapAberto");
    await b.page.locator(".msg-planob[data-alerta]").waitFor({ timeout: 25_000 });
    const copiar = await b.page.locator(".msg-planob button", { hasText: "Copiar" }).count();
    exigir(copiar >= 3, `plano B: ${copiar} respostas com botão de copiar`);
    await b.page.screenshot({ path: path.join(PASTA, "tela-plano-b.png"), fullPage: true });

    await page.goto(`${base()}/config`, { waitUntil: "load" });
    const painel = page.locator('[data-painel="numero-apresentacao"]');
    await painel.scrollIntoViewIfNeeded();
    await painel.locator("button, summary").first().tap();
    await page.waitForTimeout(1_200);
    await painel.screenshot({ path: path.join(PASTA, "tela-config.png") });
    await Promise.all([ctx.close(), b.ctx.close()]);
  }

  /** Pagamento e painel em toda skin, uma variante clara e uma escura. */
  async function pagamento(browser) {
    console.log("\n── Pagamento e painel em todas as skins ──");
    await emParalelo(ALVOS, async (alvo) => {
      const nome = `pag-${alvo.skin}-${alvo.variante}`;
      const { ctx, page } = await celular(browser);
      try {
        const urls = await abrirSessao(idCheio(alvo));
        const passo = async (qual, extra = {}) => {
          await page.waitForTimeout(500);
          const ruins = await page.evaluate(f.conferirLayout);
          exigir(ruins.length === 0, `${nome} ${qual} ${ruins.join(" | ")}`);
          await page.screenshot({ path: path.join(PASTA, `${nome}-${qual}.png`), ...extra });
        };
        const m = await marcarPelaApi(segredoDe(urls.cliente));
        if (ultimaDe(m).opcoes?.some((o) => o.acao.t === "pagar")) {
          await abrirSite(page, urls.cliente);
          await tocarNoSite(page, ".apx-folha, .msg-tela");
          if (!(await page.locator(".msg-tela").count())) {
            await page.getByRole("button", { name: "Prefiro conversar" }).tap();
            await page.waitForSelector(".msg-tela");
          }
          await page.locator(".msg-opcao[data-cheia]").last().tap();
          await page.waitForSelector(".apx-paga");
          await passo("1-escolha");
          await page.getByRole("button", { name: "Pix", exact: true }).tap();
          await page.waitForSelector(".apx-qr svg path");
          await passo("2-qr");
          await page.locator(".apx-pe .apx-botao").last().tap();
          await page.waitForSelector(".apx-certo");
          await passo("3-aprovado");
        } else {
          exigir(/imobiliaria|multimarcas|advocacia|lancheria/.test(alvo.skin), `${nome}: sem sinal na conversa`);
        }
        await page.goto(urls.painel, { waitUntil: "load" });
        // A cozinha não tem lembrete: ali o painel é o próprio pedido.
        if (!alvo.skin.startsWith("lancheria")) await page.locator(".apx-avanca").waitFor();
        await passo("4-painel", { fullPage: true });
      } catch (e) {
        exigir(false, `${nome}: ${e.message.split("\n")[0]}`);
      }
      await ctx.close();
    });
  }

  /** Cem mensagens, CPU 4×: a rolagem e o deslocamento de layout. */
  async function pesada(browser) {
    console.log("\n── Conversa de 100 mensagens, CPU 4× ──");
    const urls = await abrirSessao(idCheio(ALVOS[1]));
    const segredo = segredoDe(urls.cliente);
    for (let i = 0; i < 50; i += 1) await evento(segredo, "conversa", "texto", { texto: i % 2 ? "onde fica?" : "vcs abrem sábado?" });
    const { ctx, page } = await celular(browser, { deviceScaleFactor: 2 });
    await page.addInitScript(() => {
      window.__cls = [];
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__cls.push(e.value))).observe({ type: "layout-shift", buffered: true });
    });
    await abrirSite(page, urls.cliente);
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__cls.splice(0));
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const t = Date.now();
    await tocarNoSite(page, ".msg-linha");
    console.log(`  abre em ${Date.now() - t} ms, com ${await page.locator(".msg-linha").count()} linhas`);
    await page.waitForTimeout(800);
    const noFim = await page.evaluate(() => {
      const r = document.querySelector(".msg-rolo");
      return r.scrollHeight - r.clientHeight - r.scrollTop;
    });
    exigir(noFim < 4, `abre na última mensagem (${Math.round(noFim)} px do fim)`);
    const abrir = await page.evaluate(() => window.__cls.splice(0).reduce((s, v) => s + v, 0));
    const quadros = () =>
      page.evaluate(
        () =>
          new Promise((resolve) => {
            const el = document.querySelector(".msg-rolo");
            const max = el.scrollHeight - el.clientHeight;
            let n = 0;
            let ini = 0;
            const passo = (agora) => {
              if (!ini) ini = agora;
              else n += 1;
              const y = ((agora - ini) * 1.8) % (2 * max);
              el.scrollTop = y < max ? max - y : y - max;
              if (agora - ini < 1000) requestAnimationFrame(passo);
              else resolve((n * 1000) / (agora - ini));
            };
            requestAnimationFrame(passo);
          }),
      );
    const r = [];
    for (let i = 0; i < 3; i += 1) r.push(await quadros());
    const fps = r.sort((x, y) => x - y)[1];
    exigir(fps >= 45, `rolagem a ${fps.toFixed(1)} quadros por segundo`);
    await page.evaluate(() => {
      const el = document.querySelector(".msg-rolo");
      el.scrollTop = el.scrollHeight;
      window.__cls.splice(0);
    });
    // Responder à tecla: o tempo de cada letra até a tela.
    const tecla = await page.evaluate(async () => {
      const campo = document.querySelector(".msg-barra textarea");
      campo.focus();
      const tempos = [];
      for (let i = 1; i <= 8; i += 1) {
        const ini = performance.now();
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(campo, "oi tudo bem".slice(0, i));
        campo.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok)));
        tempos.push(performance.now() - ini);
      }
      return tempos.sort((x, y) => x - y)[4];
    });
    exigir(tecla <= 100, `cada letra aparece em ${Math.round(tecla)} ms`);
    await escrever(page, "onde fica?");
    await quando(page, () => !document.querySelector(".msg-digita") && document.querySelectorAll(".msg-linha").length >= 102);
    const mandar = await page.evaluate(() => window.__cls.splice(0).reduce((s, v) => s + v, 0));
    exigir(abrir + mandar <= 0.1, `deslocamento: abrir ${abrir.toFixed(4)}, mandar e receber ${mandar.toFixed(4)}`);
    await ctx.close();
  }

  return { mensagens, tres, zap, telas, pagamento, pesada };
}
