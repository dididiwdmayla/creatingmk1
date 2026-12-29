import type { ReactNode } from "react";

import { larguraEm, linhasDeCartaz, medidaDe } from "../medidas";
import {
  Botao,
  Cabeca,
  Convite,
  Dados,
  Depoimentos,
  estilo,
  Foto,
  Horarios,
  Item,
  Legenda,
  n1,
  Nome,
  Palavras,
  Preco,
  Rodape,
  sorteio,
  Texto,
  type Cena,
  type Identidade,
} from "./comum";

/**
 * XILOGRAVURA: o nome talhado num bloco preto, com as goivadas abrindo em
 * raio. Preto é a madeira que ficou, osso é a que a goiva tirou; a única
 * outra tinta é um azul da Prússia. Todo nome de serviço e toda frase são
 * compostos na largura da coluna, como cartaz de tipo móvel.
 */

/**
 * Leque de goivadas. Cada corte entra fino perto da base e abre para fora,
 * com a beirada torta da ferramenta. `abertura` 0 a 1 diz quanto da madeira
 * já saiu (as provas de estado do processo usam o mesmo desenho).
 */
function Goivadas({
  semente,
  w = 400,
  h = 300,
  foco = 90,
  raios = 46,
  abertura = 1,
  className = "",
}: {
  semente: number;
  w?: number;
  h?: number;
  /** Distância do centro do leque, abaixo da base: menor = mais aberto. */
  foco?: number;
  raios?: number;
  abertura?: number;
  className?: string;
}) {
  const r = sorteio(semente);
  const [cx, cy] = [w / 2, h + foco];
  const limite = Math.hypot(w / 2, h + foco) + 30;
  const grupos: string[][] = [[], [], []];
  const lado = Math.atan2(w / 2, foco) + 0.06;
  for (let i = 0; i < raios; i++) {
    const a = -lado + (2 * lado * (i + 0.5 + (r() - 0.5) * 0.35)) / raios;
    // Onde a goiva entra: na base do bloco, mais ou menos fundo.
    const entrada = foco / Math.cos(Math.min(Math.abs(a), 1.35)) + 5 + r() * (i % 3 === 0 ? 70 : 26);
    const passo = (2 * lado) / raios;
    if (r() > abertura) continue;
    let de = entrada;
    let parte = 0;
    while (de < limite && parte < 3) {
      const comprimento = 60 + r() * 190 + (parte ? 80 : 0);
      const ate = Math.min(limite, de + comprimento);
      const larg = passo * (0.34 + r() * 0.2) * (0.55 + 0.45 * abertura);
      const p = (d: number, t: number) => `${n1(cx + Math.sin(a + t) * d)},${n1(cy - Math.cos(a + t) * d)}`;
      const treme = () => 0.82 + r() * 0.3;
      const meio = de + (ate - de) * (0.45 + r() * 0.2);
      grupos[i % 3].push(
        `M${p(de, 0)} L${p(meio, -larg * treme())} L${p(ate - 6, -larg * treme())} L${p(ate + 5 * r(), -larg * 0.2)} L${p(ate - 9 * r(), larg * 0.6)} L${p(meio + 12, larg * treme())} Z`,
      );
      // Entre dois cortes sobra uma ponte de madeira.
      de = ate + 7 + r() * 9;
      parte++;
    }
  }
  return (
    <svg className={`xi-goivadas ${className}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      {grupos.map((cortes, i) => (
        <path key={i} className={`xi-g${i}`} d={cortes.join(" ")} />
      ))}
    </svg>
  );
}

/** Beirada irregular de bloco entintado: recorte em volta do elemento inteiro. */
function beirada(semente: number, folga = 1.1) {
  const r = sorteio(semente);
  const j = () => n1(r() * folga * 10) / 10;
  const p: string[] = [];
  for (let i = 0; i <= 8; i++) p.push(`${n1((i * 100) / 8)}% ${j()}%`);
  for (let i = 1; i <= 8; i++) p.push(`${100 - j()}% ${n1((i * 100) / 8)}%`);
  for (let i = 7; i >= 0; i--) p.push(`${n1((i * 100) / 8)}% ${100 - j()}%`);
  for (let i = 7; i >= 1; i--) p.push(`${j()}% ${n1((i * 100) / 8)}%`);
  return `polygon(${p.join(",")})`;
}

/** Foto impressa: preto e branco duro, com a trama da matriz por cima. */
const Prova = ({ children, semente }: { children: ReactNode; semente: number }) => (
  <div className="xi-prova" style={estilo({ "--corte": beirada(semente) })}>
    {children}
  </div>
);

function Hero({ cena }: { cena: Cena }) {
  return (
    <section id="topo" className="xi-hero">
      <div className="xi-bloco" style={estilo({ "--corte": beirada(3, 0.9) })}>
        <Goivadas semente={8} className="xi-cima" />
        <Nome cena={cena} maiusculas />
        <Goivadas semente={19} h={220} className="xi-baixo" />
      </div>
      <div className="xi-abertura">
        <Prova semente={21}>
          <Foto cena={cena} slot="hero" sizes="(max-width: 900px) 100vw, 967px" eager />
        </Prova>
        <Convite cena={cena} />
      </div>
    </section>
  );
}

function Servicos({ cena }: { cena: Cena }) {
  const medida = medidaDe(cena.theme, "xilogravura", "titulos");
  return (
    <section id="investimento" className="ts-secao xi-servicos">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="investimento" />
        <ul className="xi-cartaz">
          {cena.data.servicos.map((servico, i) => (
            <li key={i} style={estilo({ "--larga": n1(larguraEm(servico.nome.toUpperCase(), medida) * 10.3) / 10 })}>
              <h3 data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</h3>
              <div className="xi-linha">
                {servico.descricao && <p data-demo-slot={`servicos.${i}.descricao`}>{servico.descricao}</p>}
                <Preco cena={cena} servico={servico} i={i} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Portfolio({ cena }: { cena: Cena }) {
  const itens = cena.data.secoes.portfolio?.itens ?? [];
  return (
    <section id="portfolio" className="ts-secao xi-portfolio">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="portfolio" />
        <ul className="xi-provas">
          {itens.map((_, i) => (
            <li key={i}>
              {cena.data.imagens[`portfolio-${i + 1}`] && (
                <Prova semente={40 + i}>
                  <Foto cena={cena} slot={`portfolio-${i + 1}`} />
                </Prova>
              )}
              <Legenda cena={cena} i={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Devolve a cada linha medida em caixa alta as palavras como o lead escreveu. */
function linhasNoTextoOriginal(texto: string, altas: string[]) {
  const palavras = texto.trim().split(/\s+/);
  return altas.map((alta, k) => {
    const antes = altas.slice(0, k).join(" ").split(" ").filter(Boolean).length;
    return { alta, linha: palavras.slice(antes, antes + alta.split(" ").length).join(" ") };
  });
}

function Frase({ cena }: { cena: Cena }) {
  const texto = cena.data.secoes.statement?.texto;
  if (!texto) return null;
  const medida = medidaDe(cena.theme, "xilogravura", "titulos");
  // A medida é da caixa alta (é a folha que a aplica); o texto servido fica como o lead escreveu.
  const linhas = linhasNoTextoOriginal(texto, linhasDeCartaz(texto.toUpperCase(), medida, 4.6)).map(({ alta, linha }) => ({
    linha,
    larga: n1(larguraEm(alta, medida) * 10.3) / 10,
  }));
  return (
    <section id="statement" className="xi-frase" style={estilo({ "--corte": beirada(61, 1.6) })}>
      <p data-demo-slot="secoes.statement.texto" className="ts-caixa">
        {linhas.map(({ linha, larga }, i) => (
          <span key={i} style={estilo({ "--larga": larga })}>
            {linha}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}

function Sobre({ cena }: { cena: Cena }) {
  const s = cena.data.secoes.sobre;
  return (
    <section id="sobre" className="ts-secao xi-sobre">
      <div className="ts-caixa xi-sobre-grade">
        <h2 data-demo-slot="secoes.sobre.titulo" className="ts-titulo">
          {s.titulo}
        </h2>
        <Prova semente={71}>
          <Foto cena={cena} slot="sobre" sizes="(max-width: 900px) 95vw, 542px" />
        </Prova>
        <div className="xi-sobre-texto">
          <Texto cena={cena} id="sobre" />
          <Palavras cena={cena} id="sobre" />
        </div>
      </div>
    </section>
  );
}

function Processo({ cena }: { cena: Cena }) {
  const itens = cena.data.secoes.processo?.itens ?? [];
  return (
    <section id="processo" className="ts-secao xi-processo">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="processo" />
        <ol className="xi-estados">
          {itens.map((_, i) => (
            <li key={i}>
              <div className="xi-estado" style={estilo({ "--corte": beirada(80 + i, 2.4) })}>
                <Goivadas semente={90} w={200} h={200} foco={26} raios={26} abertura={(i + 1) / itens.length} />
                <span aria-hidden="true">{i + 1}</span>
              </div>
              <div>
                <Item cena={cena} secao="processo" i={i} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Cuidados({ cena }: { cena: Cena }) {
  return (
    <section id="cuidados" className="ts-secao xi-cuidados">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="cuidados" />
        <ul>
          {(cena.data.secoes.cuidados?.itens ?? []).map((_, i) => (
            <li key={i}>
              <Item cena={cena} secao="cuidados" i={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contato({ cena }: { cena: Cena }) {
  const s = cena.data.secoes.contato;
  const zap = cena.agendar?.startsWith("https:");
  return (
    <section id="contato" className="xi-contato">
      <Goivadas semente={101} h={240} foco={40} raios={40} className="xi-cima" />
      <div className="ts-caixa xi-contato-grade">
        <div className="xi-chamada">
          <Cabeca cena={cena} id="contato" />
          <Horarios cena={cena} />
          <Botao cena={cena} texto={zap ? s.cta : cena.data.secoes.hero?.cta} slot={zap ? "secoes.contato.cta" : "secoes.hero.cta"} />
        </div>
        <Dados cena={cena} />
      </div>
      <Rodape cena={cena} />
    </section>
  );
}

const CSS = `
.ts { --peso: 900; --preto: #12100e; --osso: #dddccf; --papel: #d6d5c9; --teto: 17rem; --entrelinha: .9; font-weight: 500; font-size: 1.125rem; line-height: 1.42; }
.ts .ts-topo { background: var(--papel); }
.ts .ts-topo-nome { text-transform: uppercase; font-size: 1.45rem; }
.ts .ts-menu nav { background: var(--preto); color: var(--osso); }
.ts .ts-menu nav a { border-bottom: 1px solid #4a463e; }
.ts .ts-menu nav a:is(:hover, :focus-visible) { background: var(--osso); color: var(--preto); }
.ts .ts-titulo { font-size: clamp(3.4rem, 16vw, 8rem); line-height: .95; text-transform: uppercase; }
.ts .ts-lide { max-width: 34rem; margin-top: .9rem; font-size: 1.2rem; }
.ts .xi-goivadas { display: block; width: 100%; fill: var(--osso); }

/* A matriz */
.ts .xi-hero { padding: 0 .65rem; }
.ts .xi-bloco { display: flex; flex-direction: column; min-height: calc(100svh - 7.5rem); background: var(--preto); clip-path: var(--corte); }
.ts .xi-bloco .xi-goivadas { flex: 1 1 11rem; min-height: 9rem; height: 0; }
.ts .xi-bloco .xi-baixo { flex: .8 1 9rem; min-height: 7.5rem; transform: scaleY(-1); }
.ts .xi-bloco > .ts-nome { width: auto; margin: .35rem 1rem .1rem; text-transform: uppercase; }
.ts .xi-goivadas path { transform-box: view-box; transform-origin: 50% 100%; animation: xi-talha .9s cubic-bezier(.2, .8, .2, 1) backwards; }
.ts .xi-goivadas .xi-g1 { animation-delay: .22s; } .ts .xi-goivadas .xi-g2 { animation-delay: .44s; }
@keyframes xi-talha { from { transform: scale(.55, .12); } }
.ts .d-wordmark > svg { animation: xi-tiras .8s steps(6) both; -webkit-mask: linear-gradient(#000, #000) 0 0 / 100% 100% no-repeat; }
@keyframes xi-tiras { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }

.ts .xi-abertura { display: grid; gap: 1.5rem; padding: .65rem 0 0; }
.ts .xi-prova { position: relative; overflow: hidden; background: var(--preto); clip-path: var(--corte); }
.ts .xi-prova .ts-foto { filter: grayscale(1) brightness(1.2) contrast(1.25); }
.ts .xi-prova::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(-28deg, rgba(18, 16, 14, .26) 0 1.2px, transparent 1.2px 4.2px); pointer-events: none; }
.ts .xi-abertura .xi-prova { height: clamp(12rem, 52vw, 34rem); }
.ts .xi-abertura .ts-foto { object-position: 42% 50%; filter: grayscale(1) brightness(3) contrast(1.15); }
.ts .xi-abertura .ts-convite { display: grid; gap: 1rem; padding-inline: calc(var(--borda) - .65rem); }
.ts[data-ts-alinha="centro"] .xi-abertura .ts-convite { justify-items: center; }
.ts .ts-slogan { font-family: var(--d-display); font-weight: 900; font-size: clamp(2.3rem, 10.5vw, 4.5rem); line-height: .9; text-transform: uppercase; }
.ts .ts-convite-texto { max-width: 30rem; font-size: 1.25rem; }
.ts .ts-botao { min-height: 4rem; padding-inline: 2rem; font-family: var(--d-display); font-weight: 900; font-size: 1.7rem; line-height: 1; text-transform: uppercase; }

/* Faixa: tinta azul, tipo grande, uma palavra atrás da outra. */
.ts .xi-faixa { margin-top: 2.5rem; padding: 1.1rem var(--borda) 1.25rem; background: #143f5c; color: #eeede4; }
.ts .xi-faixa .ts-palavras { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 1rem; font-family: var(--d-display); font-weight: 900; font-size: clamp(2.5rem, 12vw, 5.4rem); line-height: 1.08; text-transform: uppercase; }

/* Provas penduradas: cada uma num corte. */
.ts .xi-provas { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1.6rem .8rem; margin-top: 1.75rem; }
.ts .xi-provas li { grid-column: span 6; min-width: 0; }
.ts .xi-provas .xi-prova { height: 15rem; }
.ts .xi-provas li:nth-child(8n+1) { grid-column: 1 / -1; } .ts .xi-provas li:nth-child(8n+1) .xi-prova { height: 17rem; }
.ts .xi-provas li:nth-child(8n+2) { grid-column: span 7; } .ts .xi-provas li:nth-child(8n+2) .xi-prova { height: 20rem; }
.ts .xi-provas li:nth-child(8n+3) { grid-column: span 5; align-self: end; } .ts .xi-provas li:nth-child(8n+3) .xi-prova { height: 15rem; }
.ts .xi-provas li:nth-child(8n+4) { grid-column: span 5; } .ts .xi-provas li:nth-child(8n+4) .xi-prova { height: 16rem; }
.ts .xi-provas li:nth-child(8n+5) { grid-column: span 7; } .ts .xi-provas li:nth-child(8n+5) .xi-prova { height: 16rem; }
.ts .xi-provas li:nth-child(8n+6) { grid-column: 1 / -1; margin-inline: calc(-1 * var(--borda)); } .ts .xi-provas li:nth-child(8n+6) .xi-prova { height: 15rem; } .ts .xi-provas li:nth-child(8n+6) .ts-legenda { padding-inline: var(--borda); }
.ts .xi-provas li:nth-child(8n+6) .ts-foto { object-position: 50% 45%; }
.ts .xi-provas li:nth-child(8n+7) { grid-column: span 6; } .ts .xi-provas li:nth-child(8n+8) { grid-column: span 6; margin-top: 1.5rem; } .ts .xi-provas li:nth-child(8n+8) .xi-prova { height: 12.5rem; }
.ts .xi-provas li:nth-child(8n+2) .ts-foto, .ts .xi-provas li:nth-child(8n+7) .ts-foto { filter: grayscale(1) brightness(1.9) contrast(1.15); }
.ts .ts-legenda { padding-top: .45rem; font-size: 1rem; line-height: 1.25; }
.ts .ts-legenda h3 { font-size: 1.45rem; line-height: .98; text-transform: uppercase; }

/* Preços: cartaz de tipo móvel, cada nome na largura da folha. */
.ts .xi-cartaz { margin-top: 1.75rem; border-top: 10px solid var(--preto); }
.ts .xi-cartaz li { container-type: inline-size; padding: .75rem 0 1rem; border-bottom: 4px solid var(--preto); }
.ts .xi-cartaz li:nth-child(3n+2) { margin-inline: calc(-1 * var(--borda)); padding: .8rem var(--borda) 1.1rem; background: var(--preto); color: var(--osso); }
.ts .xi-cartaz h3 { font-size: min(100cqw / var(--larga), 11rem); line-height: 1; text-transform: uppercase; white-space: nowrap; }
.ts .xi-linha { display: flex; align-items: flex-end; justify-content: space-between; gap: 1.25rem; margin-top: .35rem; }
.ts .xi-linha > p:first-child { flex: 1 1 0; max-width: 26rem; line-height: 1.3; }
.ts .xi-linha .ts-preco { flex: none; max-width: 60%; text-align: right; }
.ts .ts-preco-de { margin-bottom: .1rem; font-size: 1rem; }
.ts .ts-preco-valor, .ts .ts-preco-texto { font-family: var(--d-display); font-weight: 900; font-size: 3rem; line-height: .85; text-transform: uppercase; }
.ts .ts-preco-texto { font-size: 1.9rem; }

/* A frase: composta linha a linha até encostar nas duas bordas. */
.ts .xi-frase { padding-block: 2.5rem 2.75rem; background: var(--preto); color: var(--osso); clip-path: var(--corte); }
.ts .xi-frase p { container-type: inline-size; }
.ts .xi-frase span { display: block; text-transform: uppercase; font-family: var(--d-display); font-weight: 900; font-size: min(100cqw / var(--larga), 20rem); line-height: .96; white-space: nowrap; }

.ts .xi-sobre-grade { display: grid; gap: 1.5rem; }
.ts .xi-sobre .xi-prova { height: 21rem; margin-right: calc(-1 * var(--borda)); }
.ts .xi-sobre .ts-foto { object-position: 60% 60%; filter: grayscale(1) brightness(1.6) contrast(1.15); }
.ts .xi-sobre-texto { display: grid; gap: 1.25rem; font-size: 1.2rem; }
.ts .xi-sobre .ts-palavras { display: flex; flex-wrap: wrap; gap: 5px; }
.ts .xi-sobre .ts-palavras li { padding: .3rem .7rem .4rem; background: var(--preto); color: var(--osso); font-family: var(--d-display); font-weight: 900; font-size: 1.6rem; line-height: 1; text-transform: uppercase; }
.ts .xi-sobre .ts-palavras li:nth-child(3n+2) { background: none; box-shadow: inset 0 0 0 4px var(--preto); color: var(--preto); }

/* Provas de estado: o mesmo bloco, um pouco mais talhado a cada passo. */
.ts .xi-processo { background: var(--d-bg-alt); }
.ts .xi-estados { display: grid; gap: 1.5rem; margin-top: 2rem; }
.ts .xi-estados li { display: grid; grid-template-columns: 8.5rem 1fr; gap: 1.1rem; align-items: center; }
.ts .xi-estado { position: relative; height: 8.5rem; background: var(--preto); clip-path: var(--corte); }
.ts .xi-estado svg { height: 100%; }
.ts .xi-estado path { animation: none; }
.ts .xi-estado span { position: absolute; left: .15rem; bottom: 0; padding: 0 .4rem .1rem .3rem; background: var(--preto); color: var(--osso); font-family: var(--d-display); font-weight: 900; font-size: 3.1rem; line-height: .9; }
.ts .xi-estados h3 { font-size: 1.85rem; line-height: .92; text-transform: uppercase; }
.ts .xi-estados p { margin-top: .35rem; }

.ts .xi-cuidados ul { columns: 19rem; column-gap: 3rem; margin-top: 1.75rem; }
.ts .xi-cuidados li { break-inside: avoid; padding-bottom: 1.1rem; }
.ts .xi-cuidados h3 { font-size: 2.1rem; line-height: .95; text-transform: uppercase; }

.ts .ts-falas { display: grid; gap: 1.5rem; margin-top: 1.5rem; }
.ts .ts-falas li { padding-top: 1rem; border-top: 10px solid var(--preto); }
.ts .ts-falas blockquote { font-size: 1.45rem; font-weight: 700; line-height: 1.25; }
.ts .ts-falas p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem 1rem; margin-top: .6rem; }

/* Colofão */
.ts .xi-contato { background: var(--preto); color: var(--osso); }
.ts .xi-contato .xi-cima { height: clamp(11rem, 44vw, 24rem); }
.ts .xi-contato-grade { display: grid; gap: 2.25rem; padding-block: 1rem 3rem; }
.ts .xi-chamada { display: grid; gap: 1.5rem; } .ts .xi-chamada .ts-botao { background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
.ts .xi-contato .ts-dados { display: grid; }
.ts .xi-contato .ts-dados > div { padding-block: .8rem; border-top: 3px solid var(--osso); }
.ts .ts-dados dt { font-family: var(--d-display); font-weight: 900; font-size: 1.35rem; line-height: 1; text-transform: uppercase; }
.ts .ts-dados dd { margin-top: .2rem; font-size: 1.2rem; }
.ts .ts-rodape { padding: 1.1rem var(--borda); border-top: 3px solid #4a463e; font-size: 1rem; }

@media (min-width: 48rem) {
  .ts .xi-hero { padding: 0 1.25rem; }
  .ts .xi-abertura { grid-template-columns: 1.5fr 1fr; align-items: center; gap: 3rem; padding-top: 1.25rem; }
  .ts .xi-abertura .ts-convite { padding-inline: 0 2rem; }
  .ts .xi-provas { gap: 2.25rem 1.5rem; }
  .ts .xi-provas li:nth-child(n) { grid-column: span 3; margin: 0; align-self: end; } .ts .xi-provas li:nth-child(n) .ts-legenda { padding-inline: 0; }
  .ts .xi-provas li:nth-child(8n+1) { grid-column: span 4; } .ts .xi-provas li:nth-child(8n+2) { grid-column: span 5; } .ts .xi-provas li:nth-child(8n+3) { grid-column: span 3; }
  .ts .xi-provas li:nth-child(8n+4) { grid-column: span 3; } .ts .xi-provas li:nth-child(8n+5) { grid-column: span 4; } .ts .xi-provas li:nth-child(8n+6) { grid-column: span 5; }
  .ts .xi-provas li:nth-child(8n+7) { grid-column: span 7; } .ts .xi-provas li:nth-child(8n+8) { grid-column: span 5; }
  .ts .xi-provas li:nth-child(n) .xi-prova { height: 24rem; } .ts .xi-provas li:nth-child(8n+2) .xi-prova { height: 32rem; } .ts .xi-provas li:nth-child(8n+3) .xi-prova { height: 19rem; } .ts .xi-provas li:nth-child(8n+7) .xi-prova { height: 30rem; }
  .ts .xi-cartaz { display: grid; grid-template-columns: 1fr 1fr; column-gap: 2.5rem; }
  .ts .xi-cartaz li:nth-child(n) { margin-inline: 0; } .ts .xi-cartaz li:nth-child(3n+2) { padding-inline: 1.25rem; }
  .ts .xi-cartaz li { display: grid; align-content: space-between; }
  .ts .xi-sobre-grade { grid-template-columns: 1fr 1.2fr; column-gap: 3.5rem; align-items: center; }
  .ts .xi-sobre .ts-titulo { grid-column: 2; } .ts .xi-sobre .xi-prova { grid-row: 1 / span 2; grid-column: 1; height: 38rem; margin: 0; }
  .ts .xi-estados { grid-template-columns: repeat(4, 1fr); } .ts .xi-estados li { grid-template-columns: 1fr; align-content: start; } .ts .xi-estado { height: 15rem; }
  .ts .xi-frase p { max-width: 50rem; }
  .ts .xi-contato-grade { grid-template-columns: 1.4fr 1fr; gap: 4rem; padding-top: 2rem; }
  .ts .xi-chamada .ts-botao { justify-self: start; }
}
`;

export const XILOGRAVURA: Identidade = {
  css: CSS,
  secoes: {
    hero: (cena) => <Hero cena={cena} />,
    marquee: (cena) => (
      <section id="marquee" className="xi-faixa">
        <Palavras cena={cena} id="marquee" />
      </section>
    ),
    portfolio: (cena) => <Portfolio cena={cena} />,
    investimento: (cena) => <Servicos cena={cena} />,
    statement: (cena) => <Frase cena={cena} />,
    sobre: (cena) => <Sobre cena={cena} />,
    processo: (cena) => <Processo cena={cena} />,
    cuidados: (cena) => <Cuidados cena={cena} />,
    depoimentos: (cena) => <Depoimentos cena={cena} />,
    contato: (cena) => <Contato cena={cena} />,
  },
};
