import {
  Botao,
  Cabeca,
  Convite,
  Dados,
  Depoimentos,
  Foto,
  Horarios,
  Item,
  Legenda,
  n1,
  Nome, NomeServico,
  Palavras,
  Preco,
  Rodape,
  Texto,
  type Cena,
  type Identidade,
} from "./comum";

/**
 * DECALQUE: o jogo de folhas do papel de transferência (seda, carbono roxo,
 * verso amarelo). O nome está riscado em roxo na folha de seda que cobre a
 * abertura, atravessado por uma serpente em traço de estêncil, e o canto da
 * folha levanta como quem confere se pegou.
 *
 * Toda superfície é uma FOLHA de um dos quatro materiais; nada tem borda
 * arredondada nem sombra difusa, só folha por cima de folha.
 */

type Ponto = readonly [number, number];

/**
 * Serpente em traço de estêncil, gerada: a linha central passa pelos pontos
 * dados, e dela saem contorno, ventre e escamas. `corpo` é a meia-largura ao
 * longo do comprimento (0 = primeiro ponto, 1 = último).
 */
function serpente(controle: Ponto[], corpo: (t: number) => number) {
  const centro: Ponto[] = [];
  const passos = 22;
  for (let i = 0; i < controle.length - 1; i++) {
    const p0 = controle[Math.max(0, i - 1)];
    const p1 = controle[i];
    const p2 = controle[i + 1];
    const p3 = controle[Math.min(controle.length - 1, i + 2)];
    for (let k = 0; k < passos; k++) {
      const t = k / passos;
      const c = (a: number, b: number, d: number, e: number) =>
        0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      centro.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  centro.push(controle[controle.length - 1]);

  // Reamostra em passo constante: escama do mesmo tamanho na reta e na curva.
  const PASSO = 4;
  const linha: Ponto[] = [centro[0]];
  let sobra = 0;
  for (let i = 1; i < centro.length; i++) {
    const [ax, ay] = centro[i - 1];
    const [bx, by] = centro[i];
    const d = Math.hypot(bx - ax, by - ay);
    let em = PASSO - sobra;
    while (em <= d) {
      linha.push([ax + ((bx - ax) * em) / d, ay + ((by - ay) * em) / d]);
      em += PASSO;
    }
    sobra = d - (em - PASSO);
  }

  const n = linha.length - 1;
  /** Ponto a `v` (-1 a 1) da meia-largura, no passo `i`. */
  const em = (i: number, v: number) => {
    const k = Math.max(0, Math.min(n, i));
    const [ax, ay] = linha[Math.max(0, k - 1)];
    const [bx, by] = linha[Math.min(n, k + 1)];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const w = corpo(k / n) * v;
    return `${n1(linha[k][0] - ((by - ay) / d) * w)},${n1(linha[k][1] + ((bx - ax) / d) * w)}`;
  };
  const fio = (v: number) => `M${linha.map((_, i) => em(i, v)).join(" L")}`;
  const lados = `${fio(-1)} ${fio(1)}`;
  const silhueta = `M${linha.map((_, i) => em(i, -1)).join(" L")} L${linha.map((_, i) => em(n - i, 1)).join(" L")} Z`;

  const VENTRE = 0.42;
  let tramas = fio(VENTRE);
  for (let i = 1; i < n; i += 2) tramas += ` M${em(i, VENTRE)} L${em(i + 1, 1)}`;
  // Escamas: losangos entre o dorso e o ventre, em três fileiras.
  const filas = [-1, -0.53, -0.06, VENTRE];
  for (let i = 0; i < n; i += 3)
    for (let f = 0; f < 3; f++) {
      const de = i + (f % 2) * 1.5;
      const a = Math.round(de);
      tramas += ` M${em(a, filas[f])} L${em(a + 2, filas[f + 1])} M${em(a + 3, filas[f])} L${em(a + 1, filas[f + 1])}`;
    }
  return { lados, silhueta, tramas };
}

const CIMA = serpente(
  [[330, 214], [338, 160], [300, 112], [226, 116], [186, 160], [132, 172], [84, 138], [92, 84], [146, 62]],
  (t) => 23 - 6 * t,
);
const BAIXO = serpente(
  [[332, -4], [326, 48], [280, 84], [216, 72], [164, 40], [108, 50], [84, 92], [112, 122], [150, 112], [152, 88]],
  (t) => 23 * (1 - t * t * 0.96),
);

function SerpenteCima() {
  return (
    <svg className="de-serpente" viewBox="0 0 360 206" aria-hidden="true">
      <path className="de-vao" d={CIMA.silhueta} />
      <path className="de-fino" d={CIMA.tramas} />
      <path className="de-risco" d={CIMA.lados} />
      {/* Cabeça, de perfil, com a língua para a direita. */}
      <g transform="translate(142 62) rotate(-14)">
        <path className="de-vao" d="M-6,-17 C14,-34 50,-34 74,-14 C82,-7 84,-1 80,3 C62,8 52,14 40,20 C24,28 4,26 -6,17 Z" />
        <path
          className="de-risco"
          d="M-6,-17 C14,-34 50,-34 74,-14 C82,-7 84,-1 80,3 C62,8 52,14 40,20 C24,28 4,26 -6,17 M80,3 C60,2 42,2 28,8 M34,-13 C38,-20 50,-20 54,-13 C50,-8 40,-7 34,-13 Z M45,-18 L45,-9 M70,-11 L74,-9 M28,8 C22,10 18,8 16,3 M83,-1 C94,-2 100,-6 106,-12 M96,-4 C102,-3 107,0 112,1"
        />
        <path className="de-fino" d="M2,-20 C8,-10 8,8 2,19 M10,-24 C17,-12 16,4 11,20 M20,-27 C27,-18 27,-6 22,2 M46,11 L43,17 M56,8 L54,13 M34,16 L32,22" />
      </g>
    </svg>
  );
}

function SerpenteBaixo() {
  return (
    <svg className="de-serpente" viewBox="0 0 360 150" aria-hidden="true">
      <path className="de-vao" d={BAIXO.silhueta} />
      <path className="de-fino" d={BAIXO.tramas} />
      <path className="de-risco" d={BAIXO.lados} />
    </svg>
  );
}

/** Miras de posição: as quatro cruzes que alinham o decalque na pele. */
const Miras = () => (
  <span className="de-miras" aria-hidden="true">
    <i />
    <i />
    <i />
    <i />
  </span>
);

function Hero({ cena }: { cena: Cena }) {
  return (
    <section id="topo" className="de-hero">
      <div className="de-pele">
        <Foto cena={cena} slot="hero" sizes="(max-width: 900px) 600px, 1500px" eager />
      </div>
      <div className="de-jogo">
        <div className="de-folha de-amarela" aria-hidden="true" />
        <div className="de-folha de-carbono" aria-hidden="true" />
        <div className="de-seda de-dobra">
          <Miras />
          <SerpenteCima />
          <Nome cena={cena} />
          <SerpenteBaixo />
        </div>
      </div>
      <Convite cena={cena} />
    </section>
  );
}

function Servicos({ cena }: { cena: Cena }) {
  return (
    <section id="investimento" className="ts-secao de-servicos">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="investimento" />
        <ul className="de-soltas">
          {cena.data.servicos.map((servico, i) => (
            <li key={i}>
              <NomeServico cena={cena} servico={servico} i={i} />
              {servico.descricao && <p data-demo-slot={`servicos.${i}.descricao`}>{servico.descricao}</p>}
              <Preco cena={cena} servico={servico} i={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Processo({ cena }: { cena: Cena }) {
  return (
    <section id="processo" className="ts-secao de-processo">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="processo" />
        <ol className="de-camadas">
          {(cena.data.secoes.processo?.itens ?? []).map((_, i) => (
            <li key={i}>
              <Item cena={cena} secao="processo" i={i} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Portfolio({ cena }: { cena: Cena }) {
  return (
    <section id="portfolio" className="ts-secao de-mesa">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="portfolio" />
        <ul className="de-fotos">
          {(cena.data.secoes.portfolio?.itens ?? []).map((_, i) => (
            <li key={i}>
              <Foto cena={cena} slot={`portfolio-${i + 1}`} />
              <Legenda cena={cena} i={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Sobre({ cena }: { cena: Cena }) {
  return (
    <section id="sobre" className="ts-secao de-sobre">
      <div className="de-sobre-foto">
        <Foto cena={cena} slot="sobre" sizes="(max-width: 900px) 100vw, 55vw" />
      </div>
      <div className="de-sobre-folha">
        <Miras />
        <h2 data-demo-slot="secoes.sobre.titulo" className="ts-titulo">
          {cena.data.secoes.sobre.titulo}
        </h2>
        <Texto cena={cena} id="sobre" />
        <Palavras cena={cena} id="sobre" />
      </div>
    </section>
  );
}

function Cuidados({ cena }: { cena: Cena }) {
  return (
    <section id="cuidados" className="ts-secao de-cuidados">
      <div className="ts-caixa de-cuidados-grade">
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
    <section id="contato" className="de-contato">
      <div className="de-verso de-dobra">
        <div className="ts-caixa de-contato-grade">
          <div className="de-chamada">
            <Cabeca cena={cena} id="contato" />
            <Horarios cena={cena} />
            <Botao cena={cena} texto={zap ? s.cta : cena.data.secoes.hero?.cta} slot={zap ? "secoes.contato.cta" : "secoes.hero.cta"} />
          </div>
          <Dados cena={cena} />
        </div>
      </div>
      <Rodape cena={cena} />
    </section>
  );
}

const CSS = `
@property --c { syntax: "<length>"; inherits: true; initial-value: 0px; }
.ts { --seda: #ece4fb; --roxo: #34108a; --amarelo: #f2dc5d; --tinta-folha: #22104f; --carbono: #1f0b4f; --teto: 12rem; --entrelinha: 1.02; }
.ts .ts-topo { background: var(--carbono); }
.ts .ts-topo-nome { font-size: 1.3rem; }
.ts .ts-menu nav { background: var(--amarelo); color: var(--tinta-folha); }
.ts .ts-menu nav a { font-weight: 700; } .ts .ts-menu nav a:is(:hover, :focus-visible) { background: var(--tinta-folha); color: var(--amarelo); }
.ts .ts-titulo { font-size: clamp(2.8rem, 12.5vw, 5.4rem); line-height: 1; }
.ts .ts-lide { max-width: 34rem; margin-top: .8rem; font-size: 1.15rem; }

/* O jogo de folhas */
.ts .de-hero { position: relative; isolation: isolate; overflow: clip; padding: 1rem 0 2.5rem; }
.ts .de-pele { position: absolute; z-index: -1; inset: 0; background: var(--carbono); }
.ts .de-pele .ts-foto { object-position: 40% 100%; opacity: .55; filter: grayscale(1) brightness(1.9) sepia(1) hue-rotate(205deg) saturate(2.6); }
.ts .de-pele::after { content: ""; position: absolute; inset: 0; background: linear-gradient(rgba(42, 17, 102, .1) 45%, #2a1166 92%); }
.ts .de-jogo { position: relative; width: min(100% - 2rem, 46rem); margin-inline: auto; }
.ts .de-folha { position: absolute; inset: .5rem 0 0; }
.ts .de-amarela { background: var(--amarelo); transform: rotate(3.4deg) translate(.35rem, .4rem); }
.ts .de-carbono { background: linear-gradient(120deg, #4a23b5, #2a1166 40%, #3c1a99 70%, #1f0b4f); transform: rotate(-2.6deg) translate(-.3rem, .35rem); }
.ts .de-seda { position: relative; padding: 1.4rem 1rem 1.6rem; background: linear-gradient(100deg, #f3edfd, #e6dbfa 60%, #efe8fc); color: var(--roxo); }
.ts .de-seda .ts-nome { position: relative; z-index: 1; padding-inline: .2rem; }
.ts .d-wordmark { text-shadow: .018em .022em 0 rgba(52, 16, 138, .22), -.01em .05em 0 rgba(52, 16, 138, .1); }
.ts .d-wordmark > svg { animation: de-esfrega 1.1s cubic-bezier(.5, 0, .3, 1) both; }
@keyframes de-esfrega { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% 0 -10% 0); } }
.ts .de-serpente { display: block; width: min(100%, 27rem); height: auto; margin-inline: auto; fill: none; stroke: var(--roxo); stroke-linecap: round; stroke-linejoin: round; }
.ts .de-serpente:first-of-type { mask-image: linear-gradient(#000 86%, transparent); } .ts .ts-nome + .de-serpente { mask-image: linear-gradient(transparent, #000 16%); }
.ts .de-risco { stroke-width: 2.6; } .ts .de-fino { stroke-width: 1.15; } .ts .de-vao { fill: #ece4fb; stroke: none; }

/* O canto levanta: corta a folha e mostra o avesso de carbono. */
.ts .de-dobra { --c: 3.2rem; clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--c)), calc(100% - var(--c)) 100%, 0 100%); animation: de-levanta 7s ease-in-out 2; }
/* A ponta levanta duas vezes e descansa: sem fim, ela repintava a folha
   inteira a cada quadro com a página parada. No verso, quem levanta é a
   rolagem; onde isso não existe, ela fica no lugar. */
.ts .de-verso.de-dobra { animation: none; }
@supports (animation-timeline: view()) { .ts .de-verso.de-dobra { animation: de-levanta linear both; animation-timeline: view(); } }
.ts .de-dobra::after { content: ""; position: absolute; right: 0; bottom: 0; width: var(--c); height: var(--c); background: linear-gradient(135deg, #6a3fe0, #34108a 38%, #1f0b4f 50%, transparent 50%); }
@keyframes de-levanta { 0%, 45%, 100% { --c: 3.2rem; } 62% { --c: 7.5rem; } 74% { --c: 6.4rem; } 84% { --c: 2.6rem; } }

.ts .de-miras i { position: absolute; width: 1.3rem; height: 1.3rem; background: linear-gradient(currentColor 0 0) 50% 50% / 100% 1.5px no-repeat, linear-gradient(currentColor 0 0) 50% 50% / 1.5px 100% no-repeat; color: var(--roxo); }
.ts .de-miras i::after { content: ""; position: absolute; inset: 26%; border: 1.5px solid; border-radius: 50%; }
.ts .de-miras i:nth-child(1) { top: .7rem; left: .7rem; } .ts .de-miras i:nth-child(2) { top: .7rem; right: .7rem; } .ts .de-miras i:nth-child(3) { bottom: .7rem; left: .7rem; } .ts .de-miras i:nth-child(4) { display: none; }

.ts .de-hero .ts-convite { display: grid; justify-items: center; gap: .9rem; width: min(100% - 2 * var(--borda), 40rem); margin: 2.4rem auto 0; }
.ts[data-ts-alinha="esquerda"] .ts-convite { justify-items: start; } .ts[data-ts-alinha="direita"] .ts-convite { justify-items: end; }
.ts .ts-slogan { font-family: var(--d-display); font-size: 1.95rem; line-height: 1.1; }
.ts .ts-convite-texto { font-size: 1.15rem; }
.ts .ts-botao { min-height: 3.6rem; padding-inline: 2rem; font-size: 1.15rem; }

/* Preços: folha solta, do tamanho da tatuagem. A régua no alto mede. */
.ts .de-soltas { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: .9rem 0; margin-top: 2.25rem; }
.ts .de-soltas li { position: relative; display: grid; align-content: space-between; gap: .5rem; width: 46%; padding: 1.7rem .9rem .9rem; background: repeating-linear-gradient(90deg, currentColor 0 1.5px, transparent 1.5px .5rem) 0 0 / 100% .45rem no-repeat, repeating-linear-gradient(90deg, currentColor 0 1.5px, transparent 1.5px 2.5rem) 0 0 / 100% .85rem no-repeat, var(--folha, #ece4fb); color: var(--tinta-folha); line-height: 1.35; }
.ts .de-soltas h3 { --corpo: 1.65rem; line-height: 1; }
.ts .de-soltas .ts-preco { margin-top: .35rem; }
.ts .ts-preco-valor, .ts .ts-preco-texto { font-family: var(--d-display); font-size: 2rem; line-height: 1; }
.ts .ts-preco-texto { font-size: 1.45rem; }
.ts .de-soltas li:nth-child(6n+1) { min-height: 11.5rem; transform: rotate(-2deg); }
.ts .de-soltas li:nth-child(6n+2) { --folha: #f2dc5d; width: 51%; min-height: 14rem; margin-top: 1.4rem; transform: rotate(1.4deg); }
.ts .de-soltas li:nth-child(6n+3) { width: 80%; min-height: 15rem; margin: -.6rem 0 0 20%; transform: rotate(-1deg); }
.ts .de-soltas li:nth-child(6n+4) { --folha: #4a23b5; color: #f1ecfa; width: 100%; min-height: 21rem; margin-top: -.9rem; }
.ts .de-soltas li:nth-child(6n+5) { width: 56%; min-height: 14rem; margin-top: -1.1rem; transform: rotate(1.2deg); }
.ts .de-soltas li:nth-child(6n+6) { --folha: #f2dc5d; width: 41%; transform: rotate(-1.6deg); }
.ts .de-soltas li:nth-child(6n+3) h3 { --corpo: 2.2rem; } .ts .de-soltas li:nth-child(6n+4) h3 { --corpo: 3.3rem; } .ts .de-soltas li:nth-child(6n+4) p { max-width: 17rem; font-size: 1.15rem; }
.ts .de-soltas li:nth-child(6n+3) .ts-preco-valor { font-size: 2.7rem; } .ts .de-soltas li:nth-child(6n+4) .ts-preco-valor { font-size: 4.4rem; }

/* Como funciona: as quatro folhas do jogo, abertas em leque. */
.ts .de-processo { background: #371a80; }
.ts .de-camadas { margin-top: 2.25rem; }
.ts .de-camadas li { position: relative; width: 88%; padding: 1.4rem 1.2rem 2.9rem; background: #fbf9ff; color: var(--tinta-folha); }
.ts .de-camadas li + li { margin-top: -1.5rem; }
.ts .de-camadas li:nth-child(4n+1) { transform: rotate(-1.6deg); }
.ts .de-camadas li:nth-child(4n+2) { margin-left: 5%; background: #d3c3f5; transform: rotate(.9deg); }
.ts .de-camadas li:nth-child(4n+3) { margin-left: 9%; background: #1f0b4f; color: #f1ecfa; transform: rotate(-.7deg); }
.ts .de-camadas li:nth-child(4n+4) { margin-left: 12%; background: #f2dc5d; transform: rotate(1.3deg); }
.ts .de-camadas h3 { font-size: 1.95rem; line-height: 1.05; }
.ts .de-camadas p { margin-top: .4rem; }

/* Mesa de luz */
.ts .de-mesa { background: #eee6fc linear-gradient(#e2d6f8, #eee6fc 20% 80%, #e2d6f8); color: var(--tinta-folha); }
.ts .de-fotos { display: grid; grid-template-columns: repeat(20, 1fr); margin-top: 2rem; }
.ts .de-fotos li { position: relative; grid-column: span 10; padding-bottom: 2.1rem; }
.ts .de-fotos .ts-foto { height: 16rem; }
.ts .de-fotos .ts-legenda { position: absolute; bottom: .4rem; left: -.4rem; max-width: 92%; padding: .4rem .7rem .5rem; background: var(--amarelo); line-height: 1.2; font-size: .98rem; }
.ts .de-fotos h3 { font-size: 1.25rem; line-height: 1.05; }
.ts .de-fotos { align-items: start; }
.ts .de-fotos li:nth-child(1) { grid-area: 1 / 1 / auto / 14; transform: rotate(-1.5deg); } .ts .de-fotos li:nth-child(1) .ts-foto { height: 19rem; }
.ts .de-fotos li:nth-child(2) { grid-area: 1 / 13 / auto / -1; margin-top: 5rem; z-index: 1; transform: rotate(2deg); } .ts .de-fotos li:nth-child(2) .ts-foto { height: 16rem; }
.ts .de-fotos li:nth-child(3) { grid-area: 2 / 2 / auto / 11; margin-top: .6rem; transform: rotate(1.2deg); } .ts .de-fotos li:nth-child(3) .ts-foto { height: 17rem; }
.ts .de-fotos li:nth-child(4) { grid-area: 2 / 10 / auto / -1; margin: 0 calc(-.5 * var(--borda)) 0 0; z-index: 1; } .ts .de-fotos li:nth-child(4) .ts-foto { height: 18rem; }
.ts .de-fotos li:nth-child(5) { grid-area: 3 / 1 / auto / 18; margin: .4rem 0 0 calc(-1 * var(--borda)); transform: rotate(-.8deg); } .ts .de-fotos li:nth-child(5) .ts-foto { height: 15rem; }
.ts .de-fotos li:nth-child(6) { grid-area: 4 / 11 / auto / -1; margin-top: -1rem; z-index: 2; transform: rotate(2.2deg); } .ts .de-fotos li:nth-child(6) .ts-foto { height: 13rem; }
.ts .de-fotos li:nth-child(7) { grid-area: 4 / 1 / span 2 / 12; margin-top: 1rem; transform: rotate(-1.2deg); } .ts .de-fotos li:nth-child(7) .ts-foto { height: 19rem; }
.ts .de-fotos li:nth-child(8) { grid-area: 5 / 11 / auto / -1; margin-top: -1.4rem; z-index: 1; transform: rotate(1deg); } .ts .de-fotos li:nth-child(8) .ts-foto { height: 12rem; }
.ts .de-fotos li:nth-child(5) .ts-legenda { left: var(--borda); }
.ts .de-fotos li:nth-child(3n+2) .ts-legenda { background: var(--roxo); color: #f3edfd; }
.ts .de-fotos li:nth-child(even) .ts-legenda { left: auto; right: -.2rem; }

.ts .de-faixa { padding: 1.6rem var(--borda) 1.8rem; background: var(--carbono); }
.ts .de-faixa .ts-palavras { display: flex; flex-wrap: wrap; justify-content: center; gap: .1rem 1rem; font-family: var(--d-display); font-size: clamp(2.1rem, 9.6vw, 3.8rem); line-height: 1.2; }
.ts .de-faixa li:nth-child(even) { color: #f2dc5d; }

/* Quem tatua: a seda por cima da foto. */
.ts .de-sobre { padding-top: 0; }
.ts .de-sobre-foto { height: 23rem; }
.ts .de-sobre-foto .ts-foto { object-position: 50% 45%; }
.ts .de-sobre-folha { position: relative; width: calc(100% - 1.6rem); margin: -5.5rem 0 0 auto; padding: 2.8rem 1.3rem 2.4rem; background: #ece4fb; color: var(--tinta-folha); font-size: 1.12rem; }
.ts .de-sobre-folha .ts-titulo { font-size: clamp(2.4rem, 10.5vw, 4rem); margin-bottom: 1rem; color: var(--roxo); }
.ts .de-sobre .ts-palavras { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: 1.1rem; }
.ts .de-sobre .ts-palavras li { padding: .35rem .8rem .45rem; border: 1.5px dashed var(--roxo); font-family: var(--d-display); font-size: 1.3rem; line-height: 1.15; color: var(--roxo); }

.ts .de-cuidados-grade { display: grid; gap: 1.75rem; }
.ts .de-cuidados li { padding: 1rem 0 1rem 2.2rem; border-top: 1.5px dashed #a48ee6; background: linear-gradient(#f2dc5d 0 0) 0 1.95rem / 1.3rem 2px no-repeat, linear-gradient(#f2dc5d 0 0) .58rem 1.33rem / 2px 1.3rem no-repeat; }
.ts .de-cuidados h3 { font-size: 1.6rem; line-height: 1.1; }
.ts .de-cuidados li p { margin-top: .2rem; }

/* A frase, e as cópias que o carbono deixou nas folhas de baixo. */
.ts .de-frase { padding: 3.5rem var(--borda) 5rem; background: #331582 linear-gradient(115deg, #1f0b4f, #4a23b5 45%, #2a1166 60%, #1f0b4f); }
.ts .de-frase p { max-width: 62rem; margin-inline: auto; font-family: var(--d-display); font-size: clamp(3rem, 14vw, 7.4rem); line-height: 1.08; text-align: center; text-wrap: balance; text-shadow: .03em .05em 0 #7a55e0, .06em .1em 0 #4f2bb8; }

.ts .ts-falas { display: grid; gap: 1.2rem; margin-top: 2rem; }
.ts .ts-falas li { padding: 1.4rem 1.2rem; background: #ece4fb; color: var(--tinta-folha); } .ts .ts-falas li:nth-child(even) { margin-left: 8%; background: var(--amarelo); } .ts .ts-falas li:nth-child(odd) { margin-right: 8%; }
.ts .ts-falas blockquote { font-family: var(--d-display); font-size: 1.5rem; line-height: 1.2; }
.ts .ts-falas p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem 1rem; margin-top: .8rem; }

/* O verso amarelo, preenchido. */
.ts .de-contato { background: var(--carbono); }
.ts .de-verso { position: relative; background: var(--amarelo); color: var(--tinta-folha); }
.ts .de-contato-grade { display: grid; gap: 2.25rem; padding-block: 3.5rem 8rem; }
.ts .de-chamada { display: grid; justify-items: start; gap: 1.5rem; }
.ts .de-chamada .ts-botao { border: 3px solid var(--tinta-folha); }
.ts .ts-dados > div { padding: .7rem 0 .6rem; border-bottom: 2px solid var(--tinta-folha); }
.ts .ts-dados dt { font-weight: 700; font-size: 1rem; }
.ts .ts-dados dd { font-family: var(--d-display); font-size: 1.55rem; line-height: 1.25; }
.ts .ts-mapa { font-family: var(--d-corpo); font-size: 1rem; }
.ts .ts-rodape { padding: 1.2rem var(--borda); }

@media (min-width: 48rem) {
  .ts .de-soltas { gap: 1.25rem; justify-content: flex-start; }
  .ts .de-soltas li:nth-child(n) { margin: 0; padding: 2rem 1.3rem 1.2rem; }
  .ts .de-soltas li:nth-child(6n+1) { width: 17%; } .ts .de-soltas li:nth-child(6n+2) { width: 22%; min-height: 17rem; } .ts .de-soltas li:nth-child(6n+3) { width: 27%; min-height: 21rem; }
  .ts .de-soltas li:nth-child(6n+4) { width: 27%; flex-grow: 1; min-height: 27rem; }
  .ts .de-soltas li:nth-child(6n+5) { width: 38%; margin-top: -5rem; min-height: 15rem; } .ts .de-soltas li:nth-child(6n+6) { width: 24%; margin-top: -4rem; }
  .ts .de-camadas { display: flex; } .ts .de-camadas li:nth-child(n) { flex: 1; width: auto; min-height: 17rem; margin: 0; padding: 1.8rem 1.6rem; } .ts .de-camadas li + li:nth-child(n) { margin-left: -1rem; } .ts .de-camadas li:nth-child(even) { margin-top: 1.5rem; }
  .ts .de-fotos li:nth-child(even) .ts-legenda { left: 1rem; right: auto; }
  .ts .de-fotos li:nth-child(1) { grid-area: 1 / 1 / auto / 7; margin: 0 0 0; } .ts .de-fotos li:nth-child(1) .ts-foto { height: 25rem; }
  .ts .de-fotos li:nth-child(2) { grid-area: 1 / 6 / auto / 11; margin: 6rem 0 0; } .ts .de-fotos li:nth-child(2) .ts-foto { height: 22rem; }
  .ts .de-fotos li:nth-child(3) { grid-area: 1 / 11 / auto / 15; margin: 0 0 0; } .ts .de-fotos li:nth-child(3) .ts-foto { height: 27rem; }
  .ts .de-fotos li:nth-child(4) { grid-area: 1 / 14 / auto / -1; margin: 4rem 0 0; } .ts .de-fotos li:nth-child(4) .ts-foto { height: 25rem; }
  .ts .de-fotos li:nth-child(5) { grid-area: 2 / 1 / auto / 9; margin: -1rem 0 0; } .ts .de-fotos li:nth-child(5) .ts-foto { height: 23rem; }
  .ts .de-fotos li:nth-child(6) { grid-area: 2 / 8 / auto / 12; margin: 3rem 0 0; } .ts .de-fotos li:nth-child(6) .ts-foto { height: 19rem; }
  .ts .de-fotos li:nth-child(7) { grid-area: 2 / 12 / auto / 17; margin: 1.5rem 0 0; } .ts .de-fotos li:nth-child(7) .ts-foto { height: 27rem; }
  .ts .de-fotos li:nth-child(8) { grid-area: 2 / 16 / auto / -1; margin: 2rem 0 0; } .ts .de-fotos li:nth-child(8) .ts-foto { height: 18rem; }
  .ts .de-sobre { position: relative; display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; padding-top: var(--d-sec-y); }
  .ts .de-sobre-foto { height: 40rem; } .ts .de-sobre-folha { width: auto; margin: 0 var(--borda) 0 -8rem; padding: 3.5rem 3rem; }
  .ts .de-cuidados-grade { grid-template-columns: 1fr 1.3fr; gap: 4rem; }
  .ts .de-contato-grade { grid-template-columns: 1.2fr 1fr; gap: 5rem; }
}
@media (min-width: 64rem) {
  .ts .de-hero { display: grid; grid-template-columns: 1.55fr 1fr; align-items: center; gap: 4rem; min-height: calc(100svh - 3.5rem); padding: 1.5rem 4rem 2.5rem; }
  .ts .de-jogo { width: 100%; }
  .ts .de-hero .ts-convite { width: auto; margin: 0; }
  .ts .ts-slogan { font-size: 3rem; } .ts .ts-convite-texto { font-size: 1.3rem; }
  .ts .de-serpente { width: 21rem; }
  .ts { --teto: 9.5rem; }
}
`;

export const DECALQUE: Identidade = {
  css: CSS,
  secoes: {
    hero: (cena) => <Hero cena={cena} />,
    investimento: (cena) => <Servicos cena={cena} />,
    processo: (cena) => <Processo cena={cena} />,
    portfolio: (cena) => <Portfolio cena={cena} />,
    marquee: (cena) => (
      <section id="marquee" className="de-faixa">
        <Palavras cena={cena} id="marquee" />
      </section>
    ),
    sobre: (cena) => <Sobre cena={cena} />,
    cuidados: (cena) => <Cuidados cena={cena} />,
    depoimentos: (cena) => <Depoimentos cena={cena} />,
    statement: ({ data }) =>
      data.secoes.statement?.texto && (
        <section id="statement" className="de-frase">
          <p data-demo-slot="secoes.statement.texto">{data.secoes.statement.texto}</p>
        </section>
      ),
    contato: (cena) => <Contato cena={cena} />,
  },
};
