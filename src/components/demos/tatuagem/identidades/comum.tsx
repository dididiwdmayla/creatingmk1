import type { CSSProperties, ReactNode } from "react";

import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import type { DemoMicrocopia } from "@/lib/demos/microcopy";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoServico, SkinProps, TatuagemComposicao } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";

import { limiteDeLuz, nomeDe } from "../composicao";
import { medidaDe, palavraMaisLarga } from "../medidas";
import { Wordmark } from "../Wordmark";

export interface Dado {
  slot: string;
  rotulo: string;
  valor: string;
  href?: string;
}

/** Tudo que uma identidade precisa para desenhar qualquer seção. */
export interface Cena extends SkinProps {
  identidade: TatuagemComposicao["identidade"];
  m: DemoMicrocopia;
  /** Título do hero (pode trazer "\n") e nome do negócio, já sem espaço nas pontas. */
  titulo: string;
  nome: string;
  /** WhatsApp ou telefone; ausente = nenhum botão é desenhado. */
  agendar?: string;
  dados: Dado[];
}

export interface Identidade {
  css: string;
  /** Folha dos objetos de cor própria (vidro, cortiça): a cor do site não entra nela. */
  objetos?: string;
  secoes: Record<string, (cena: Cena) => ReactNode>;
}

export const estilo = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Gerador determinístico: o desenho sai igual no servidor e no cliente. */
export function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Uma casa decimal: deixa o SVG do servidor menor e idêntico ao do cliente. */
export const n1 = (v: number) => Math.round(v * 10) / 10;

/**
 * O nome no `<h1>`. O corpo é o maior em que a palavra mais larga ainda cabe
 * na coluna, medido na fonte da identidade; se o operador escolheu outra
 * fonte, vale a medida do pior caso (ver medidas.ts).
 */
export function Nome({ cena, maiusculas }: { cena: Cena; maiusculas?: boolean }) {
  const { theme, titulo, identidade, data } = cena;
  const medida = medidaDe(theme, identidade, "nome");
  // "e", "de", "do" andam com a palavra seguinte: nenhuma linha sai só com "e".
  const exibido = titulo.replace(/(^|[ \n])(\p{L}{1,2}) (?=\p{L}{3})/gu, "$1$2\u00a0");
  const texto = maiusculas ? exibido.toUpperCase() : exibido;
  const { tinta, fundo } = nomeDe(identidade, theme.corSite);
  return (
    <h1 className="ts-nome" style={estilo({ "--larga": n1(palavraMaisLarga(texto, medida, theme.heroTitulo.espacamento) * 10.2) / 10 })}>
      <Wordmark
        nome={exibido}
        slot="secoes.hero.titulo"
        videoSrc={data.videos?.titulo}
        limite={limiteDeLuz(tinta, fundo)}
      />
    </h1>
  );
}

/**
 * Nome do serviço. O corpo é o da folha (`--corpo`) e só diminui quando uma
 * palavra sozinha ("Micropigmentação") não cabe na coluna.
 */
export function NomeServico({ cena, servico, i }: { cena: Cena; servico: DemoServico; i: number }) {
  const medida = medidaDe(cena.theme, cena.identidade, "titulos");
  return (
    <div className="ts-cabe" style={estilo({ "--larga": n1(palavraMaisLarga(servico.nome, medida) * 10.3) / 10 })}>
      <h3 data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</h3>
    </div>
  );
}

const MEDIDAS: Record<string, readonly [number, number]> = { hero: [2400, 1350], sobre: [900, 1200] };

/** `<img>` do slot, com alt editável. Sem arquivo no slot, nada sai no HTML. */
export function Foto({
  cena,
  slot,
  sizes = "(max-width: 900px) 85vw, 36vw",
  eager,
}: {
  cena: Cena;
  slot: string;
  /** Largura da caixa (ver ImagemDemo). O padrão é o do portfólio. */
  sizes?: string;
  eager?: boolean;
}) {
  const src = cena.data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? [960, 1200];
  return (
    <ImagemDemo
      className="ts-foto"
      src={src}
      alt={cena.data.imagensAlt?.[slot] ?? ""}
      width={largura}
      height={altura}
      sizes={sizes}
      eager={eager}
      data-demo-slot={`imagens.${slot}`}
    />
  );
}

export function Botao({ cena, texto, slot }: { cena: Cena; texto?: string; slot: string }) {
  if (!cena.agendar || !texto) return null;
  return (
    <a
      href={cena.agendar}
      data-demo-slot={slot}
      className="ts-botao"
      {...(cena.agendar.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(cena.agenda, cena.agendar, slot)}
    >
      {texto}
    </a>
  );
}

/** Os próximos horários, no contato. O botão da seção é o do WhatsApp quando há um. */
export function Horarios({ cena: { agenda, agendar } }: { cena: Cena }) {
  const zap = agendar?.startsWith("https:");
  return <AgendaAVista agenda={agenda} href={agendar} slot={zap ? "secoes.contato.cta" : "secoes.hero.cta"} />;
}

/** O convite do hero: slogan, texto, botão e cidade. Cada um some sozinho. */
export function Convite({ cena }: { cena: Cena }) {
  const { data } = cena;
  const hero = data.secoes.hero;
  return (
    <div className="ts-convite">
      {data.slogan && (
        <p data-demo-slot="slogan" className="ts-slogan">
          {data.slogan}
        </p>
      )}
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
  );
}

/** Título da seção e o texto dele. O rótulo aparece só no menu. */
export function Cabeca({ cena, id }: { cena: Cena; id: string }) {
  const s = cena.data.secoes[id];
  if (!s?.titulo && !s?.texto) return null;
  return (
    <header className="ts-cabeca" data-alinha={s.alinhamento}>
      {s.titulo && (
        <h2 data-demo-slot={`secoes.${id}.titulo`} className="ts-titulo">
          {s.titulo}
        </h2>
      )}
      {s.texto && (
        <p data-demo-slot={`secoes.${id}.texto`} className="ts-lide">
          {s.texto}
        </p>
      )}
    </header>
  );
}

/** "A partir de" em cima, o valor embaixo: nunca quebra no meio do número. */
export function Preco({ cena, servico, i }: { cena: Cena; servico: DemoServico; i: number }) {
  const { idioma, moeda } = cena;
  const inteiro = servico.precoValor !== undefined && Number.isInteger(servico.precoValor);
  const valor =
    servico.precoValor === undefined
      ? ""
      : formatarPrecoServico({ preco: "", precoValor: servico.precoValor }, idioma, moeda);
  // Valor redondo sai sem os centavos ("R$ 999"), seja qual for o separador do idioma.
  const curto = inteiro ? valor.replace(/[.,]00(?!\d)/, "") : valor;
  const prefixo = servico.precoPrefixo?.trim() || (curto ? "" : servico.preco);
  if (!prefixo && !curto) return null;
  return (
    <p data-demo-slot={`servicos.${i}.preco`} className="ts-preco">
      {/* O desenho separa prefixo e valor; o leitor de tela ouve a frase inteira. */}
      {curto && <span className="sr-only">{formatarPrecoServico(servico, idioma, moeda)}</span>}
      {prefixo && (
        <span aria-hidden={curto ? true : undefined} className={curto ? "ts-preco-de" : "ts-preco-texto"}>
          {prefixo}
        </span>
      )}
      {curto && <span aria-hidden className="ts-preco-valor">{curto}</span>}
    </p>
  );
}

/** Legenda do portfólio: título, medida e lugar do corpo. */
export function Legenda({ cena, i }: { cena: Cena; i: number }) {
  const item = cena.data.secoes.portfolio?.itens?.[i];
  if (!item) return null;
  const slot = `secoes.portfolio.itens.${i}`;
  return (
    <div className="ts-legenda">
      <h3 data-demo-slot={`${slot}.titulo`}>{item.titulo}</h3>
      {(item.subtitulo || item.detalhe) && (
        <p>
          {item.detalhe && <span data-demo-slot={`${slot}.detalhe`}>{item.detalhe}</span>}
          {item.detalhe && item.subtitulo && ", "}
          {item.subtitulo && <span data-demo-slot={`${slot}.subtitulo`}>{item.subtitulo}</span>}
        </p>
      )}
      {item.texto && <p data-demo-slot={`${slot}.texto`}>{item.texto}</p>}
    </div>
  );
}

/** Título e texto de um item de lista (processo, cuidados). */
export function Item({ cena, secao, i }: { cena: Cena; secao: string; i: number }) {
  const item = cena.data.secoes[secao]!.itens![i];
  const slot = `secoes.${secao}.itens.${i}`;
  return (
    <>
      <h3 data-demo-slot={`${slot}.titulo`}>{item.titulo}</h3>
      {item.texto && <p data-demo-slot={`${slot}.texto`}>{item.texto}</p>}
    </>
  );
}

/** Parágrafos do `sobre`; cada linha em branco do editor abre um `<p>`. */
export function Texto({ cena, id }: { cena: Cena; id: string }) {
  const texto = cena.data.secoes[id]?.texto;
  if (!texto) return null;
  return (
    <div data-demo-slot={`secoes.${id}.texto`} className="ts-texto">
      {texto
        .split(/\n+/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}

/** Lista só de palavras (estilos do `sobre`, faixa). */
export function Palavras({ cena, id }: { cena: Cena; id: string }) {
  const itens = cena.data.secoes[id]?.itens ?? [];
  if (itens.length === 0) return null;
  return (
    <ul className="ts-palavras">
      {itens.map((item, i) => (
        <li key={i} data-demo-slot={`secoes.${id}.itens.${i}.titulo`}>
          {item.titulo}
        </li>
      ))}
    </ul>
  );
}

/** Só existe quando há depoimento cadastrado. */
export function Depoimentos({ cena }: { cena: Cena }) {
  const { data, m } = cena;
  if (data.depoimentos.length === 0) return null;
  return (
    <section id="depoimentos" className="ts-secao ts-depoimentos">
      <div className="ts-caixa">
        <Cabeca cena={cena} id="depoimentos" />
        <ul className="ts-falas">
          {data.depoimentos.map((d, i) => (
            <li key={i}>
              <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{d.texto}</blockquote>
              <p>
                <cite data-demo-slot={`depoimentos.${i}.autor`}>{d.autor}</cite>
                {d.contexto && <span data-demo-slot={`depoimentos.${i}.contexto`}>{d.contexto}</span>}
                {d.nota !== undefined && <span>{m.avaliacaoEstrelas(d.nota)}</span>}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Dados({ cena }: { cena: Cena }) {
  if (cena.dados.length === 0) return null;
  return (
    <dl className="ts-dados">
      {cena.dados.map((d) => (
        <div key={d.slot}>
          <dt>{d.rotulo}</dt>
          <dd>
            {d.href ? (
              <a href={d.href} data-demo-slot={d.slot}>
                {d.valor}
              </a>
            ) : (
              <span data-demo-slot={d.slot}>{d.valor}</span>
            )}
            {d.slot === "endereco" && (
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(d.valor)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ts-mapa"
              >
                {cena.m.abrirNoMaps}
              </a>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Rodape({ cena }: { cena: Cena }) {
  return (
    <footer className="ts-rodape">
      <p>
        © {new Date().getFullYear()} {cena.nome}
      </p>
    </footer>
  );
}

/**
 * O que as quatro folhas têm em comum: reset, caixa, corpo do nome e foto.
 * Nenhuma cor e nenhuma composição. Nada nasce escondido, e todo movimento
 * para com `data-d-anim="nenhuma"` ou prefers-reduced-motion.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.ts { position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.5; --borda: clamp(1.15rem, 4.5vw, 3rem); }
.ts :is(h1, h2, h3, p, ul, ol, dl, dd, blockquote) { margin: 0; padding: 0; }
.ts :is(ul, ol) { list-style: none; }
.ts :is(h1, h2, h3) { font-family: var(--d-display); font-weight: var(--peso, 400); }
.ts :is(h2, h3, p, dd, li, blockquote) { overflow-wrap: break-word; }
.ts[data-ts-fonte="editor"] :is(h2, h3) { overflow-wrap: anywhere; hyphens: auto; }
.ts[data-ts-fonte="editor"] :is(.ts-titulo, h3, .ts-preco-valor) { zoom: .76; }
.ts[data-ts-fonte="editor"] :is(.ts-cabe, .xi-cartaz) h3 { zoom: 1; }
.ts cite { font-style: normal; }
.ts a { color: inherit; text-decoration: none; }
.ts :is(a, summary):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.ts section[id] { scroll-margin-top: 3.5rem; }
.ts .ts-caixa { width: min(100% - 2 * var(--borda), 78rem); margin-inline: auto; }
.ts .ts-secao { position: relative; padding-block: var(--d-sec-y); }
.ts .ts-cabeca[data-alinha="centro"] { text-align: center; margin-inline: auto; }
.ts .ts-titulo { text-wrap: balance; }
.ts .ts-lide, .ts .ts-texto p { text-wrap: pretty; }
.ts .ts-texto p + p { margin-top: .9em; }
.ts .ts-foto { display: block; width: 100%; height: 100%; object-fit: cover; }

.ts .ts-cabe { container-type: inline-size; min-width: 0; }
.ts .ts-cabe h3 { font-size: min(var(--corpo), 100cqw / var(--larga)); }
.ts .ts-nome { container-type: inline-size; width: 100%; }
.ts .d-wordmark { position: relative; display: block; font-family: var(--d-hero-font); font-size: min(var(--teto) * var(--d-hero-escala), 100cqw / var(--larga) * min(var(--d-hero-escala), 1)); line-height: var(--entrelinha, .95); letter-spacing: var(--d-hero-espaco); }
.ts .d-wordmark-text { display: inline-block; max-width: 100%; white-space: pre-line; overflow-wrap: anywhere; color: var(--tinta); }
.ts[data-ts-alinha="esquerda"] :is(.ts-nome, .ts-convite) { text-align: left; }
.ts[data-ts-alinha="centro"] :is(.ts-nome, .ts-convite) { text-align: center; }
.ts[data-ts-alinha="direita"] :is(.ts-nome, .ts-convite) { text-align: right; }

.ts .ts-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3.25rem; padding: .7rem 1.5rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.ts[data-d-hover="brilho"] .ts-botao:hover { filter: brightness(1.12); }
.ts[data-d-hover="lift"] .ts-botao:hover { transform: translateY(-3px); }
.ts[data-d-hover="zoom"] .ts-botao:hover { transform: scale(1.03); }
.ts[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .ts-botao:active { transform: scale(.97); }
@keyframes ts-pulso { 40% { transform: scale(1.05); } }
.ts[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .ts-botao:active { animation: ts-pulso 280ms ease; }

.ts .ts-topo { position: sticky; top: 0; z-index: 40; display: flex; align-items: center; justify-content: space-between; gap: 1rem; height: 3.5rem; padding-inline: var(--borda); }
.ts .ts-topo-nome { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--d-display); font-weight: var(--peso, 400); font-size: 1.35rem; line-height: 1.5; }
.ts .ts-menu { position: relative; flex: none; }
.ts .ts-menu summary { display: flex; align-items: center; min-height: 2.75rem; padding-inline: .9rem; margin-right: -.9rem; font-weight: 700; cursor: pointer; list-style: none; }
.ts .ts-menu summary::-webkit-details-marker { display: none; }
.ts .ts-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, calc(100vw - 2 * var(--borda))); }
.ts .ts-menu nav a { padding: .75rem 1.1rem; }

.ts .ts-dados dd { overflow-wrap: anywhere; }
.ts .ts-dados dd > span { white-space: pre-line; }
.ts .ts-dados dd > a:not(.ts-mapa) { display: inline-block; padding-block: .15rem; }
.ts .ts-mapa { display: block; width: fit-content; margin-top: .2rem; text-decoration: underline; text-underline-offset: .2em; }
.ts .ts-preco { line-height: 1.05; }
.ts .ts-preco-de { display: block; }
.ts .ts-preco-valor { white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .ts *, .ts *::before, .ts *::after { animation: none !important; transition: none !important; } }
.ts[data-d-anim="nenhuma"] *, .ts[data-d-anim="nenhuma"] *::before, .ts[data-d-anim="nenhuma"] *::after { animation: none !important; transition: none !important; }
`;
