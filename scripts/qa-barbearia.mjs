/**
 * Contrato da `barbearia-editorial` no navegador: as quatro identidades, com e
 * sem JavaScript, em 360/390/540/1440, com nome curto e nome longo. Reprova
 * se o nome não estiver inteiro no primeiro quadro, se algo passar da borda,
 * se um texto ficar escondido sem JS, se a página passar da altura-alvo no
 * celular ou se houver `filter` animado / `mix-blend-mode`.
 *
 *   node scripts/qa-barbearia.mjs [--sem-build]
 *   QA_BARBEARIA_TEMAS=cadeira,rolo node scripts/qa-barbearia.mjs --sem-build
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { subirServidor, CHROMIUM, SAIDA } from './qa-servidor.mjs';

const ids = (process.env.QA_BARBEARIA_TEMAS ?? 'cadeira,espelho,espuma,rolo').split(',');
const saida = path.join(SAIDA, 'barbearia');
const SECOES = ['hero', 'agendamentoRapido', 'filosofia', 'servicos', 'equipe', 'ritual', 'depoimentos', 'agendamento', 'contato'];
const NOMES = { curto: 'JB', longo: 'Barbearia do Seu Antônio e Filhos' };
const ALTURA_ALVO = 8500;

await fs.mkdir(saida, { recursive: true });
const app = await subirServidor({ build: !process.argv.includes('--sem-build') });
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

const fila = ids.flatMap((id) => [360, 390, 540, 1440].flatMap((largura) =>
  Object.keys(NOMES).flatMap((porte) => [true, false].map((js) => ({ id, largura, porte, js })))));
const relatorio = [];
const falhas = [];

async function conferir({ id, largura, porte, js }) {
  const ctx = await browser.newContext({ javaScriptEnabled: js, viewport: { width: largura, height: largura < 1000 ? 844 : 900 } });
  try {
    await ctx.addCookies([app.cookie]);
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    const nome = NOMES[porte];
    await page.goto(`${app.base}/interno/demo-qa?skin=barbearia-editorial&preset=${id}&avulsa=1&identidade=cheia&nome=${encodeURIComponent(nome)}&efeito=nenhum&intro=0`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => null));
    const m = await page.evaluate(() => {
      const opacidade = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
      const h1 = document.querySelectorAll('h1');
      const caixa = h1[0].getBoundingClientRect();
      const textos = [...document.querySelectorAll('.be main [data-demo-slot], .be section [data-demo-slot]')].filter((e) => e.textContent.trim());
      return {
        h1: h1.length,
        nome: h1[0].textContent.replace(/\s+/g, ' ').trim(),
        secoes: [...document.querySelectorAll('[data-d-secao]')].map((e) => e.dataset.dSecao),
        vazia: document.querySelector('[data-d-secao="depoimentos"]').getBoundingClientRect().height,
        esquerda: caixa.left, direita: caixa.right, base: caixa.bottom, opacidade: opacidade(h1[0]),
        rolagem: document.documentElement.scrollWidth - innerWidth,
        altura: document.documentElement.scrollHeight,
        escondidos: textos.filter((e) => opacidade(e) < 0.99 || getComputedStyle(e).visibility === 'hidden').map((e) => e.dataset.demoSlot),
        mistura: [...document.querySelectorAll('.be, .be *')].filter((e) => getComputedStyle(e).mixBlendMode !== 'normal').length,
        filtroAnimado: [...document.styleSheets].flatMap((f) => [...f.cssRules]).filter((r) => r.type === CSSRule.KEYFRAMES_RULE && /^be-/.test(r.name) && /filter/.test(r.cssText)).map((r) => r.name),
      };
    });
    const prefixo = `${id}-${largura}-${porte}-${js ? 'js' : 'sem-js'}`;
    await page.screenshot({ path: path.join(saida, `${prefixo}.png`) });
    if (porte === 'longo' && !js) await page.screenshot({ path: path.join(saida, `${prefixo}-pagina.png`), fullPage: true });
    relatorio.push({ id, largura, porte, js, ...m });
    assert.equal(m.h1, 1);
    assert.equal(m.nome, nome);
    assert.deepEqual([...m.secoes].sort(), [...SECOES].sort());
    assert.equal(m.vazia, 0, 'depoimentos vazio ocupa espaço');
    assert.ok(m.opacidade > 0.99, 'nome transparente');
    assert.ok(m.base <= (largura < 1000 ? 844 : 900), `nome sai do primeiro quadro (${Math.round(m.base)})`);
    assert.ok(m.esquerda >= -1 && m.direita <= largura + 1, 'nome passa da borda');
    assert.ok(m.rolagem <= 0, 'rolagem horizontal');
    if (largura < 1000) assert.ok(m.altura <= ALTURA_ALVO, `altura ${m.altura}`);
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
