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
  sorteio,
  Texto,
  type Cena,
  type Identidade,
} from "./comum";

/**
 * VITRAL: a página inteira é vidro vermelho preso em chumbo. O nome é o vidro
 * âmbar do centro da janela, e a luz passa de pano em pano por trás dele.
 *
 * O chumbo (`--chumbo`) desenha tudo: não há borda, sombra ou cartão. Uma
 * seção é uma janela, e o que separa duas coisas é sempre uma barra preta.
 */

type Ponto = readonly [number, number];
const pontos = (lista: Ponto[]) => lista.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" ");

/** Arco ogival: dois arcos de círculo que se encontram no alto. */
const arco = (w: number, h: number, folga = 0) => {
  const l = w - 2 * folga;
  const raio = (l * l) / 4 / l + ((h - folga) * (h - folga)) / l;
  return `M${folga},${h} A${n1(raio)},${n1(raio)} 0 0 1 ${w / 2},${folga} A${n1(raio)},${n1(raio)} 0 0 1 ${w - folga},${h} Z`;
};

const CORES = 7;

/**
 * Cabeça de janela: raios de vidro que saem de um centro, em anéis, dentro do
 * arco ogival. Cada pano é um polígono; o chumbo é o traço deles.
 */
function Ogiva({
  id,
  w = 400,
  h = 270,
  raios = 18,
  aneis = [34, 78, 132, 190, 260, 420],
  chumbo = 5,
  semente = 1,
  luz,
}: {
  id: string;
  w?: number;
  h?: number;
  raios?: number;
  aneis?: number[];
  chumbo?: number;
  semente?: number;
  luz?: boolean;
}) {
  const r = sorteio(semente);
  const [cx, cy] = [w / 2, h];
  // Leque de 180 graus com bordas tortas: vidro cortado à mão não repete.
  const angulos = Array.from({ length: raios + 1 }, (_, i) =>
    i === 0 || i === raios ? (Math.PI * i) / raios : (Math.PI * (i + (r() - 0.5) * 0.34)) / raios,
  );
  const ponto = (a: number, d: number): Ponto => [cx - Math.cos(a) * d, cy - Math.sin(a) * d];
  const panos: { p: string; cor: number }[] = [];
  aneis.slice(1).forEach((fora, k) => {
    const dentro = aneis[k];
    for (let i = 0; i < raios; i++) {
      // Os anéis de fora juntam dois raios num pano só, alternado.
      const junta = k % 2 === 1 && i % 2 === 0 && i + 2 <= raios;
      if (k % 2 === 1 && i % 2 === 1 && i - 1 + 2 <= raios) continue;
      const fim = junta ? i + 2 : i + 1;
      const [a, b] = [angulos[i], angulos[fim]];
      const meio = (a + b) / 2;
      panos.push({
        p: pontos([ponto(a, dentro), ponto(a, fora), ponto(meio, fora), ponto(b, fora), ponto(b, dentro), ponto(meio, dentro)]),
        cor: Math.floor(((k * 2.3 + (i % 3) + r() * 1.6) % CORES)),
      });
    }
  });
  return (
    <svg className="vi-ogiva" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-arco`}>
          <path d={arco(w, h, chumbo)} />
        </clipPath>
        <radialGradient id={`${id}-luz`} cx=".5" cy="1" r="1">
          <stop offset="0" className="vi-luz-0" />
          <stop offset=".45" className="vi-luz-m" />
          <stop offset="1" className="vi-luz-1" />
        </radialGradient>
      </defs>
      <path d={arco(w, h)} className="vi-chumbo" />
      <g clipPath={`url(#${id}-arco)`}>
        {panos.map((pano, i) => (
          <polygon key={i} points={pano.p} className={`vi-c${pano.cor}`} />
        ))}
        <circle cx={cx} cy={cy} r={aneis[0]} className="vi-c0" />
        {luz && <path className="vi-passa" d={`M${cx},${cy} L${cx - 90},${cy - 520} L${cx + 90},${cy - 520} Z`} />}
        <rect width={w} height={h} fill={`url(#${id}-luz)`} />
        <g className="vi-linhas" strokeWidth={chumbo}>
          {panos.map((pano, i) => (
            <polygon key={i} points={pano.p} />
          ))}
          <circle cx={cx} cy={cy} r={aneis[0]} />
        </g>
      </g>
    </svg>
  );
}

/** Rosácea do fecho: pétalas em volta de um miolo, em simetria de doze. */
function Rosacea() {
  const N = 12;
  const c = 200;
  const ponto = (a: number, d: number): Ponto => [c + Math.cos(a) * d, c + Math.sin(a) * d];
  const passo = (Math.PI * 2) / N;
  const petalas = Array.from({ length: N }, (_, i) => i * passo - Math.PI / 2);
  const formas: { d: string; cor: number }[] = [];
  const linha = (lista: Ponto[]) => `M${lista.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" L")} Z`;
  petalas.forEach((a, i) => {
    const m = a + passo / 2;
    // agulha interna, losango do meio, lanceta de fora e o canto entre lancetas
    formas.push({ d: linha([ponto(a, 46), ponto(m, 84), ponto(a + passo, 46)]), cor: i % 2 ? 1 : 2 });
    formas.push({ d: linha([ponto(a, 46), ponto(a - passo / 2, 84), ponto(a, 122), ponto(m, 84)]), cor: i % 3 === 0 ? 4 : 3 });
    const [x1, y1] = ponto(m, 84);
    const [x2, y2] = ponto(a, 122);
    const [x3, y3] = ponto(a + passo, 122);
    const [x4, y4] = ponto(a + passo * 0.12, 168);
    const [x5, y5] = ponto(a + passo * 0.88, 168);
    const [x6, y6] = ponto(m, 190);
    formas.push({
      d: `M${n1(x1)},${n1(y1)} L${n1(x2)},${n1(y2)} L${n1(x4)},${n1(y4)} Q${n1(ponto(a + passo * 0.2, 187)[0])},${n1(ponto(a + passo * 0.2, 187)[1])} ${n1(x6)},${n1(y6)} Q${n1(ponto(a + passo * 0.8, 187)[0])},${n1(ponto(a + passo * 0.8, 187)[1])} ${n1(x5)},${n1(y5)} L${n1(x3)},${n1(y3)} Z`,
      cor: i % 2 ? 5 : 0,
    });
  });
  return (
    <svg className="vi-rosacea" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx={c} cy={c} r={198} className="vi-chumbo" />
      <circle cx={c} cy={c} r={191} className="vi-c6" />
      {formas.map((f, i) => (
        <path key={i} d={f.d} className={`vi-c${f.cor}`} />
      ))}
      <circle cx={c} cy={c} r={46} className="vi-c0" />
      <g className="vi-linhas" strokeWidth={5}>
        {formas.map((f, i) => (
          <path key={i} d={f.d} />
        ))}
        <circle cx={c} cy={c} r={46} />
        <circle cx={c} cy={c} r={24} />
      </g>
    </svg>
  );
}

function Hero({ cena }: { cena: Cena }) {
  return (
    <section id="topo" className="vi-hero">
      <div className="vi-janela vi-janela-centro">
        <Ogiva id="vi-hero" semente={11} luz />
        <div className="vi-nome">
          <Nome cena={cena} />
        </div>
      </div>
      <div className="vi-janela vi-janela-foto">
        <Ogiva id="vi-lado-a" w={300} h={210} raios={10} aneis={[26, 70, 124, 180, 330]} semente={4} />
        <div className="vi-foto">
          <Foto cena={cena} slot="hero" sizes="(max-width: 900px) 100vw, 41vw" eager />
          <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22,0 L17,60 M79,0 L84,60 M0,17 L22,8 L79,8 L100,17 M0,46 L18,52 L83,52 L100,46" />
          </svg>
        </div>
      </div>
      <div className="vi-janela vi-janela-texto">
        <Ogiva id="vi-lado-b" w={300} h={210} raios={10} aneis={[26, 70, 124, 180, 330]} semente={23} />
        <Convite cena={cena} />
      </div>
    </section>
  );
}

function Portfolio({ cena }: { cena: Cena }) {
  const itens = cena.data.secoes.portfolio?.itens ?? [];
  return (
    <section id="portfolio" className="ts-secao vi-portfolio">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="portfolio" />
      </div>
      <ul className="vi-panos">
        {itens.map((_, i) => (
          <li key={i}>
            <Foto cena={cena} slot={`portfolio-${i + 1}`} />
            <Legenda cena={cena} i={i} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sobre({ cena }: { cena: Cena }) {
  const s = cena.data.secoes.sobre;
  return (
    <section id="sobre" className="ts-secao vi-sobre">
      <div className="ts-caixa vi-sobre-grade">
        <div className="vi-lanceta">
          <Foto cena={cena} slot="sobre" sizes="(max-width: 900px) 95vw, 370px" />
        </div>
        <div className="vi-sobre-texto">
          <h2 data-demo-slot="secoes.sobre.titulo" className="ts-titulo">
            {s.titulo}
          </h2>
          <Texto cena={cena} id="sobre" />
          <Palavras cena={cena} id="sobre" />
        </div>
      </div>
    </section>
  );
}

function Servicos({ cena }: { cena: Cena }) {
  return (
    <section id="investimento" className="ts-secao vi-servicos">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="investimento" />
        <ul className="vi-lancetas">
          {cena.data.servicos.map((servico, i) => (
            <li key={i}>
              <Ogiva id={`vi-s${i}`} w={200} h={128} raios={7 + (i % 3)} aneis={[16, 44 + (i % 2) * 8, 82, 220]} chumbo={4} semente={31 + i * 7} />
              <div className="vi-servico">
                <NomeServico cena={cena} servico={servico} i={i} />
                {servico.descricao && <p data-demo-slot={`servicos.${i}.descricao`}>{servico.descricao}</p>}
              </div>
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
    <section id="processo" className="ts-secao vi-processo">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="processo" />
        <ol className="vi-passos">
          {(cena.data.secoes.processo?.itens ?? []).map((_, i) => (
            <li key={i}>
              <span className={`vi-numero vi-n${i % 4}`} aria-hidden="true">
                {i + 1}
              </span>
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

function Frase({ cena }: { cena: Cena }) {
  const texto = cena.data.secoes.statement?.texto;
  if (!texto) return null;
  const r = sorteio(77);
  // Cada barra é uma só para os dois panos vizinhos: `x` em cima e embaixo.
  const barras = [0, 1].map(() =>
    Array.from({ length: 8 }, (_, i) => {
      const x = (100 * (i + (r() - 0.5) * 0.5)) / 7;
      const torto = (r() - 0.5) * 9;
      return i === 0 ? [0, 0] : i === 7 ? [100, 100] : [n1(x + torto), n1(x - torto)];
    }),
  );
  return (
    <section id="statement" className="vi-frase">
      {[0, 1].map((lado) => (
        <svg key={lado} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
          {barras[lado].slice(1).map(([alto, baixo], i) => {
            const [altoAntes, baixoAntes] = barras[lado][i];
            return (
              <polygon key={i} points={`${altoAntes},0 ${alto},0 ${baixo},20 ${baixoAntes},20`} className={`vi-a${(i * 3 + lado) % 4}`} />
            );
          })}
        </svg>
      ))}
      <p data-demo-slot="secoes.statement.texto">{texto}</p>
    </section>
  );
}

function Cuidados({ cena }: { cena: Cena }) {
  return (
    <section id="cuidados" className="ts-secao vi-cuidados">
      <div className="ts-caixa vi-cuidados-grade">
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
  return (
    <section id="contato" className="vi-contato">
      <Rosacea />
      <div className="ts-caixa vi-contato-grade">
        <div className="vi-chamada">
          <Cabeca cena={cena} id="contato" />
          <Horarios cena={cena} />
          <Botao cena={cena} texto={cena.agendar?.startsWith("https:") ? s.cta : cena.data.secoes.hero?.cta} slot={cena.agendar?.startsWith("https:") ? "secoes.contato.cta" : "secoes.hero.cta"} />
        </div>
        <Dados cena={cena} />
      </div>
      <Rodape cena={cena} />
    </section>
  );
}

const CSS = `
.ts { --chumbo: #1b0608; --peso: 800; --teto: 13rem; --entrelinha: .82; --barra: 6px; --torto: 1.9rem; }
.ts .ts-titulo { font-size: clamp(2.9rem, 13vw, 5.6rem); line-height: .86; }
.ts .ts-lide { max-width: 34rem; margin-top: 1rem; font-size: 1.15rem; color: var(--d-muted); }
.ts .ts-topo { background: var(--chumbo); }

.vi-chumbo { fill: var(--chumbo); }
.vi-linhas { fill: none; stroke: var(--chumbo); stroke-linejoin: round; }
.vi-c0 { fill: #ffd27a; } .vi-c1 { fill: #e8892b; } .vi-c2 { fill: #c92a22; } .vi-c3 { fill: #8d1420; } .vi-c4 { fill: #1f6a7c; } .vi-c5 { fill: #d9541f; } .vi-c6 { fill: #5d0c1b; }
.vi-a0 { fill: #ffcf6b; } .vi-a1 { fill: #e98f2a; } .vi-a2 { fill: #d9541f; } .vi-a3 { fill: #f2b33d; }
.vi-luz-0 { stop-color: #ffe39a; stop-opacity: .7; } .vi-luz-m { stop-color: #ffb347; stop-opacity: .08; } .vi-luz-1 { stop-color: #2a0208; stop-opacity: .45; }

/* A janela: tudo entre barras de chumbo. */
.ts .vi-hero { --w: min(100% - 1.25rem, 34rem); display: grid; justify-items: center; padding: 1.25rem 0 0; background: radial-gradient(120% 60% at 50% 0, #8f1a20, #6e0f16 60%); }
.ts .vi-janela { width: var(--w); background: var(--chumbo); }
.ts .vi-janela-centro { background: none; }
.ts .vi-ogiva { display: block; width: 100%; height: auto; }
.ts .vi-janela-foto .vi-ogiva, .ts .vi-janela-texto .vi-ogiva { display: none; }
.ts .vi-nome { margin-top: -1px; padding: var(--barra); padding-top: 0; background: var(--chumbo); }
.ts .vi-nome .ts-nome { width: auto; }
.ts .vi-nome > h1 { position: relative; padding: 1.1rem .7rem 1.4rem; background: #33060b; background-image: linear-gradient(135deg, transparent 48.5%, #1b0608 48.5% 51.5%, transparent 51.5%), linear-gradient(45deg, transparent 48.5%, #1b0608 48.5% 51.5%, transparent 51.5%), linear-gradient(#470a11, #260308); background-size: 3.4rem 4.6rem, 3.4rem 4.6rem, 100% 100%; }
.ts .vi-foto { position: relative; height: clamp(11rem, 26svh, 17rem); margin: 0 var(--barra) var(--barra); overflow: hidden; }
.ts .vi-foto .ts-foto { object-position: 42% 40%; filter: brightness(2.1) sepia(.4) saturate(1.5); }
.ts .vi-foto svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: var(--chumbo); }
.ts .vi-foto path { stroke-width: 7px; vector-effect: non-scaling-stroke; }
.ts .vi-janela-texto .ts-convite { display: grid; gap: var(--barra); padding: 0 var(--barra) var(--barra); }
.ts .vi-janela-texto .ts-convite > :not(.ts-botao) { padding: 1rem 1.1rem; }
.ts .ts-slogan { background: #1f5f70; color: #fdf3e2; font-family: var(--d-display); font-weight: 800; font-size: 1.75rem; line-height: 1; }
.ts .ts-convite-texto { background: #8a161c; font-size: 1.15rem; line-height: 1.4; }
.ts .ts-cidade { background: #4a0910; }
.ts .ts-convite .ts-botao { min-height: 4rem; font-size: 1.2rem; }
.ts .d-wordmark > svg { animation: vi-acende 1.6s ease-out both; }
@keyframes vi-acende { 0% { opacity: 0; } 18% { opacity: .7; } 26% { opacity: .15; } 60%, 100% { opacity: 1; } }

/* A luz varre os raios da ogiva, por baixo do chumbo. */
.vi-passa { fill: #fff3cf; opacity: .42; transform-box: view-box; transform-origin: 50% 100%; animation: vi-varre 14s ease-in-out infinite alternate; }
@keyframes vi-varre { from { transform: rotate(-88deg); } to { transform: rotate(88deg); } }

/* Portfólio: uma janela só. Quem dá o vão é o chumbo do fundo. */
.ts .vi-portfolio .ts-cabeca { margin-bottom: 1.75rem; }
.ts .vi-panos { display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--barra); padding: var(--barra) 0; background: var(--chumbo); }
.ts .vi-panos li { grid-column: span 3; display: grid; grid-template-rows: auto 1fr; gap: var(--barra); min-width: 0; }
.ts .vi-panos li:nth-child(8n+1), .ts .vi-panos li:nth-child(8n+4) { grid-column: span 4; }
.ts .vi-panos li:nth-child(8n+2), .ts .vi-panos li:nth-child(8n+3) { grid-column: span 2; }
.ts .vi-panos li:nth-child(8n+5), .ts .vi-panos li:nth-child(8n+8) { grid-column: span 6; }
.ts .vi-panos .ts-foto { height: 19rem; }
.ts .vi-panos li:nth-child(8n+5) .ts-foto { height: 17rem; object-position: 50% 45%; }
.ts .vi-panos li:is(:nth-child(8n+6), :nth-child(8n+7)) .ts-foto { height: 15rem; border-radius: 50% 50% 0 0 / 38% 38% 0 0; }
.ts .vi-panos li:is(:nth-child(8n+6), :nth-child(8n+7)) { background: #1f5f70; background-clip: content-box; }
.ts .vi-panos li:nth-child(8n+7) { background-color: #d9541f; }
.ts .vi-panos li:is(:nth-child(8n+6), :nth-child(8n+7)) .ts-legenda { margin-top: calc(-1 * var(--barra)); border-top: var(--barra) solid var(--chumbo); }
.ts .vi-panos li:nth-child(8n+8) .ts-foto { height: 12.5rem; object-position: 50% 28%; }
.ts .vi-panos li:nth-child(8n+2) .ts-foto { object-position: 62% 50%; }
/* O chumbo entre dois panos vizinhos corre torto, da foto até a legenda. */
.ts .vi-panos li:is(:nth-child(8n+1), :nth-child(8n+3)) { clip-path: polygon(0 0, 100% 0, calc(100% - var(--torto)) 100%, 0 100%); }
.ts .vi-panos li:is(:nth-child(8n+2), :nth-child(8n+4)) { margin-left: calc(-1 * var(--torto)); clip-path: polygon(var(--torto) 0, 100% 0, 100% 100%, 0 100%); }
.ts .vi-panos li:nth-child(8n+3) { margin-right: calc(-1 * var(--torto)); clip-path: polygon(0 0, calc(100% - var(--torto)) 0, 100% 100%, 0 100%); }
.ts .vi-panos li:nth-child(8n+4) { margin-left: 0; clip-path: polygon(0 0, 100% 0, 100% 100%, var(--torto) 100%); }
.ts .vi-panos li:nth-child(8n+4) .ts-legenda { padding-left: calc(var(--torto) + .6rem); }
.ts .vi-panos .ts-legenda { padding: .55rem .75rem .7rem; background: #8a161c; font-size: .98rem; line-height: 1.25; }
.ts .vi-panos li:nth-child(3n+2) .ts-legenda { background: #f2b33d; color: #2a0507; }
.ts .vi-panos li:nth-child(4n+3) .ts-legenda { background: #1f5f70; color: #fdf3e2; }
.ts .vi-panos .ts-legenda h3 { font-size: 1.4rem; line-height: .95; }

/* Quem tatua */
.ts .vi-sobre-grade { display: grid; gap: 2rem; }
.ts .vi-lanceta { width: min(82%, 24rem); margin-inline: auto; padding: 8px; background: var(--chumbo); clip-path: polygon(0 100%, 0 34%, 2% 27%, 6% 21%, 13% 14.5%, 22% 8.8%, 34% 4%, 50% 0, 66% 4%, 78% 8.8%, 87% 14.5%, 94% 21%, 98% 27%, 100% 34%, 100% 100%); }
.ts .vi-lanceta .ts-foto { aspect-ratio: 3 / 4; clip-path: polygon(0 100%, 0 34%, 2% 27%, 6% 21%, 13% 14.5%, 22% 8.8%, 34% 4%, 50% 0, 66% 4%, 78% 8.8%, 87% 14.5%, 94% 21%, 98% 27%, 100% 34%, 100% 100%); }
.ts .vi-sobre-texto { display: grid; gap: 1.25rem; font-size: 1.15rem; }
.ts .vi-sobre .ts-palavras { display: flex; flex-wrap: wrap; gap: .1rem 1.1rem; font-family: var(--d-display); font-weight: 800; font-size: 1.7rem; line-height: 1.15; color: #ffd27a; }

/* Serviços: seis lancetas lado a lado, o preço no peitoril. */
.ts .vi-servicos { background: #4a0910; }
.ts .vi-lancetas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.75rem .7rem; margin-top: 2.25rem; }
.ts .vi-lancetas li { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr auto; }
.ts .vi-servico { margin-top: -1px; padding: .8rem .75rem 1rem; border: solid var(--chumbo); border-width: 0 5px; background: linear-gradient(#a3211f, #7c121a); }
.ts .vi-lancetas li:nth-child(4n+2) .vi-servico, .ts .vi-lancetas li:nth-child(4n+3) .vi-servico { background: linear-gradient(#1f6a7c, #174c5a); }
.ts .vi-servico h3 { --corpo: clamp(1.7rem, 7.4vw, 2.1rem); line-height: .9; }
.ts .vi-servico p { margin-top: .5rem; line-height: 1.3; }
.ts .vi-lancetas .ts-preco { display: grid; align-content: center; min-height: 4.4rem; padding: .55rem .75rem .65rem; border: 5px solid var(--chumbo); background: #f2b33d; color: #2a0507; }
.ts .ts-preco-valor, .ts .ts-preco-texto { font-family: var(--d-display); font-weight: 800; font-size: 2.1rem; line-height: .95; }
.ts .ts-preco-texto { font-size: 1.6rem; }

/* Como funciona: panos que trocam de lado, com o algarismo no vidro. */
.ts .vi-passos { display: grid; gap: var(--barra); margin-top: 2rem; padding: var(--barra); background: var(--chumbo); }
.ts .vi-passos li { display: grid; grid-template-columns: 5.5rem 1fr; gap: var(--barra); }
.ts .vi-passos li:nth-child(even) { grid-template-columns: 1fr 7.5rem; }
.ts .vi-passos li:nth-child(even) .vi-numero { order: 2; }
.ts .vi-passos li > div { padding: 1.1rem 1.1rem 1.35rem; background: #8a161c; }
.ts .vi-passos h3 { font-size: 1.75rem; line-height: .95; }
.ts .vi-passos p { margin-top: .4rem; }
.ts .vi-numero { display: grid; place-items: center; font-family: var(--d-display); font-weight: 800; font-size: 5.5rem; line-height: 1; padding-bottom: .16em; color: #2a0507; }
.ts .vi-n0 { background: linear-gradient(150deg, #ffcf6b 55%, #e98f2a 55%); } .ts .vi-n1 { background: linear-gradient(25deg, #e98f2a 48%, #f2b33d 48%); } .ts .vi-n2 { background: linear-gradient(160deg, #f2b33d 40%, #ffd27a 40%); } .ts .vi-n3 { background: linear-gradient(200deg, #ffcf6b 62%, #e98f2a 62%); }

/* A frase: o pano âmbar mais claro da casa. */
.ts .vi-frase { display: grid; gap: var(--barra); padding-block: var(--barra); background: var(--chumbo); }
.ts .vi-frase svg { width: 100%; height: 3.25rem; stroke: var(--chumbo); }
.ts .vi-frase polygon { stroke-width: 6px; vector-effect: non-scaling-stroke; }
.ts .vi-frase svg:nth-of-type(2) { order: 3; }
.ts .vi-frase p { padding: 2.25rem var(--borda) 2.5rem; background: #f2b33d; color: #2a0507; font-family: var(--d-display); font-weight: 800; font-size: clamp(3.1rem, 14.5vw, 7.5rem); line-height: .84; text-align: center; text-wrap: balance; }

/* Depois da sessão: sem vidro, para o olho descansar. */
.ts .vi-cuidados-grade { display: grid; gap: 1.75rem; }
.ts .vi-cuidados li { padding-block: 1rem; border-top: var(--barra) solid var(--chumbo); }
.ts .vi-cuidados li h3 { font-size: 1.9rem; line-height: 1; color: #ffd27a; }
.ts .vi-cuidados li p { font-size: 1.15rem; }

/* Faixa: um caixilho de panos com as palavras do ofício. */
.ts .vi-faixa .ts-palavras { display: flex; flex-wrap: wrap; gap: var(--barra); padding-block: var(--barra); background: var(--chumbo); }
.ts .vi-faixa li { flex: 1 1 auto; padding: .7rem 1.1rem .85rem; background: #a3211f; font-family: var(--d-display); font-weight: 800; font-size: 2rem; line-height: 1; text-align: center; }
.ts .vi-faixa li:nth-child(3n+2) { background: #1f5f70; } .ts .vi-faixa li:nth-child(5n+3) { background: #f2b33d; color: #2a0507; } .ts .vi-faixa li:nth-child(6n+6) { background: #e98f2a; color: #2a0507; }

.ts .ts-falas { display: grid; gap: var(--barra); margin-top: 1.75rem; padding: var(--barra); background: var(--chumbo); }
.ts .ts-falas li { padding: 1.4rem 1.2rem; background: #8a161c; } .ts .ts-falas li:nth-child(2n) { background: #1f5f70; }
.ts .ts-falas blockquote { font-family: var(--d-display); font-weight: 800; font-size: 1.7rem; line-height: 1.02; }
.ts .ts-falas p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .25rem 1rem; margin-top: .8rem; }

/* Fecho: a rosácea inteira, e o convite embaixo dela. */
.ts .vi-contato { overflow: clip; background: #33060b; }
.ts .vi-rosacea { display: block; width: min(128%, 44rem); margin: 0 0 0 50%; transform: translateX(-50%); padding-top: 2.5rem; }
.ts .vi-contato-grade { display: grid; gap: 2rem; padding-block: 2.25rem 3rem; }
.ts .vi-chamada { display: grid; gap: 1.5rem; }
.ts .vi-chamada .ts-botao { min-height: 4rem; border: var(--barra) solid var(--chumbo); font-size: 1.25rem; }
.ts .ts-dados { display: grid; gap: var(--barra); padding: var(--barra); background: var(--chumbo); }
.ts .ts-dados > div { padding: .8rem 1rem; background: #6e0f16; }
.ts .ts-dados dt { color: #ffd27a; font-family: var(--d-display); font-weight: 800; font-size: 1.25rem; line-height: 1.1; }
.ts .ts-dados dd { font-size: 1.15rem; }
.ts .ts-rodape { padding: 1.1rem var(--borda); background: var(--chumbo); color: var(--d-muted); font-size: 1rem; }

.ts .ts-menu nav { gap: 4px; padding: 4px; background: var(--chumbo); }
.ts .ts-menu nav a { background: #6e0f16; }
.ts .ts-menu nav a:is(:hover, :focus-visible) { background: #f2b33d; color: #2a0507; }

@media (min-width: 48rem) {
  .ts { --barra: 8px; }
  .ts .vi-panos { grid-template-columns: repeat(12, 1fr); padding-inline: var(--barra); }
  .ts .vi-panos li, .ts .vi-panos li:nth-child(8n+1), .ts .vi-panos li:nth-child(8n+6), .ts .vi-panos li:nth-child(8n+7) { grid-column: span 3; }
  .ts .vi-panos li:nth-child(8n+2), .ts .vi-panos li:nth-child(8n+3) { grid-column: span 2; }
  .ts .vi-panos li:nth-child(n) { margin-inline: 0; clip-path: none; } .ts .vi-panos li:nth-child(8n+4) .ts-legenda { padding-left: .75rem; }
  .ts .vi-panos li:nth-child(8n+4) { grid-column: span 5; } .ts .vi-panos li:nth-child(8n+5) { grid-column: span 4; }
  .ts .vi-panos li:nth-child(8n+8) { grid-column: span 2; }
  .ts .vi-panos li:nth-child(8n+5) .ts-foto, .ts .vi-panos li:nth-child(8n+8) .ts-foto, .ts .vi-panos li:is(:nth-child(8n+6), :nth-child(8n+7)) .ts-foto { height: 24rem; }
  .ts .vi-panos .ts-foto { height: 28rem; }
  .ts .vi-sobre-grade { grid-template-columns: minmax(0, 24rem) 1fr; align-items: center; gap: 4rem; }
  .ts .vi-lanceta { width: 100%; }
  .ts .vi-lancetas { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ts .vi-cuidados-grade { grid-template-columns: 1fr 1.3fr; gap: 4rem; }
  .ts .vi-passos { grid-template-columns: 1fr 1fr; }
  .ts .vi-contato { display: grid; grid-template-columns: 1fr 1fr; align-items: center; }
  .ts .vi-rosacea { width: 135%; margin: 0; margin-left: -45%; transform: none; padding: 0; }
  .ts .vi-contato .ts-rodape { grid-column: 1 / -1; }
  .ts .vi-frase svg { height: 5rem; }
}
@media (min-width: 64rem) {
  .ts .vi-hero { grid-template-columns: 1fr 1.65fr 1fr; align-items: end; gap: 1.75rem; width: min(100% - 4rem, 82rem); margin-inline: auto; padding-block: 2rem 0; background: none; }
  .ts .vi-janela { width: 100%; background: none; }
  .ts .vi-janela-foto { order: -1; }
  .ts .vi-janela-foto .vi-ogiva, .ts .vi-janela-texto .vi-ogiva { display: block; }
  .ts .vi-janela-centro .vi-ogiva { height: auto; }
  .ts .vi-foto { height: 21rem; margin: -1px 0 0; border: var(--barra) solid var(--chumbo); border-top-width: 0; }
  .ts .vi-foto .ts-foto { object-position: 38% 50%; }
  .ts .vi-janela-texto .ts-convite { min-height: 21rem; margin-top: -1px; background: var(--chumbo); grid-auto-rows: auto; align-content: stretch; }
  .ts .vi-lancetas { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: .7rem; }
  .ts .vi-servico h3 { --corpo: 1.9rem; }
  .ts .ts-preco-valor { font-size: 1.9rem; }
}
`;

export const VITRAL: Identidade = {
  css: CSS,
  secoes: {
    hero: (cena) => <Hero cena={cena} />,
    portfolio: (cena) => <Portfolio cena={cena} />,
    sobre: (cena) => <Sobre cena={cena} />,
    investimento: (cena) => <Servicos cena={cena} />,
    processo: (cena) => <Processo cena={cena} />,
    statement: (cena) => <Frase cena={cena} />,
    cuidados: (cena) => <Cuidados cena={cena} />,
    depoimentos: (cena) => <Depoimentos cena={cena} />,
    marquee: (cena) => (
      <section id="marquee" className="vi-faixa">
        <Palavras cena={cena} id="marquee" />
      </section>
    ),
    contato: (cena) => <Contato cena={cena} />,
  },
};
