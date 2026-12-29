/** Os casos difíceis e o peso da agenda na página pública. Roda por qa-agenda.mjs. */
import path from "node:path";

import { subirServidor } from "./qa-servidor.mjs";

const HOJE = new Date(Date.now() - 3 * 3_600_000).getUTCDay();
const TODOS = "0123456";
const A_VISTA = [
  "barbearia-editorial",
  "barbearia2-sul",
  "barbearia-brasileira",
  "petshop-focinho-feliz",
  "estetica-estudio-nove",
  "tatuagem-editorial",
  "tatuagem-pigmento-vivo",
  "automotiva-reflexo",
];
const BARBEARIA = { skin: "barbearia-editorial", agenda: "site" };

export async function casos({ celular, endereco, exigir, fechar, emParalelo, PASTA }) {
  /** Abre a página e toca num botão de agendar. `qual` acha o botão. */
  async function abrir(page, query, qual = 'a[data-ag="agendar"]') {
    await page.goto(endereco(query), { waitUntil: "load" });
    await page.waitForFunction(() => !!window.__radarAg);
    await page.locator(qual).locator("visible=true").first().evaluate((a) => a.click());
    await page.locator(".apx-folha").waitFor();
    await page.waitForTimeout(350);
  }
  const foto = (page, nome) => page.screenshot({ path: path.join(PASTA, `folha-${nome}.png`) });
  const final = (page) => page.locator(".apx-pe a.apx-botao").last();
  const mensagem = async (page) => new URL((await final(page).getAttribute("href")) ?? "https://x").searchParams.get("text") ?? "";
  const escreverNome = (page, nome = "Ana Souza") => page.locator(".apx-campo").fill(nome);
  const opcao = (page, texto) => page.locator(".apx-folha button", { hasText: texto }).first();
  /** Nada do que se digita fica no aparelho nem vai para a rede. */
  const guardado = (page) => page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));

  const roteiros = {
    async horario(page) {
      const idas = [];
      page.on("request", (r) => r.method() !== "GET" && idas.push(r.url()));
      await abrir(page, { skin: "barbearia2-sul", agenda: "site", horas: "09:00-19:00", dias: TODOS }, "[id=servicos] a.bs-toque");
      exigir((await page.locator(".apx-item[data-escolhido]").count()) === 1, "botão ao lado do serviço: a folha abre com ele escolhido");
      const servico = (await page.locator(".apx-item[data-escolhido] b").innerText()).trim();
      await page.locator(".apx-dia").nth(1).tap();
      await page.locator(".apx-hora").nth(2).tap();
      await foto(page, "horario");
      await page.evaluate(() => (window.__toques = []));
      await final(page).tap();
      exigir((await page.locator(".apx-erro").count()) === 1, "sem o nome, a folha pede o nome");
      exigir((await page.evaluate(() => window.__toques[0]?.seguro)) === true, "sem o nome, o WhatsApp não abre");
      await escreverNome(page);
      const texto = await mensagem(page);
      exigir(texto.includes(servico) && /^Olá! Quero marcar .+ n[ao] [\p{L}]+, \d+ de \p{L}+, \d+h(\d\d)?\. Meu nome é Ana Souza\.$/u.test(texto), `mensagem do horário: ${texto}`);
      console.log(`  ${texto}`);
      await foto(page, "horario-nome");
      const tela = await page.locator(".apx-folha").innerText();
      exigir(/Confirmar pelo WhatsApp/.test(tela) && !/Agendado|Demonstração/.test(tela), "o último botão é Confirmar pelo WhatsApp, e nada diz Agendado");
      exigir(!(await guardado(page)).includes("Ana"), "o nome não fica guardado no aparelho");
      exigir(idas.length === 0, `nada sai do aparelho: ${idas.join(" ")}`);
    },
    async semHorario(page) {
      await abrir(page, { ...BARBEARIA, horas: "0" });
      exigir((await page.locator(".apx-hora").count()) === 0, "sem horário conhecido, nenhuma hora é oferecida");
      await page.locator(".apx-item").first().tap();
      await page.locator(".apx-dia").nth(1).tap();
      await page.locator(".apx-tres .apx-opcao").first().tap();
      await escreverNome(page);
      exigir(/de manhã\. Meu nome/.test(await mensagem(page)), `período na mensagem: ${await mensagem(page)}`);
      await foto(page, "sem-horario");
    },
    /** Um horário à vista na página: a folha abre com o dia e a hora marcados. */
    async aVista(page) {
      for (const skin of A_VISTA) {
        const query = { skin, agenda: "ambos", horas: "09:00-19:00", dias: TODOS };
        await page.goto(endereco(query), { waitUntil: "load" });
        const oferta = await page.locator(".agv-hora[data-ag-min]").evaluateAll((l) => l.map((a) => [a.textContent, a.getAttribute("aria-label")]));
        exigir(oferta.length === 6, `${skin}: seis horários à vista (${oferta.length})`);
        const [hora] = oferta[3] ?? [];
        await abrir(page, query, `.agv-dia:nth-child(2) .agv-hora >> nth=1`);
        exigir((await page.locator(".apx-dia[aria-pressed=true],.apx-dia[data-escolhido]").count()) === 1, `${skin}: o dia tocado já vem escolhido`);
        const marcada = await page.locator(".apx-hora[aria-pressed=true],.apx-hora[data-escolhido]").allInnerTexts();
        exigir(marcada.length === 1 && marcada[0].trim() === hora, `${skin}: a hora tocada já vem escolhida (${hora} × ${marcada})`);
        await fechar(page);
      }
    },
    /** O que se marca na página vai junto com o horário tocado. */
    async aVistaComPedido(page) {
      for (const [skin, preset, caixa] of [["petshop-focinho-feliz", "escolha", "#pf-pedido-servico-0"], ["barbearia2-sul", "pedido", "#servicos input[type=checkbox]"]]) {
        await page.goto(endereco({ skin, preset, agenda: "ambos", dias: TODOS }), { waitUntil: "load" });
        await page.waitForFunction(() => !!window.__radarAg);
        const hora = page.locator(".agv-hora").first();
        const antes = await hora.getAttribute("href");
        await page.locator(caixa).first().evaluate((el) => el.click());
        await page.waitForTimeout(150);
        const texto = (h) => new URL(h).searchParams.get("text");
        const [a, b] = [texto(antes), texto(await hora.getAttribute("href"))];
        exigir(a !== b && b.endsWith(a.slice(-20)), `${skin}: o link do horário leva o que foi marcado: ${b}`);
        await hora.evaluate((el) => el.click());
        await page.locator(".apx-folha").waitFor();
        exigir((await page.locator(".apx-item[data-escolhido]").count()) === 1, `${skin}: a folha abre com o serviço marcado`);
        await fechar(page);
      }
    },
    /** Passou da hora com a página aberta: some sem mexer no resto. */
    async aVistaPassou(page) {
      const manha = new Date(Date.UTC(2026, 0, 8, 12, 0));
      await page.clock.install({ time: manha });
      await page.goto(endereco({ ...BARBEARIA, horas: "09:00-19:00", dias: TODOS, agora: manha.toISOString() }), { waitUntil: "load" });
      const ler = () =>
        page.evaluate(() => ({
          visiveis: [...document.querySelectorAll(".agv-hora")].filter((a) => getComputedStyle(a).visibility === "visible").length,
          altura: document.querySelector(".agv").offsetHeight,
          pagina: document.documentElement.scrollHeight,
        }));
      const antes = await ler();
      await page.waitForFunction(() => !!window.__radarAg);
      await page.clock.runFor(3 * 3_600_000);
      const depois = await ler();
      exigir(antes.visiveis === 6 && depois.visiveis < 6, `horário que passou some: ${antes.visiveis} → ${depois.visiveis}`);
      exigir(antes.altura === depois.altura && antes.pagina === depois.pagina, "e nada muda de lugar");
    },
    async fechadoHoje(page) {
      await abrir(page, { ...BARBEARIA, horas: "09:00-19:00", dias: TODOS.replace(String(HOJE), "") });
      exigir(!/^Hoje/.test(await page.locator(".apx-dia").first().innerText()), "fechado hoje: começa no próximo dia aberto");
    },
    async viraMeiaNoite(page) {
      await abrir(page, { ...BARBEARIA, horas: "18:00-02:00", dias: TODOS });
      await page.locator(".apx-dia").nth(1).tap();
      const horas = await page.locator(".apx-hora").allInnerTexts();
      exigir(horas.some((h) => /^0?0:/.test(h)) && horas.some((h) => h.startsWith("18:")), `vira a meia-noite: ${horas.join(" ")}`);
    },
    async umServico(page) {
      await abrir(page, { ...BARBEARIA, servicos: "1", dias: TODOS });
      exigir((await page.locator(".apx-item[data-escolhido]").count()) === 1, "um serviço só já vem escolhido");
    },
    async quatorzeServicos(page) {
      await abrir(page, { ...BARBEARIA, servicos: "14", dias: TODOS, nome: "Barbearia do Seu Anselmo Antônio de Albuquerque e Filhos" });
      const n = await page.locator(".apx-item").count();
      exigir(n >= 12, `14 serviços na folha: ${n}`);
      const largo = await page.evaluate(() => document.querySelector(".apx-folha").scrollWidth <= innerWidth);
      exigir(largo, "nome comprido não estoura a folha");
      await foto(page, "quatorze-nome-comprido");
    },
    async semWhatsapp(page) {
      await abrir(page, { ...BARBEARIA, contato: "telefone", dias: TODOS });
      await page.locator(".apx-item").first().tap();
      await page.locator(".apx-dia").nth(1).tap();
      await page.locator(".apx-hora").first().tap();
      await escreverNome(page);
      exigir(/^tel:/.test(await final(page).getAttribute("href")), "sem WhatsApp: o botão liga");
      const tela = await page.locator(".apx-folha").innerText();
      exigir(/Ligar para confirmar/.test(tela) && /Quero marcar/.test(tela), "sem WhatsApp: resumo na tela");
      await foto(page, "telefone");
    },
    async semContato(page) {
      await page.goto(endereco({ ...BARBEARIA, identidade: "" }), { waitUntil: "load" });
      exigir((await page.locator("[data-ag]").count()) === 0 && !(await page.evaluate(() => !!window.__radarAg)), "sem contato: os botões ficam como são hoje");
    },
    async outroIdioma(page) {
      await abrir(page, { ...BARBEARIA, idioma: "en-US", moeda: "USD", dias: TODOS });
      await page.locator(".apx-item").first().tap();
      await page.locator(".apx-dia").nth(1).tap();
      await page.locator(".apx-hora").first().tap();
      await escreverNome(page, "Ann");
      exigir(/^Hi! I'd like to book .+ on \w+, \w+ \d+, \d+:\d\d.[AP]M\. My name is Ann\.$/.test(await mensagem(page)), `em inglês: ${await mensagem(page)}`);
      await foto(page, "ingles");
    },
    async pedido(page) {
      await abrir(page, { skin: "lancheria-chapa-burger", agenda: "site" }, 'a[aria-label^="Escolher "][data-ag="agendar"]');
      await foto(page, "pedido");
      await opcao(page, "Continuar").tap();
      await escreverNome(page);
      const texto = await mensagem(page);
      exigir(/^Olá!\nQuero fazer este pedido:\n1× .+\nTotal: R\$/.test(texto), `pedido: ${texto}`);
      exigir(!/Palmeiras/.test(await page.locator(".apx-folha").innerText()), "pedido: nenhum endereço inventado");
      await foto(page, "pedido-fim");
    },
    async triagem(page) {
      await abrir(page, { skin: "advocacia-acervo", preset: "beca", agenda: "site" });
      for (let i = 0; i < 2; i++) await page.locator(".apx-item").first().tap();
      await page.locator(".apx-item").nth(1).tap();
      await escreverNome(page);
      exigir(/^Olá! Preciso falar sobre: .+ Para quando: Nesta semana\. Meu nome é/.test(await mensagem(page)), `triagem: ${await mensagem(page)}`);
      await foto(page, "triagem");
    },
    async orcamento(page) {
      await abrir(page, { skin: "automotiva-reflexo", preset: "prancha", agenda: "site" });
      exigir((await page.locator('input[type="file"]').count()) === 0, "orçamento público não sobe foto");
      await page.locator(".apx-opcao").first().tap();
      await page.locator(".apx-item").first().tap();
      await escreverNome(page);
      exigir(/^Olá! Quero um orçamento: .+Porte do carro: Compacto\./.test(await mensagem(page)), `orçamento: ${await mensagem(page)}`);
      await foto(page, "orcamento");
    },
    async proposta(page) {
      await abrir(page, { skin: "multimarcas-vortice", preset: "campo", agenda: "site" }, '[data-ag-abre="proposta"]');
      if ((await page.locator(".apx-item[data-escolhido]").count()) === 0) await page.locator(".apx-item:enabled").first().tap();
      await escreverNome(page);
      exigir(/^Olá! Tenho interesse em .+ Minha proposta: R\$/.test(await mensagem(page)), `proposta: ${await mensagem(page)}`);
      await foto(page, "proposta");
    },
  };
  await emParalelo(Object.entries(roteiros), async ([nome, roteiro]) => {
    const { ctx, page } = await celular(nome === "outroIdioma" ? { timezoneId: "America/New_York", locale: "en-US" } : {});
    try {
      await roteiro(page);
      await fechar(page);
      exigir(page.erros.length === 0, `${nome}: erro na página: ${page.erros[0]}`);
    } catch (e) {
      await foto(page, `ERRO-${nome}`).catch(() => {});
      exigir(false, `${nome}: ${e.message.split("\n").slice(0, 2).join(" ")}`);
    } finally {
      await ctx.close();
    }
  });
  // Sem JavaScript, o link é o de sempre.
  const { ctx, page } = await celular({ javaScriptEnabled: false });
  await page.goto(endereco(BARBEARIA));
  const href = await page.locator('a[data-ag="agendar"]').first().getAttribute("href");
  exigir(/^https:\/\/wa\.me\/\d+/.test(href ?? ""), `sem JavaScript o link abre o WhatsApp: ${href}`);
  await ctx.close();
  console.log(`${Object.keys(roteiros).length + 1} casos`);
}

/**
 * Quanto a página baixa até carregar, e quanto a folha custa depois. Com
 * `--base=<cópia do repo com build>`, compara com a página de antes.
 */
export async function peso({ celular, endereco, exigir }) {
  const raiz = process.argv.find((a) => a.startsWith("--base="))?.slice(7);
  const medir = async (url, cookie) => {
    const { ctx, page } = await celular();
    if (cookie) await ctx.addCookies([cookie]);
    // O ocioso não chega enquanto se mede: o que vier antes é da página.
    await page.addInitScript(() => (window.requestIdleCallback = (f) => ((window.__ocioso ??= []).push(f), 1)));
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    const tipos = new Map();
    const soma = { js: 0, total: 0, html: 0 };
    cdp.on("Network.responseReceived", (e) => tipos.set(e.requestId, e.type));
    cdp.on("Network.loadingFinished", (e) => {
      const tipo = tipos.get(e.requestId);
      soma.total += e.encodedDataLength;
      if (tipo === "Script") soma.js += e.encodedDataLength;
      if (tipo === "Document") soma.html += e.encodedDataLength;
    });
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(600);
    const antes = { ...soma };
    await page.evaluate(() => window.__ocioso?.forEach((f) => f({ didTimeout: false, timeRemaining: () => 50 })));
    await page.waitForTimeout(900);
    await ctx.close();
    return { ...antes, folha: soma.js - antes.js };
  };
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const antiga = raiz && (await subirServidor({ porta: 3162, build: false, raiz }));
  for (const skin of ["barbearia-editorial", "petshop-focinho-feliz", "tatuagem-editorial"]) {
    const alvo = { skin };
    const linhas = [["sem escolha", endereco(alvo)], ["pelo site", endereco({ ...alvo, agenda: "site" })]];
    const antes = antiga && (await medir(endereco(alvo).replace(/^http:\/\/[^/]+/, antiga.base), antiga.cookie));
    if (antes) console.log(`${skin} antes: JS ${kb(antes.js)}, HTML ${kb(antes.html)}, total ${kb(antes.total)}`);
    for (const [nome, url] of linhas) {
      const m = await medir(url);
      console.log(`${skin} ${nome}: JS ${kb(m.js)}, HTML ${kb(m.html)}, total ${kb(m.total)}; folha, com a página ociosa: ${kb(m.folha)}`);
      const limite = nome === "sem escolha" ? 1.5 : 3;
      if (antes) exigir(m.js - antes.js < limite * 1024, `${skin} ${nome}: o primeiro carregamento cresceu ${kb(m.js - antes.js)} de JS`);
    }
  }
  antiga?.encerrar();
}
