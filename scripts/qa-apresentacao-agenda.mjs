/**
 * COMO O CLIENTE AGENDA, no modo Apresentação. Roda por qa-apresentacao.mjs
 * (ver o cabeçalho de lá); na página pública, quem confere é qa-agenda.mjs.
 *
 *   botoes  as 13 skins × 3 modos: toca em CADA botão e confere o que abriu.
 *   modos   dois celulares: marcar pelo site e pela conversa, o painel dizendo
 *           de onde veio, a disputa entre os dois, a troca ao vivo sem
 *           recarregar, e o "WhatsApp de verdade" em cada modo.
 *   canais  site e conversa pedindo o mesmo horário no mesmo instante.
 */
import crypto from "node:crypto";
import path from "node:path";

const SELETOR_ZAP = '[data-ag="zap"],[data-lancheria-app] #rodape a[href^="https://wa.me/"]';
const CONVERSA = ".apx-dialogo .msg";

export function criarPassosDaAgenda(f) {
  const { celular, abrirSite, abrirSessao, exigir, emParalelo, conferirLayout, escolherServico, PASTA, ALVOS, idCheio, base, cookie } = f;

  const doRadar = async (alvo, rota, corpo) => {
    const r = await fetch(`${base()}/api/apresentacoes/${rota}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie: `${cookie().name}=${cookie().value}` },
      body: JSON.stringify({ demoId: idCheio(alvo), avulsa: false, ...corpo }),
    });
    if (!r.ok) throw new Error(`${rota}: HTTP ${r.status} ${await r.text()}`);
    return r.json();
  };
  const fechar = async (page) => {
    while (await page.locator(".apx-dialogo").count()) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(190);
    }
  };
  /** O que o toque abriu: a conversa, uma ferramenta do site, o aplicativo ou nada. */
  async function oQueAbriu(page) {
    await page.waitForFunction((c) => document.querySelector(c) || document.querySelector(".apx-dialogo .apx-folha") || window.__saiu.length, CONVERSA, { timeout: 5000 }).catch(() => {});
    return page.evaluate((c) => (window.__saiu.length ? "aplicativo" : document.querySelector(c) ? "conversa" : document.querySelector(".apx-dialogo .apx-folha") ? "site" : "nada"), CONVERSA);
  }
  const anotarSaidas = (page) =>
    page.addInitScript(() => {
      window.__saiu = [];
      window.open = (u) => (window.__saiu.push(String(u)), {});
    });
  const botoesDe = (page) =>
    page.evaluate((zap) =>
      [...document.querySelectorAll('a[href*="wa.me"],a[data-ag]')].map((a, i) => {
        a.dataset.qa = String(i);
        const r = a.getBoundingClientRect();
        return {
          i,
          texto: (a.textContent || a.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40),
          zap: !!a.closest(zap),
          aparece: r.width > 0 && r.height > 0 && getComputedStyle(a).visibility !== "hidden",
        };
      }), SELETOR_ZAP);
  const tocar = (page, i) =>
    page.evaluate((n) => {
      window.__saiu = [];
      document.querySelector(`[data-qa="${n}"]`).click();
    }, i);

  /** Toca em cada botão à vista e confere. Devolve quantos de cada. */
  async function conferirBotoes(page, nome, modo, { zapReal = false } = {}) {
    const soma = { site: 0, conversa: 0 };
    for (const b of await botoesDe(page)) {
      if (!b.aparece) continue;
      if (modo === "site") exigirCalado(!b.zap, `${nome}: "${b.texto}" é do WhatsApp e continua à vista`);
      const esperado = b.zap || modo === "whatsapp" ? (zapReal ? "aplicativo" : "conversa") : "site";
      await tocar(page, b.i);
      const abriu = await oQueAbriu(page);
      exigirCalado(abriu === esperado, `${nome}: "${b.texto}" abriu ${abriu}, e devia abrir ${esperado}`);
      soma[esperado === "site" ? "site" : "conversa"] += 1;
      await fechar(page);
    }
    return soma;
  }
  // São centenas de toques: só o que falha vai para a tela.
  const exigirCalado = (certo, texto) => certo || exigir(false, texto);

  async function botoes(browser) {
    console.log("\n── Cada botão abre o que diz: skins × modos ──");
    // Uma personalidade por skin: as 52 já passam uma a uma em qa-agenda.mjs.
    await emParalelo(ALVOS.filter((_, i) => i % 2 === 0), async (alvo) => {
      const urls = await abrirSessao(idCheio(alvo));
      const partes = [];
      for (const modo of ["site", "whatsapp", "ambos"]) {
        const nome = `${alvo.skin} ${modo}`;
        await doRadar(alvo, "agenda", { agendaPor: modo });
        const { ctx, page } = await celular(browser, { reducedMotion: "reduce" });
        try {
          await anotarSaidas(page);
          await abrirSite(page, urls.cliente);
          const soma = await conferirBotoes(page, nome, modo);
          partes.push(`${modo} ${soma.site}+${soma.conversa}`);
          // Na lancheria-2 quem pede é o carrinho dela (ver --so=pedido).
          if (alvo.skin !== "lancheria-2") exigirCalado(modo === "whatsapp" ? soma.conversa > 0 : soma.site > 0, `${nome}: nenhum botão tocado`);
        } catch (e) {
          exigir(false, `${nome}: ${e.message.split("\n")[0]}`);
        } finally {
          await ctx.close();
        }
      }
      exigir(true, `${alvo.skin} (site+conversa): ${partes.join(" · ")}`);
    });
  }

  const RAMOS = ["barbearia-editorial", "petshop", "estetica", "automotiva", "lancheria-2", "advocacia"];

  async function modos(browser) {
    console.log("\n── Dois celulares: site, conversa e a troca ao vivo ──");
    await emParalelo(ALVOS.filter((x, i) => i % 2 === 0 && RAMOS.some((r) => x.skin.startsWith(r))), async (alvo) => {
      const nome = alvo.skin;
      await doRadarSeAberta(alvo);
      const urls = await abrirSessao(idCheio(alvo));
      const a = await celular(browser);
      const b = await celular(browser);
      try {
        await anotarSaidas(a.page);
        await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
        await a.page.evaluate(() => (window.__semRecarregar = true));
        if (["barbearia", "petshop", "estetica"].some((r) => nome.startsWith(r))) await marcarDosDoisJeitos(a.page, b.page, nome);

        // O dono troca em Ajustes; o site do outro celular muda sozinho.
        await b.page.locator(".apx-abas button", { hasText: "Ajustes" }).tap();
        const grupo = b.page.locator('[role=radiogroup][aria-label^="Como o cliente"]');
        await grupo.waitFor();
        const ruins = await b.page.evaluate(conferirLayout);
        exigir(ruins.length === 0, `${nome}: Ajustes sem sobra ${ruins.join(" | ")}`);
        await b.page.screenshot({ path: path.join(PASTA, `agenda-${nome}-ajustes.png`) });
        for (const [modo, rotulo] of [["site", "Pelo site"], ["whatsapp", "Pelo WhatsApp"], ["ambos", "Os dois"]]) {
          const t = Date.now();
          await grupo.getByText(rotulo, { exact: true }).tap();
          const mudou = await esperarTroca(a.page, modo);
          const ms = Date.now() - t;
          exigir(mudou, `${nome}: a página não mudou para ${modo}`);
          // Na lancheria-2 o pedido sai do carrinho dela; sobra o que é do WhatsApp.
          await a.page.waitForTimeout(400);
          const soma = await conferirBotoes(a.page, `${nome} ao vivo ${modo}`, modo);
          exigir(await a.page.evaluate(() => window.__semRecarregar === true), `${nome}: "${rotulo}" valeu em ${ms} ms sem recarregar (${soma.site} site, ${soma.conversa} conversa)`);
        }

        // Com o WhatsApp de verdade, só o botão dele sai da página.
        const { canal } = await doRadar(alvo, "canal", { canal: "zap" });
        exigir(canal === "zap", `${nome}: WhatsApp de verdade ligado`);
        await a.page.reload({ waitUntil: "load" });
        await a.page.waitForSelector(".apx-aquece", { state: "attached" });
        await conferirBotoes(a.page, `${nome} de verdade, ambos`, "ambos", { zapReal: true });
        await doRadar(alvo, "agenda", { agendaPor: "site" });
        await a.page.reload({ waitUntil: "load" });
        await a.page.waitForSelector(".apx-aquece", { state: "attached" });
        await conferirBotoes(a.page, `${nome} de verdade, site`, "site", { zapReal: true });
        exigir(true, `${nome}: com o WhatsApp de verdade, cada botão segue a escolha`);
      } catch (e) {
        await a.page.screenshot({ path: path.join(PASTA, `agenda-${nome}-ERRO-a.png`) }).catch(() => {});
        await b.page.screenshot({ path: path.join(PASTA, `agenda-${nome}-ERRO-b.png`) }).catch(() => {});
        exigir(false, `${nome}: ${e.message.split("\n").slice(0, 2).join(" ")}`);
      } finally {
        await Promise.all([a.ctx.close(), b.ctx.close()]);
      }
    });
  }
  const doRadarSeAberta = async (alvo) => {
    await abrirSessao(idCheio(alvo));
    await doRadar(alvo, "agenda", { agendaPor: "ambos" });
  };

  /** Até o site do cliente obedecer: sem botão de WhatsApp, ou o de agendar abrindo o que deve. */
  async function esperarTroca(page, modo) {
    for (const fim = Date.now() + 8000; Date.now() < fim; await page.waitForTimeout(120)) {
      const vistos = (await botoesDe(page)).filter((b) => b.aparece);
      if (modo === "site") {
        if (!vistos.some((b) => b.zap)) return true;
        continue;
      }
      if (!vistos.some((b) => b.zap)) continue;
      const agendar = vistos.find((b) => !b.zap);
      if (!agendar) return true;
      await tocar(page, agendar.i);
      const abriu = await oQueAbriu(page);
      await fechar(page);
      if (abriu === (modo === "whatsapp" ? "conversa" : "site")) return true;
    }
    return false;
  }

  const abrirPor = async (page, classe) => {
    const alvo = (await botoesDe(page)).find((b) => b.aparece && b.zap === (classe === "zap"));
    await tocar(page, alvo.i);
    await oQueAbriu(page);
  };
  /** Um pelo site, um pela conversa: a mesma agenda, e o painel sabe de onde. */
  async function marcarDosDoisJeitos(site, painel, nome) {
    await abrirPor(site, "agendar");
    await escolherServico(site);
    const hora = await site.locator(".apx-hora").first().innerText();
    await site.locator(".apx-hora").first().tap();
    await site.locator(".apx-pe .apx-botao").tap();
    await site.waitForSelector(".apx-bilhete");
    await painel.locator(".apx-novo .apx-selo", { hasText: "pelo site" }).waitFor();
    exigir(true, `${nome}: marcado pelo site às ${hora}, e o painel diz de onde`);
    await fechar(site);

    await abrirPor(site, "zap");
    // As opções do automático levam até um horário marcado.
    await site.locator(".msg-barra textarea").fill("tem horário hoje?");
    await site.locator(".msg-manda").tap();
    const deLa = painel.locator(".apx-novo .apx-selo", { hasText: "pela conversa" });
    const oferecidos = [];
    for (let i = 0; i < 6 && !(await deLa.count()); i += 1) {
      await site.waitForTimeout(2600);
      const lista = site.locator(".msg-escolha");
      const opcoes = site.locator(".msg-opcoes").last().locator(".msg-opcao:enabled");
      if (!(await opcoes.count())) continue;
      oferecidos.push(...(await opcoes.allInnerTexts()));
      await opcoes.first().tap();
      // Muitos serviços: as opções vêm numa lista por cima.
      if (await lista.first().waitFor({ timeout: 700 }).then(() => true, () => false)) await lista.first().tap();
    }
    await deLa.waitFor({ timeout: 6000 });
    exigir(true, `${nome}: marcado pela conversa, na mesma agenda`);
    exigir(!oferecidos.includes(hora), `${nome}: a conversa não oferece ${hora}, já tomado pelo site`);
    await painel.waitForTimeout(500);
    await painel.screenshot({ path: path.join(PASTA, `agenda-${nome}-painel.png`), fullPage: true });
    await fechar(site);
  }

  /** Site e conversa no mesmo horário, no mesmo instante: um só leva. */
  async function canais() {
    console.log("\n── Site e conversa disputando o mesmo horário ──");
    const evento = async (segredo, modulo, tipo, dados) => {
      const id = crypto.randomBytes(10).toString("hex");
      const r = await fetch(`${base()}/api/demo-apresentacao`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ segredo, evento: { id, modulo, tipo, dados } }),
      });
      const corpo = await r.json();
      if (!corpo.visao && corpo.ok !== false) throw new Error(`${modulo}.${tipo}: ${r.status} ${JSON.stringify(corpo).slice(0, 200)}`);
      return { id, ...corpo };
    };
    const alvo = ALVOS.find((x) => x.skin.startsWith("barbearia"));
    const venceu = { site: 0, conversa: 0 };
    for (let i = 0; i < 6; i += 1) {
      const { cliente } = await abrirSessao(idCheio(alvo));
      const segredo = new URL(cliente).searchParams.get("ap");
      const ultima = (r) => r.visao.modulos.conversa.mensagens.at(-1);
      let m = ultima(await evento(segredo, "conversa", "texto", { texto: "tem horário amanhã?" }));
      for (let n = 0; n < 3 && m.opcoes?.[0]?.acao.t !== "horario"; n += 1) {
        m = ultima(await evento(segredo, "conversa", "toque", { mensagem: m.id, opcao: 0 }));
      }
      const { inicio } = m.opcoes[0].acao;
      // Sem serviço escolhido, o toque na hora ainda pergunta qual: a disputa é no toque que marca.
      m = ultima(await evento(segredo, "conversa", "toque", { mensagem: m.id, opcao: 0 }));
      if (m.opcoes?.[0]?.acao.t !== "item") throw new Error(`esperava a pergunta do serviço, veio "${m.texto}"`);
      const pedidos = [
        () => evento(segredo, "conversa", "toque", { mensagem: m.id, opcao: 0 }),
        () => evento(segredo, "agendamento", "agendar", { item: 0, inicio }),
      ];
      if (i % 2) pedidos.reverse();
      const [x, y] = await Promise.all(pedidos.map((p) => p()));
      const doSite = i % 2 ? x : y;
      const fim = await evento(segredo, "conversa", "texto", { texto: "oi" });
      const { agendamento, conversa } = fim.visao.modulos;
      const nele = agendamento.lista.filter((a) => a.inicio === inicio && a.status !== "recusado");
      const dela = nele.filter((a) => conversa.agendamentos.includes(a.id)).length;
      exigir(nele.length === 1 && doSite.ok === (dela === 0), `rodada ${i + 1}: um só marcado, ${dela ? "pela conversa" : "pelo site"}`);
      venceu[dela ? "conversa" : "site"] += 1;
    }
    exigir(venceu.site > 0 && venceu.conversa > 0, "os dois lados disputam de verdade: cada um vence quando chega antes");
    console.log(`  venceram: site ${venceu.site}, conversa ${venceu.conversa}`);
  }

  return { botoes, modos, canais };
}
