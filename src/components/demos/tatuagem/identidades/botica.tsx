import {
  Botao,
  Cabeca,
  Dados,
  Depoimentos,
  Foto,
  Horarios,
  Item,
  Legenda,
  Nome, NomeServico,
  Palavras,
  Preco,
  Rodape,
  Texto,
  type Cena,
  type Identidade,
} from "./comum";

/**
 * BOTICA: um armário de venenos. O nome é o rótulo de um frasco que ocupa a
 * tela da rolha ao fundo; o preço de cada serviço é o nível do líquido no
 * vidro dele; o trabalho pronto está em pote, na prateleira.
 *
 * Vidro é sempre verde-garrafa com nervura, papel é sempre creme com fio
 * duplo, e tudo que tem peso está apoiado numa tábua.
 */

/** Seis vidros de farmácia, num quadro de 100×150 com o fundo em y=148. */
const VIDROS: { corpo: string; rolha: string }[] = [
  // frasco de boca larga
  { corpo: "M34,26 H66 V40 C66,48 84,50 84,64 V140 Q84,148 76,148 H24 Q16,148 16,140 V64 C16,50 34,48 34,40 Z", rolha: "M38,8 H62 V26 H38 Z" },
  // conta-gotas
  { corpo: "M40,46 H60 V58 C60,66 76,68 76,82 V140 Q76,148 68,148 H32 Q24,148 24,140 V82 C24,68 40,66 40,58 Z", rolha: "M36,34 H64 V46 H36 Z M42,10 Q50,-2 58,10 V34 H42 Z" },
  // sextavado de ombro reto
  { corpo: "M38,24 H62 V48 L88,62 V138 L78,148 H22 L12,138 V62 L38,48 Z", rolha: "M40,4 H60 V24 H40 Z" },
  // garrafão
  { corpo: "M39,18 H61 V36 C66,50 96,60 96,98 C96,130 82,148 50,148 C18,148 4,130 4,98 C4,60 34,50 39,36 Z", rolha: "M42,2 H58 V18 H42 Z" },
  // erlenmeyer
  { corpo: "M38,20 H62 V56 L92,134 Q96,148 82,148 H18 Q4,148 8,134 L38,56 Z", rolha: "M40,4 H60 V20 H40 Z" },
  // ampola
  { corpo: "M44,30 H56 V52 C70,60 70,66 70,76 V130 Q70,148 50,148 Q30,148 30,130 V76 C30,66 30,60 44,52 Z", rolha: "M44,30 L48,2 H52 L56,30 Z" },
];

function Vidro({ i, nivel }: { i: number; nivel: number }) {
  const vidro = VIDROS[i % VIDROS.length];
  const topo = 144 - 92 * nivel;
  return (
    <svg className="bo-vidro" viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <clipPath id={`bo-v${i}`}>
          <path d={vidro.corpo} />
        </clipPath>
      </defs>
      <path d={vidro.rolha} className="bo-rolha" />
      <path d={vidro.corpo} className="bo-oco" />
      <g clipPath={`url(#bo-v${i})`}>
        <path d={`M0,${topo} q12.5,-5 25,0 t25,0 t25,0 t25,0 V150 H0 Z`} className="bo-liquido" />
        <path d="M20,0 V150 M32,0 V150 M44,0 V150 M56,0 V150 M68,0 V150 M80,0 V150" className="bo-nervura" />
        <path d="M27,30 V150" className="bo-brilho" />
      </g>
      <path d={vidro.corpo} className="bo-contorno" />
    </svg>
  );
}

const Onda = ({ className = "" }: { className?: string }) => (
  <svg className={`bo-onda ${className}`} viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0,18 q50,-22 100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 V40 H0 Z" />
  </svg>
);

function Hero({ cena }: { cena: Cena }) {
  const { data } = cena;
  const hero = data.secoes.hero;
  return (
    <section id="topo" className="bo-hero">
      <div className="bo-frasco">
        <svg className="bo-gargalo" viewBox="0 0 360 170" preserveAspectRatio="none" aria-hidden="true">
          <path className="bo-rolha" d="M143,0 H217 L222,46 H138 Z" />
          <path className="bo-rolha-fio" d="M150,14 H176 M190,26 H212 M148,34 H168 M196,8 H208" />
          <path className="bo-boca" d="M126,44 H234 Q240,44 240,52 V62 Q240,70 234,70 H126 Q120,70 120,62 V52 Q120,44 126,44 Z" />
          <path className="bo-ombro" d="M134,68 H226 V92 C226,132 360,116 360,170 H0 C0,116 134,132 134,92 Z" />
          <path className="bo-reflexo" d="M150,74 V98 C146,130 40,134 24,170" />
        </svg>
        <div className="bo-corpo">
          <div className="bo-rotulo">
            <Nome cena={cena} />
            {data.slogan && (
              <p data-demo-slot="slogan" className="bo-dose">
                {data.slogan}
              </p>
            )}
          </div>
          <div className="bo-fundo">
            <Foto cena={cena} slot="hero" sizes="(max-width: 900px) 540px, 740px" eager />
            <div className="bo-mare">
              <Onda />
              <Onda className="bo-onda-b" />
            </div>
          </div>
        </div>
      </div>
      <div className="ts-convite">
        {hero?.texto && (
          <p data-demo-slot="secoes.hero.texto" className="ts-convite-texto">
            {hero.texto}
          </p>
        )}
        <Botao cena={cena} texto={hero?.cta} slot="secoes.hero.cta" />
        {data.cidade && (
          <p data-demo-slot="cidade" className="ts-cidade">
            {data.cidade}
          </p>
        )}
      </div>
    </section>
  );
}

function Servicos({ cena }: { cena: Cena }) {
  const { servicos } = cena.data;
  const maior = Math.max(1, ...servicos.map((s) => s.precoValor ?? 0));
  return (
    <section id="investimento" className="ts-secao bo-servicos">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="investimento" />
        <ul className="bo-armario">
          {servicos.map((servico, i) => (
            <li key={i}>
              {/* Raiz quadrada: o mais barato ainda aparece no fundo do vidro. */}
              <Vidro i={i} nivel={servico.precoValor === undefined ? 0.08 : Math.sqrt(servico.precoValor / maior)} />
              <div>
                <NomeServico cena={cena} servico={servico} i={i} />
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
  return (
    <section id="portfolio" className="ts-secao bo-portfolio">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="portfolio" />
        <ul className="bo-prateleiras">
          {(cena.data.secoes.portfolio?.itens ?? []).map((_, i) => (
            <li key={i}>
              {cena.data.imagens[`portfolio-${i + 1}`] && (
                <div className="bo-pote">
                  <Foto cena={cena} slot={`portfolio-${i + 1}`} />
                </div>
              )}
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
    <section id="sobre" className="ts-secao bo-sobre">
      <div className="ts-caixa bo-sobre-grade">
        <div className="bo-camafeu">
          <Foto cena={cena} slot="sobre" sizes="(max-width: 900px) 95vw, 370px" />
        </div>
        <div>
          <h2 data-demo-slot="secoes.sobre.titulo" className="ts-titulo">
            {cena.data.secoes.sobre.titulo}
          </h2>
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
    <section id="processo" className="ts-secao bo-processo">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="processo" />
        <ol className="bo-proveta">
          {itens.map((_, i) => (
            <li key={i}>
              <span className="bo-marca" aria-hidden="true">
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

function Cuidados({ cena }: { cena: Cena }) {
  return (
    <section id="cuidados" className="ts-secao bo-cuidados">
      <div className="bo-bula">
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
    <section id="contato" className="bo-contato">
      <Onda />
      <div className="bo-receita">
        <Cabeca cena={cena} id="contato" />
        <Horarios cena={cena} />
        <Dados cena={cena} />
        <Botao cena={cena} texto={zap ? s.cta : cena.data.secoes.hero?.cta} slot={zap ? "secoes.contato.cta" : "secoes.hero.cta"} />
      </div>
      <Rodape cena={cena} />
    </section>
  );
}

const NERVURA = "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 9px, rgba(0,0,0,.22) 9px 11px, transparent 11px 22px)";

const CSS = `
.ts { --garrafa: #0f2a1c; --vidro: #17492f; --papel: #f1ecc9; --veneno: #c3dc4a; --teto: 17rem; --entrelinha: .94; font-size: 1.15rem; line-height: 1.45; }
.ts .ts-topo { background: var(--garrafa); color: var(--papel); }
.ts .ts-topo-nome { font-size: 1.6rem; }
.ts .ts-menu nav { background: var(--papel); color: var(--garrafa); outline: 2px solid var(--garrafa); outline-offset: -6px; padding: 8px; }
.ts .ts-menu nav a:is(:hover, :focus-visible) { background: var(--garrafa); color: var(--papel); }
.ts .ts-titulo { font-size: clamp(3.2rem, 14.8vw, 6.6rem); line-height: .92; }
.ts .ts-lide { max-width: 34rem; margin-top: .9rem; }

/* O frasco */
.ts .bo-hero { padding: 1rem 0 2.75rem; }
.ts .bo-frasco { width: min(100% - 1.5rem, 34rem); margin-inline: auto; }
.ts .bo-gargalo { display: block; width: 100%; height: clamp(7.5rem, 19svh, 11rem); }
.ts .bo-corpo { position: relative; overflow: hidden; margin-top: -1px; padding-top: .25rem; border-radius: 0 0 2.6rem 2.6rem; }
.ts .bo-rotulo { position: relative; z-index: 2; margin-inline: .7rem; padding: 1.5rem .9rem 1.3rem; background: var(--papel); outline: 2px solid var(--garrafa); outline-offset: -8px; color: var(--garrafa); }
.ts .bo-rotulo::before { content: ""; position: absolute; inset: 12px; border: 1px solid var(--garrafa); pointer-events: none; }
.ts .bo-rotulo .ts-nome { position: relative; padding-inline: .35rem; }
.ts .bo-dose { position: relative; margin: .7rem .4rem 0; padding-top: .6rem; border-top: 1px solid var(--garrafa); font-size: 1.25rem; font-weight: 700; line-height: 1.2; text-align: center; }
.ts .bo-fundo { position: relative; height: clamp(13rem, 34svh, 22rem); margin-top: -1.5rem; }
.ts .bo-fundo .ts-foto { object-position: 45% 60%; filter: grayscale(1) brightness(2.2) sepia(1) hue-rotate(48deg) saturate(2.2); opacity: .75; }
.ts .bo-mare { position: absolute; inset: 42% 0 0; background: linear-gradient(rgba(195, 220, 74, .62), rgba(96, 130, 30, .72)); }
.ts .bo-onda { position: absolute; left: 0; bottom: 100%; display: block; width: 200%; height: 1.5rem; fill: rgba(195, 220, 74, .5); animation: bo-balanca 7s linear infinite; }
.ts .bo-onda-b { height: 2.4rem; opacity: .55; animation-duration: 11s; animation-direction: reverse; }
@keyframes bo-balanca { to { transform: translateX(-25%); } }
.ts .d-wordmark > svg { animation: bo-sobe 1.5s cubic-bezier(.3, 0, .2, 1) both; }
@keyframes bo-sobe { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }
.ts .ts-convite { display: grid; justify-items: center; gap: 1.1rem; width: min(100% - 2 * var(--borda), 34rem); margin: 1.75rem auto 0; }
.ts .ts-convite-texto { font-size: 1.3rem; line-height: 1.35; }
.ts .ts-botao { min-height: 3.75rem; padding-inline: 2rem; font-size: 1.25rem; outline: 2px solid var(--d-accent-ink); outline-offset: -7px; }

/* A dose */
.ts .bo-frase { padding: 3rem var(--borda); background: var(--garrafa); color: var(--papel); }
.ts .bo-frase p { max-width: 60rem; margin-inline: auto; font-family: var(--d-display); font-size: clamp(3.8rem, 17.5vw, 8.4rem); line-height: .92; text-align: center; text-wrap: balance; }

/* Preços: um vidro diferente por linha, apoiado na tábua. */
.ts .bo-armario { margin-top: 1.5rem; }
.ts .bo-armario li { display: grid; grid-template-columns: 7.6rem 1fr; align-items: end; gap: 1.1rem; border-bottom: 12px solid var(--garrafa); padding-top: 1.4rem; }
.ts .bo-armario li:nth-child(even) { grid-template-columns: 1fr 7.6rem; } .ts .bo-armario li:nth-child(even) .bo-vidro { order: 2; }
.ts .bo-armario li > div { padding-bottom: .9rem; }
.ts .bo-vidro { display: block; width: 100%; height: auto; }
.bo-oco { fill: #dfe6a4; } .bo-liquido { fill: #17492f; } .bo-contorno { fill: none; stroke: #0f2a1c; stroke-width: 5; stroke-linejoin: round; } .bo-nervura { stroke: #0f2a1c; stroke-opacity: .22; stroke-width: 1.5; } .bo-brilho { stroke: #f1ecc9; stroke-opacity: .7; stroke-width: 4; }
.ts .bo-armario h3 { --corpo: 2.2rem; line-height: 1; }
.ts .bo-armario p { margin-top: .35rem; line-height: 1.3; }
.ts .ts-preco-de { font-size: 1.05rem; }
.ts .ts-preco-valor, .ts .ts-preco-texto { font-family: var(--d-display); font-size: 2.8rem; line-height: 1; }
.ts .ts-preco-texto { font-size: 1.9rem; }

/* Potes na prateleira */
.ts .bo-portfolio { background: var(--d-bg-alt); }
.ts .bo-prateleiras { display: flex; flex-wrap: wrap; margin: 1.25rem calc(-1 * var(--borda)) 0; }
.ts .bo-prateleiras li { position: relative; display: flex; flex-direction: column; justify-content: flex-end; width: 50%; padding: 1.5rem .7rem 0; border-bottom: 14px solid var(--garrafa); }
.ts .bo-pote { position: relative; padding-top: 1.5rem; }
.ts .bo-pote::before { content: ""; position: absolute; top: 0; left: 14%; right: 14%; height: 1.5rem; background: var(--cortica); border: 4px solid var(--garrafa); border-bottom: 0; border-radius: .35rem .35rem 0 0; }
.ts .bo-pote .ts-foto { height: 15rem; border: 5px solid var(--garrafa); border-radius: 1.7rem 1.7rem .7rem .7rem; }
.ts .bo-prateleiras .ts-legenda { position: relative; z-index: 1; width: fit-content; max-width: calc(100% - 1.2rem); margin: -3.4rem auto .9rem; padding: .5rem .8rem .55rem; background: var(--papel); outline: 1.5px solid var(--garrafa); outline-offset: -5px; font-size: 1rem; line-height: 1.2; text-align: center; }
.ts .bo-prateleiras h3 { font-size: 1.5rem; line-height: .95; }
.ts .bo-prateleiras li:nth-child(8n+1) { width: 58%; } .ts .bo-prateleiras li:nth-child(8n+1) .ts-foto { height: 19rem; }
.ts .bo-prateleiras li:nth-child(8n+2) { width: 42%; } .ts .bo-prateleiras li:nth-child(8n+2) .ts-foto { height: 14rem; }
.ts .bo-prateleiras li:nth-child(8n+3) { width: 40%; } .ts .bo-prateleiras li:nth-child(8n+3) .ts-foto { height: 19rem; }
.ts .bo-prateleiras li:nth-child(8n+4) { width: 60%; } .ts .bo-prateleiras li:nth-child(8n+4) .ts-foto { height: 15rem; }
.ts .bo-prateleiras li:nth-child(8n+5) { width: 100%; } .ts .bo-prateleiras li:nth-child(8n+5) .ts-foto { height: 16rem; object-position: 50% 45%; }
.ts .bo-prateleiras li:nth-child(8n+6) { width: 34%; padding-inline: .35rem; } .ts .bo-prateleiras li:nth-child(8n+7) { width: 34%; padding-inline: .35rem; } .ts .bo-prateleiras li:nth-child(8n+8) { width: 32%; padding-inline: .35rem; }
.ts .bo-prateleiras li:nth-child(8n+6) .ts-foto { height: 13rem; } .ts .bo-prateleiras li:nth-child(8n+7) .ts-foto { height: 17rem; } .ts .bo-prateleiras li:nth-child(8n+8) .ts-foto { height: 11rem; }
.ts .bo-prateleiras li:nth-child(8n+6) h3, .ts .bo-prateleiras li:nth-child(8n+7) h3, .ts .bo-prateleiras li:nth-child(8n+8) h3 { font-size: 1.35rem; }

/* Quem tatua: o retrato oval e as gavetas. */
.ts .bo-sobre-grade { display: grid; gap: 1.75rem; }
.ts .bo-camafeu { width: min(74%, 23rem); margin-inline: auto; padding: .7rem; border: 4px solid var(--garrafa); border-radius: 50%; background: var(--papel); }
.ts .bo-camafeu .ts-foto { aspect-ratio: 4 / 5; border-radius: 50%; }
.ts .bo-sobre .ts-titulo { margin-bottom: 1rem; }
.ts .bo-sobre .ts-palavras { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 1.4rem; padding: 8px; background: #071a10; }
.ts .bo-sobre .ts-palavras li { position: relative; display: grid; place-items: center; min-height: 6.2rem; padding: .7rem .7rem 1.9rem; background: ${NERVURA}, #17492f; }
.ts .bo-sobre .ts-palavras li::after { content: ""; position: absolute; bottom: .6rem; left: 50%; width: 1.05rem; height: 1.05rem; margin-left: -.5rem; border-radius: 50%; background: var(--cortica); box-shadow: 0 3px 0 #071a10; }
.ts .bo-sobre .ts-palavras li { color: var(--papel); font-weight: 700; font-size: 1.2rem; text-align: center; line-height: 1.1; }
.ts .bo-sobre .ts-palavras li:nth-child(5n) { grid-column: 1 / -1; }

.ts .bo-faixa { padding: .5rem 0; background: var(--papel); border-block: 2px solid var(--garrafa); outline: 2px solid var(--garrafa); outline-offset: 4px; margin-block: 6px; }
.ts .bo-faixa .ts-palavras { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 1.4rem; padding: .7rem var(--borda); font-family: var(--d-display); font-size: clamp(2.1rem, 9.6vw, 3.2rem); line-height: 1.15; }

/* A proveta: cada passo é uma marca, e o líquido já chegou nela. */
.ts .bo-proveta { margin-top: 1.75rem; border: solid var(--garrafa); border-width: 0 0 12px; }
.ts .bo-proveta li { display: grid; grid-template-columns: 6.2rem 1fr; gap: 1.2rem; min-height: 9rem; }
.ts .bo-proveta li > div { padding: .4rem 0 1.5rem; border-top: 3px solid var(--garrafa); }
.ts .bo-proveta h3 { font-size: 2.1rem; line-height: 1; }
.ts .bo-proveta p { margin-top: .35rem; }
.ts .bo-marca { display: grid; align-content: start; justify-content: end; padding: .3rem .7rem 0 0; border: solid var(--garrafa); border-width: 0 5px; background: repeating-linear-gradient(var(--garrafa) 0 2px, transparent 2px 1.15rem) 0 0 / 1.1rem 100% no-repeat var(--nivel, transparent); font-family: var(--d-display); font-size: 3.4rem; line-height: 1; }
.ts .bo-proveta li:nth-child(1) .bo-marca { background-color: #e6edb0; border-top-width: 5px; } .ts .bo-proveta li:nth-child(2) .bo-marca { background-color: #cfe05e; } .ts .bo-proveta li:nth-child(3) .bo-marca { background-color: #7fa038; } .ts .bo-proveta li:nth-child(n+4) .bo-marca { background: repeating-linear-gradient(var(--papel) 0 2px, transparent 2px 1.15rem) 0 0 / 1.1rem 100% no-repeat #17492f; color: var(--papel); }

/* A bula */
.ts .bo-bula { width: min(100% - 1.5rem, 60rem); margin-inline: auto; padding: 2rem 1.2rem 1.6rem; background: linear-gradient(90deg, transparent 49.7%, rgba(15, 42, 28, .18) 50%, transparent 50.6%), linear-gradient(transparent 32.9%, rgba(15, 42, 28, .07) 33.1%, transparent 33.7% 66%, rgba(15, 42, 28, .07) 66.2%, transparent 66.8%), #f6f3dd; }
.ts .bo-bula .ts-titulo { font-size: clamp(2.7rem, 12.4vw, 5rem); }
.ts .bo-bula ul { margin-top: 1.4rem; border-top: 4px double var(--garrafa); }
.ts .bo-bula li { padding: .85rem 0; border-bottom: 1px solid var(--garrafa); }
.ts .bo-bula li h3 { font-family: var(--d-corpo); font-weight: 700; font-size: 1.3rem; line-height: 1.2; }
.ts .bo-bula li:last-child { border: 0; padding-bottom: 0; }

.ts .ts-falas { display: grid; gap: 1rem; margin-top: 1.5rem; }
.ts .ts-falas li { padding: 1.6rem 1.4rem; background: var(--papel); outline: 2px solid var(--garrafa); outline-offset: -8px; }
.ts .ts-falas blockquote { font-size: 1.3rem; line-height: 1.35; }
.ts .ts-falas p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .2rem 1rem; margin-top: .7rem; font-size: 1.05rem; } .ts .ts-falas cite { font-weight: 700; }

/* O receituário */
.ts .bo-contato { position: relative; margin-top: 2rem; padding-top: 2.5rem; background: ${NERVURA}, linear-gradient(90deg, #0f2a1c, #17492f 50%, #0f2a1c); background-color: #0f2a1c; color: var(--papel); }
.ts .bo-contato > .bo-onda { width: 200%; fill: #123524; }
.ts .bo-contato { overflow: visible; }
.ts .bo-receita { width: min(100% - 1.5rem, 46rem); margin-inline: auto; padding: 2.4rem 1.3rem 1.6rem; background: radial-gradient(circle at .6rem .35rem, #123524 .28rem, transparent .3rem) 0 .3rem / 1.2rem 1rem repeat-x, #f1ecc9; color: var(--garrafa); }
.ts .bo-receita .ts-dados { margin-top: 1.4rem; border-top: 4px double var(--garrafa); }
.ts .bo-receita .ts-dados > div { padding: .7rem 0; border-bottom: 1px solid var(--garrafa); }
.ts .bo-receita dt { font-size: 1.05rem; } .ts .bo-receita dd { font-size: 1.35rem; font-weight: 700; line-height: 1.3; } .ts .bo-receita .ts-mapa { font-weight: 400; font-size: 1.05rem; }
.ts .bo-receita .ts-botao { width: 100%; margin-top: 1.5rem; }
.ts .ts-rodape { padding: 1.5rem var(--borda); }

@media (min-width: 48rem) {
  .ts .bo-armario { display: grid; grid-template-columns: repeat(3, 1fr); }
  .ts .bo-armario li:nth-child(n) { grid-template-columns: 1fr; align-content: end; gap: 0; padding-inline: 1rem; } .ts .bo-armario li:nth-child(n) .bo-vidro { order: 2; width: 9.5rem; margin: .5rem auto 0; }
  .ts .bo-armario li > div { min-height: 11rem; text-align: center; }
  .ts .bo-prateleiras { margin-inline: 0; }
  .ts .bo-prateleiras li:nth-child(n) { width: 25%; padding-inline: 1rem; } .ts .bo-prateleiras li:nth-child(8n+1) { width: 32%; } .ts .bo-prateleiras li:nth-child(8n+3) { width: 18%; } .ts .bo-prateleiras li:nth-child(8n+5) { width: 32%; } .ts .bo-prateleiras li:nth-child(8n+8) { width: 18%; }
  .ts .bo-prateleiras li:nth-child(n) .ts-foto { height: 22rem; } .ts .bo-prateleiras li:nth-child(8n+1) .ts-foto, .ts .bo-prateleiras li:nth-child(8n+7) .ts-foto { height: 27rem; } .ts .bo-prateleiras li:nth-child(8n+6) .ts-foto { height: 18rem; }
  .ts .bo-prateleiras li:nth-child(n) h3 { font-size: 1.65rem; }
  .ts .bo-sobre-grade { grid-template-columns: 25rem 1fr; align-items: center; gap: 4rem; } .ts .bo-camafeu { width: 100%; }
  .ts .bo-sobre .ts-palavras { grid-template-columns: repeat(5, 1fr); } .ts .bo-sobre .ts-palavras li:nth-child(n) { grid-column: auto; }
  .ts .bo-bula { padding: 3rem; } .ts .bo-bula ul { columns: 2; column-gap: 3rem; } .ts .bo-bula li { break-inside: avoid; }
  .ts .bo-receita { padding: 3.5rem 3rem 3rem; }
}
@media (min-width: 64rem) {
  .ts .bo-hero { display: grid; grid-template-columns: 1.5fr 1fr; align-items: center; gap: 4rem; padding: 1.5rem 4rem 3rem; }
  .ts .bo-frasco { width: 100%; max-width: 46rem; } .ts .bo-gargalo { height: 11rem; } .ts .bo-rotulo { margin-inline: 1.5rem; padding: 2rem 1.75rem 1.6rem; }
  .ts .bo-hero .ts-convite { width: auto; margin: 0; justify-items: start; text-align: left; } .ts .ts-convite-texto { font-size: 1.9rem; line-height: 1.25; }
  .ts .bo-proveta { display: flex; align-items: stretch; } .ts .bo-proveta li { flex: 1; min-height: 17rem; }
  .ts { --teto: 11rem; }
}
`;

/** Vidro do frasco e cortiça: é a cor do material, e fica com qualquer letreiro. */
const OBJETOS = `
.ts { --cortica: #b98a52; }
.bo-rolha { fill: var(--cortica); stroke: #0f2a1c; stroke-width: 3; } .bo-rolha-fio { fill: none; stroke: #7d5527; stroke-width: 3; }
.bo-boca { fill: #17492f; stroke: #0f2a1c; stroke-width: 3; } .bo-ombro { fill: #0f2a1c; } .bo-reflexo { fill: none; stroke: #3f8a55; stroke-width: 7; stroke-linecap: round; opacity: .75; }
.ts .bo-corpo { background: ${NERVURA}, linear-gradient(90deg, #0f2a1c, #1d5a39 14%, #123524 40%, #123524 70%, #1d5a39 90%, #0f2a1c); }
`;

export const BOTICA: Identidade = {
  css: CSS,
  objetos: OBJETOS,
  secoes: {
    hero: (cena) => <Hero cena={cena} />,
    statement: ({ data }) =>
      data.secoes.statement?.texto && (
        <section id="statement" className="bo-frase">
          <p data-demo-slot="secoes.statement.texto">{data.secoes.statement.texto}</p>
        </section>
      ),
    investimento: (cena) => <Servicos cena={cena} />,
    portfolio: (cena) => <Portfolio cena={cena} />,
    sobre: (cena) => <Sobre cena={cena} />,
    marquee: (cena) => (
      <section id="marquee" className="bo-faixa">
        <Palavras cena={cena} id="marquee" />
      </section>
    ),
    processo: (cena) => <Processo cena={cena} />,
    cuidados: (cena) => <Cuidados cena={cena} />,
    depoimentos: (cena) => <Depoimentos cena={cena} />,
    contato: (cena) => <Contato cena={cena} />,
  },
};
