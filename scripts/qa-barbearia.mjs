/**
 * Contrato das barbearias, do pet shop e da imobiliária no navegador
 * (`barbearia-editorial` por padrão, as outras com `--skin=`): as quatro identidades, com
 * e sem JavaScript, em 360/390/540/1440, com nome curto e nome longo. Reprova
 * se o nome não estiver inteiro no primeiro quadro, se algo passar da borda,
 * se um texto ficar escondido sem JS, se a página passar da altura-alvo no
 * celular ou se houver `filter` animado / `mix-blend-mode`.
 *
 *   node scripts/qa-barbearia.mjs [--sem-build]
 *   node scripts/qa-barbearia.mjs --skin=barbearia-brasileira [--sem-build]
 *   node scripts/qa-barbearia.mjs --skin=barbearia2-sul [--sem-build]
 *   node scripts/qa-barbearia.mjs --skin=petshop-focinho-feliz [--sem-build]
 *   node scripts/qa-barbearia.mjs --skin=imobiliaria-curada [--sem-build]
 *   QA_BARBEARIA_TEMAS=cadeira,rolo node scripts/qa-barbearia.mjs --sem-build
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { subirServidor, CHROMIUM, SAIDA } from './qa-servidor.mjs';

const SECOES = ['hero', 'agendamentoRapido', 'filosofia', 'servicos', 'equipe', 'ritual', 'depoimentos', 'agendamento', 'contato'];
const SKINS = {
  'barbearia-editorial': { classe: 'be', pasta: 'barbearia', temas: 'cadeira,fachada,tabela,rolo' },
  'barbearia-brasileira': { classe: 'bb', pasta: 'barbearia-brasileira', temas: 'couro,folhinha,pente,degrade' },
  'barbearia2-sul': {
    classe: 'bs', pasta: 'barbearia-sul', temas: 'parede,risca,lateral,pedido',
    secoes: ['hero', 'manifesto', 'servicos', 'ritual', 'galeria', 'barbeiros', 'agendamento', 'contato'],
  },
  'petshop-focinho-feliz': {
    classe: 'pf', pasta: 'petshop', temas: 'escolha,olhar,visita,tabela', alturaAlvo: 7500,
    nomes: { curto: 'Tob', longo: 'Pet Shop e Banho e Tosa Amigo Fiel' },
    secoes: ['hero', 'faixa', 'numeros', 'servicos', 'pedido', 'comoFunciona', 'depoimentos', 'equipe', 'diferenciais', 'galeria', 'ctaFinal', 'contato'],
  },
  'imobiliaria-curada': {
    classe: 'im', pasta: 'imobiliaria', temas: 'busca,catalogo,preco,lados',
    secoes: ['hero', 'imoveis', 'bairros', 'como', 'anunciar', 'depoimento', 'contato'],
    nomes: { curto: 'Lar', longo: 'Imobiliária Irmãos Albuquerque e Filhos' },
    // Na `catalogo` cada um dos cinco imóveis é uma tela.
    alturaAlvo: 9500,
  },
};
const skin = process.argv.find((a) => a.startsWith('--skin='))?.slice(7) ?? 'barbearia-editorial';
assert.ok(SKINS[skin], `skin desconhecida: ${skin}`);
const {
  classe, pasta, temas, secoes = SECOES, alturaAlvo = 8500,
  nomes = { curto: 'JB', longo: 'Barbearia do Seu Antônio e Filhos' },
} = SKINS[skin];
const ids = (process.env.QA_BARBEARIA_TEMAS ?? temas).split(',');
const saida = path.join(SAIDA, pasta);

await fs.mkdir(saida, { recursive: true });
const app = await subirServidor({ build: !process.argv.includes('--sem-build') });
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

const fila = ids.flatMap((id) => [360, 390, 540, 1440].flatMap((largura) =>
  Object.keys(nomes).flatMap((porte) => [true, false].map((js) => ({ id, largura, porte, js })))));
const relatorio = [];
const falhas = [];

async function conferir({ id, largura, porte, js }) {
  const ctx = await browser.newContext({ javaScriptEnabled: js, viewport: { width: largura, height: largura < 1000 ? 844 : 900 } });
  try {
    await ctx.addCookies([app.cookie]);
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    const nome = nomes[porte];
    await page.goto(`${app.base}/interno/demo-qa?skin=${skin}&preset=${id}&avulsa=1&identidade=cheia&nome=${encodeURIComponent(nome)}&efeito=nenhum&intro=0`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => null));
    const m = await page.evaluate((classe) => {
      const opacidade = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
      const h1 = document.querySelectorAll('h1');
      const caixa = h1[0].getBoundingClientRect();
      const textos = [...document.querySelectorAll(`.${classe} main [data-demo-slot], .${classe} section [data-demo-slot]`)].filter((e) => e.textContent.trim());
      return {
        h1: h1.length,
        nome: h1[0].textContent.replace(/\s+/g, ' ').trim(),
        secoes: [...document.querySelectorAll('[data-d-secao]')].map((e) => e.dataset.dSecao),
        vazia: Math.max(0, ...['depoimentos', 'depoimento', 'numeros'].map((id) => document.querySelector(`[data-d-secao="${id}"]`)?.getBoundingClientRect().height ?? 0)),
        esquerda: caixa.left, direita: caixa.right, base: caixa.bottom, opacidade: opacidade(h1[0]),
        rolagem: document.documentElement.scrollWidth - innerWidth,
        altura: document.documentElement.scrollHeight,
        escondidos: textos.filter((e) => opacidade(e) < 0.99 || getComputedStyle(e).visibility === 'hidden').map((e) => e.dataset.demoSlot),
        mistura: [...document.querySelectorAll(`.${classe}, .${classe} *`)].filter((e) => getComputedStyle(e).mixBlendMode !== 'normal').length,
        filtroAnimado: [...document.styleSheets].flatMap((f) => [...f.cssRules]).filter((r) => r.type === CSSRule.KEYFRAMES_RULE && r.name.startsWith(`${classe}-`) && /filter/.test(r.cssText)).map((r) => r.name),
      };
    }, classe);
    const prefixo = `${id}-${largura}-${porte}-${js ? 'js' : 'sem-js'}`;
    await page.screenshot({ path: path.join(saida, `${prefixo}.png`) });
    if (porte === 'longo' && !js) await page.screenshot({ path: path.join(saida, `${prefixo}-pagina.png`), fullPage: true });
    relatorio.push({ id, largura, porte, js, ...m });
    assert.equal(m.h1, 1);
    assert.equal(m.nome, nome);
    assert.deepEqual([...m.secoes].sort(), [...secoes].sort());
    assert.equal(m.vazia, 0, 'seção vazia ocupa espaço');
    assert.ok(m.opacidade > 0.99, 'nome transparente');
    assert.ok(m.base <= (largura < 1000 ? 844 : 900), `nome sai do primeiro quadro (${Math.round(m.base)})`);
    assert.ok(m.esquerda >= -1 && m.direita <= largura + 1, 'nome passa da borda');
    assert.ok(m.rolagem <= 0, 'rolagem horizontal');
    if (largura < 1000) assert.ok(m.altura <= alturaAlvo, `altura ${m.altura}`);
    // Com JS a revelação esconde o que está abaixo da dobra até chegar lá.
    if (!js) assert.deepEqual(m.escondidos, []);
    assert.equal(m.mistura, 0);
    assert.deepEqual(m.filtroAnimado, []);
    assert.deepEqual(erros, []);
  } catch (e) {
    falhas.push(`${id} ${largura} ${porte} ${js ? 'js' : 'sem-js'}: ${e.message.split('\n')[0]}`);
  } finally {
    await ctx.close();
  }
}

try {
  await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await conferir(fila.shift()); }));
  await fs.writeFile(path.join(saida, 'contrato.json'), JSON.stringify(relatorio, null, 2));
  for (const id of ids) {
    const alturas = relatorio.filter((r) => r.id === id && r.js && r.largura === 390).map((r) => `${r.porte} ${r.altura}px`);
    console.log(`${id}: ${relatorio.filter((r) => r.id === id).length} casos · 390 px: ${alturas.join(', ')}`);
  }
  if (falhas.length) { console.error(falhas.join('\n')); process.exitCode = 1; } else console.log('tudo verde');
} finally { await browser.close(); app.encerrar(); }
