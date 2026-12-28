import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { atributosDoAcabamento, marcasDasSecoes, medidasDoNome } from "@/lib/demos/composicao";
import { contrasteWcag } from "@/lib/demos/contraste";
import { destaqueDeTexto } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio, quebrarTitulo } from "@/lib/demos/montar";
import type { Densidade, DemoItem, SkinProps } from "@/lib/demos/types";

import { ADVOCACIA_ACABAMENTO_CSS } from "./acabamento";
import { ADVOCACIA_COMPOSICAO_CSS, atributosDaComposicao } from "./composicao";
import { ADVOCACIA_FORMATOS } from "./formatos";
import { GRAVURAS, type Gravura } from "./gravuras";
import { LedEdges } from "./interactive/LedEdges";
import { LinhaDoTempo } from "./interactive/LinhaDoTempo";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { ADVOCACIA_SECOES } from "./secoes";
import { ADVOCACIA_COMPOSICAO_PADRAO } from "./themes";

/**
 * Skin "Advocacia Acervo" — conversão do material bruto
 * (skins-raw/advocacia, artboard do Claude Design): papel, gravura em metal
 * e a linha do tempo com lacres que carimbam conforme a rolagem.
 *
 * Componente PURO: todo texto vem de `data`, toda cor/fonte de `theme`. O
 * desenho de cada seção sai de `theme.advocacia` como atributos `data-ad-*`
 * lidos por ./composicao.ts — um caminho de render só para as variantes.
 *
 * O que a skin NUNCA desenha, mesmo que o dado exista: preço de serviço
 * (Provimento 205/2021) e depoimento. E o que some inteiro sem o dado:
 * registro profissional, cada linha de contato e os botões de agendamento.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "3.75rem",
  confortavel: "5.25rem",
  arejada: "7rem",
};

/** O itálico verdadeiro da família de título de cada personalidade (rótulo em itálico). */
const ITALICOS: Record<string, string> = {
  acervo: "var(--font-ad-bodoni-italico), var(--font-demo-bodoni-livro), Georgia, serif",
  beca: "var(--font-ad-bodoni-italico), var(--font-demo-bodoni-livro), Georgia, serif",
  cartorio: "var(--font-ad-source-italico), var(--font-demo-source-sans), system-ui, sans-serif",
};

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const romano = (i: number) => ROMANOS[i] ?? String(i + 1);
const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Quebra do nome em até duas linhas, sem deixar "&"/"e" pendurado no fim da primeira. */
function linhasDoNome(nome: string): string[] {
  return quebrarTitulo(nome)
    .replace(/ (&|e)\n/, "\n$1 ")
    .split("\n");
}

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). */
function canalDeAgendamento(data: SkinProps["data"], mensagem: string): string | undefined {
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  if (digitos) return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
  const telefone = (data.telefone ?? "").replace(/[^\d+]/g, "");
  return telefone ? `tel:${telefone}` : undefined;
}

/** Botão que promete WhatsApp só diz isso quando é WhatsApp. */
function Agendar({ href, texto, slot, agenda }: { href?: string; texto?: string; slot: string; agenda?: SkinProps["agenda"] }) {
  if (!href || !texto) return null;
  const externo = href.startsWith("https:");
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className="ad-botao"
      {...(externo && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

function Acervo({ nome, tom, className = "" }: { nome: Gravura; tom: "escura" | "clara"; className?: string }) {
  const { largura, altura } = GRAVURAS[nome];
  return (
    <ImagemDemo
      src={`/demos/advocacia/acervo/${nome}-${tom}.webp`}
      alt=""
      width={largura}
      height={altura}
      className={`ad-gravura ${className}`}
    />
  );
}

/**
 * Slot de imagem. Enquanto o arquivo é o PADRÃO da skin (placeholder ou foto
 * de produção), desenha a gravura no tom da variante — o arquivo do slot é
 * o mesmo nas quatro por contrato, então quem muda de tom é o desenho.
 * Qualquer outra imagem é foto do operador e entra emoldurada.
 */
function SlotImagem({
  slot,
  gravura,
  data,
  tom,
  eager,
}: {
  slot: "hero" | "escritorio";
  gravura: Gravura;
  data: SkinProps["data"];
  tom: "escura" | "clara";
  eager?: boolean;
}) {
  const src = data.imagens[slot];
  if (!src) return null;
  const padrao = src.startsWith("/demos/advocacia/");
  const { largura, altura } = GRAVURAS[gravura];
  return (
    <figure className={`ad-slot ad-slot-${slot}`} data-ad-foto={padrao ? undefined : ""}>
      <ImagemDemo
        src={padrao ? `/demos/advocacia/acervo/${gravura}-${tom}.webp` : src}
        alt={data.imagensAlt?.[slot] ?? ""}
        width={largura}
        height={altura}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
        className={padrao ? "ad-gravura" : "ad-foto"}
      />
    </figure>
  );
}

function Paragrafos({ texto, slot, className }: { texto?: string; slot: string; className?: string }) {
  if (!texto) return null;
  return (
    <div data-demo-slot={slot} className={className}>
      {texto.split(/\n\s*\n/).map((paragrafo, i) => (
        <p key={i}>{paragrafo}</p>
      ))}
    </div>
  );
}

export function AdvocaciaAcervo({ data, theme, idioma, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const composicao = theme.advocacia ?? ADVOCACIA_COMPOSICAO_PADRAO;
  const { tom } = composicao;
  const s = data.secoes;

  // Tamanho do nome: a palavra mais longa nunca passa da coluna, e nome
  // comprido desce de corpo antes de virar seis linhas.
  const maiorPalavra = Math.max(3, ...data.nome.split(/\s+/).map((p) => p.length));
  const porte = data.nome.length <= 12 ? "curto" : data.nome.length <= 30 ? "medio" : "longo";

  const vars = {
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    "--d-accent-texto": destaqueDeTexto(theme),
    "--d-accent-ink": paleta.destaqueInk,
    "--d-accent-2": paleta.acentoSecundario,
    "--d-accent-3": paleta.acentoTerciario,
    "--d-text": paleta.texto,
    "--d-muted": paleta.textoSuave,
    "--d-border": paleta.borda,
    "--d-radius": theme.raio,
    "--d-display": fontes.display,
    "--d-corpo": fontes.corpo,
    "--d-mono": fontes.mono,
    "--d-hero-font": heroTitulo.fonte || fontes.display,
    "--d-hero-escala": heroTitulo.escala,
    "--d-hero-espaco": `${heroTitulo.espacamento}em`,
    "--d-sec-y": SECTION_PAD[theme.densidade],
    "--ad-palavra": maiorPalavra,
    ...(theme.composicao && {
      // O acento secundário foi calibrado para a faixa da Acervo; nas outras
      // paletas ele some no fundo invertido.
      ...(contrasteWcag(paleta.acentoSecundario, paleta.texto) < 4.5 && {
        "--ad-faixa-rotulo": "color-mix(in srgb, var(--d-bg) 74%, var(--d-text))",
      }),
      "--ad-italico": ITALICOS[theme.id],
    }),
    ...medidasDoNome(theme.composicao, data.nome),
  } as CSSProperties;

  const agendar = canalDeAgendamento(data, m.consultaMensagem(data.nome));
  const visiveis = secoesVisiveis(ADVOCACIA_SECOES, data);
  const marcas = marcasDasSecoes(ADVOCACIA_FORMATOS, theme.composicao, visiveis);
  const numeroDe = new Map(visiveis.filter((id) => id !== "hero").map((id, i) => [id, doisDigitos(i + 1)]));

  const animado = (id: string) => theme.animacao !== "nenhuma" && secaoAnimada(data, id);
  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || id === "metodo" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" ? "fade" : "padrao";
  };

  // "Advocacia" sob "Fulano Advocacia" seria a mesma palavra duas vezes.
  const rotuloHero =
    s.hero?.rotulo && !data.nome.toLocaleLowerCase().includes(s.hero.rotulo.toLocaleLowerCase())
      ? s.hero.rotulo
      : undefined;
  const apoio = linhaDeApoio(s.hero?.titulo, data.nome);

  const dados: { slot: string; rotulo: string; valor: string; href?: string }[] = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.telefone && {
      slot: "telefone",
      rotulo: m.telefone,
      valor: data.telefone,
      href: `tel:${data.telefone.replace(/[^\d+]/g, "")}`,
    },
    data.instagram && {
      slot: "instagram",
      rotulo: "Instagram",
      valor: data.instagram,
      href: `https://instagram.com/${data.instagram.trim().replace(/^@/, "")}`,
    },
    data.registroProfissional && {
      slot: "registroProfissional",
      rotulo: m.registroProfissional,
      valor: data.registroProfissional,
    },
  ].filter((d): d is { slot: string; rotulo: string; valor: string; href?: string } => Boolean(d));

  const lista = (itens: typeof dados) =>
    itens.map((d) => (
      <div key={d.slot} className="ad-dado" data-ad-dado={d.slot}>
        <dt>{d.rotulo}</dt>
        <dd data-demo-slot={d.slot}>{d.href ? <a href={d.href}>{d.valor}</a> : d.valor}</dd>
      </div>
    ));

  /** "01 — Áreas de atuação" + título; o número segue a ordem VISÍVEL. */
  const cabeca = (id: string) => (
    <div className="ad-cabeca">
      {s[id]?.rotulo && (
        <p className="ad-rotulo">
          {theme.composicao?.acabamento.rotulo ? (
            <span aria-hidden="true" className="ad-rotulo-n">
              {numeroDe.get(id)}
            </span>
          ) : (
            <span aria-hidden="true">{numeroDe.get(id)} — </span>
          )}
          <span data-demo-slot={`secoes.${id}.rotulo`}>{s[id].rotulo}</span>
        </p>
      )}
      {s[id]?.titulo && (
        <h2 data-demo-slot={`secoes.${id}.titulo`} className="ad-titulo">
          {s[id].titulo}
        </h2>
      )}
    </div>
  );

  const textoItem = (secao: string, i: number, item: DemoItem) =>
    item.texto && <p data-demo-slot={`secoes.${secao}.itens.${i}.texto`}>{item.texto}</p>;

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="ad-hero">
        <div className="ad-caixa ad-hero-grade">
          <div className="ad-hero-texto">
            {data.cidade && (
              <p data-demo-slot="cidade" className="ad-rotulo ad-hero-cidade">
                {data.cidade}
              </p>
            )}
            <h1 data-demo-slot="nome" data-ad-porte={porte} className="ad-hero-nome">
              {linhasDoNome(data.nome)
                .map((linha, i, linhas) => (
                  <span key={i} className="ad-hero-linha">
                    <span style={{ animationDelay: `${[0.05, 0.16, 0.28][i] ?? 0.28}s` }}>
                      {linha}
                      {i < linhas.length - 1 ? " " : ""}
                    </span>
                  </span>
                ))}
            </h1>
            {rotuloHero && (
              <p data-demo-slot="secoes.hero.rotulo" className="ad-hero-rotulo">
                {rotuloHero}
              </p>
            )}
            {apoio && (
              <p data-demo-slot="secoes.hero.titulo" className="ad-hero-apoio">
                {apoio}
              </p>
            )}
            {s.hero?.texto && (
              <p data-demo-slot="secoes.hero.texto" className="ad-hero-p">
                {s.hero.texto}
              </p>
            )}
            {(agendar || data.registroProfissional) && (
              <div className="ad-hero-acao">
                <Agendar agenda={agenda} href={agendar} texto={s.hero?.cta} slot="secoes.hero.cta" />
                {data.registroProfissional && (
                  <p data-demo-slot="registroProfissional" className="ad-hero-registro">
                    {data.registroProfissional}
                  </p>
                )}
              </div>
            )}
          </div>
          <SlotImagem slot="hero" gravura="themis" data={data} tom={tom} eager />
          {composicao.abertura === "ficha" && (
            // As áreas estão sempre lá: a ficha nunca fica vazia, mesmo para
            // o lead que só tem nome e telefone.
            <dl className="ad-ficha">
              {data.servicos.length > 0 && (
                <div className="ad-dado ad-ficha-areas">
                  <dt>{s.areas?.rotulo || m.navegue}</dt>
                  <dd>{data.servicos.map((servico) => servico.nome).join(", ")}</dd>
                </div>
              )}
              {lista(dados)}
            </dl>
          )}
        </div>
      </section>
    ),

    areas: () =>
      s.areas && (
        <section id="areas" className="ad-secao ad-areas">
          <div className="ad-caixa">
            {composicao.areas === "grade" && <Acervo nome="colunas" tom={tom} className="ad-colunas" />}
            {cabeca("areas")}
            {s.areas.texto && (
              <p data-demo-slot="secoes.areas.texto" className="ad-lide">
                {s.areas.texto}
              </p>
            )}
            <ul className="ad-areas-lista">
              {data.servicos.map((servico, i) => (
                <li key={i} className="ad-area">
                  <span className="ad-area-marca" aria-hidden="true">
                    <span className="ad-balanca" />
                    <span className="ad-area-numero">{romano(i)}</span>
                  </span>
                  <h3 data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</h3>
                  {servico.descricao && <p data-demo-slot={`servicos.${i}.descricao`}>{servico.descricao}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    escritorio: () =>
      s.escritorio && (
        <section id="escritorio" className="ad-secao ad-escritorio">
          <div className="ad-caixa ad-escritorio-grade">
            <div className="ad-escritorio-texto">
              {cabeca("escritorio")}
              <Paragrafos texto={s.escritorio.texto} slot="secoes.escritorio.texto" className="ad-corrido" />
            </div>
            <div className="ad-escritorio-lado">
              <SlotImagem slot="escritorio" gravura="pena" data={data} tom={tom} />
              {(s.escritorio.itens?.length ?? 0) > 0 && (
                <ul className="ad-responsaveis">
                  {s.escritorio.itens!.map((item, i) => (
                    <li key={i}>
                      {item.subtitulo && (
                        <p data-demo-slot={`secoes.escritorio.itens.${i}.subtitulo`} className="ad-rotulo">
                          {item.subtitulo}
                        </p>
                      )}
                      <h3 data-demo-slot={`secoes.escritorio.itens.${i}.titulo`}>{item.titulo}</h3>
                      {textoItem("escritorio", i, item)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      ),

    metodo: () =>
      s.metodo && (
        <section id="metodo" className="ad-secao ad-metodo">
          <div className="ad-caixa">
            {cabeca("metodo")}
            {s.metodo.texto && (
              <p data-demo-slot="secoes.metodo.texto" className="ad-lide">
                {s.metodo.texto}
              </p>
            )}
            <LinhaDoTempo ativa={animado("metodo")}>
              <ol className="ad-etapas">
                {(s.metodo.itens ?? []).map((item, i) => (
                  <li key={i} data-etapa="" className="ad-etapa">
                    <Acervo nome="lacre" tom={tom} className="ad-lacre" />
                    <div className="ad-etapa-texto">
                      <span className="ad-etapa-numero" aria-hidden="true">
                        {doisDigitos(i + 1)}
                      </span>
                      <h3 data-demo-slot={`secoes.metodo.itens.${i}.titulo`}>{item.titulo}</h3>
                      {textoItem("metodo", i, item)}
                    </div>
                  </li>
                ))}
              </ol>
            </LinhaDoTempo>
          </div>
        </section>
      ),

    // Títulos sem data e sem link: a página de cada artigo não existe.
    artigos: () =>
      s.artigos && (
        <section id="artigos" className="ad-secao ad-artigos">
          <div className="ad-caixa">
            <div className="ad-artigos-topo">
              <div>
                {cabeca("artigos")}
                {s.artigos.texto && (
                  <p data-demo-slot="secoes.artigos.texto" className="ad-lide">
                    {s.artigos.texto}
                  </p>
                )}
              </div>
              {(composicao.artigos === "faixa" || composicao.artigos === "estante") && (
                // A faixa inverte o fundo da seção, então a gravura inverte junto:
                // sobre papel claro a faixa é escura, sobre paleta escura é clara.
                <Acervo
                  nome="codigos"
                  tom={composicao.artigos === "faixa" ? (tom === "escura" ? "clara" : "escura") : tom}
                  className="ad-codigos"
                />
              )}
            </div>
            <ul className="ad-artigos-lista">
              {(s.artigos.itens ?? []).map((item, i) => (
                <li key={i}>
                  <span className="ad-artigo-numero" aria-hidden="true">
                    {doisDigitos(i + 1)}
                  </span>
                  <h3 data-demo-slot={`secoes.artigos.itens.${i}.titulo`}>{item.titulo}</h3>
                  {textoItem("artigos", i, item)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    duvidas: () => {
      if (!s.duvidas) return null;
      const abertas = composicao.duvidas === "aberta" || composicao.duvidas === "colunas";
      return (
        <section id="duvidas" className="ad-secao ad-duvidas">
          <div className="ad-caixa ad-duvidas-grade">
            {cabeca("duvidas")}
            <div className="ad-duvidas-lista">
              {(s.duvidas.itens ?? []).map((item, i) => {
                const pergunta = (
                  <h3 data-demo-slot={`secoes.duvidas.itens.${i}.titulo`}>{item.titulo}</h3>
                );
                return abertas ? (
                  <div key={i} className="ad-duvida">
                    {pergunta}
                    {textoItem("duvidas", i, item)}
                  </div>
                ) : (
                  // `name` comum: o navegador mantém uma aberta por vez, sem script.
                  <details key={i} name="ad-duvidas" open={i === 0} className="ad-duvida">
                    <summary>
                      <span className="ad-duvida-numero" aria-hidden="true">
                        {doisDigitos(i + 1)}
                      </span>
                      {pergunta}
                      <span className="ad-duvida-sinal" aria-hidden="true" />
                    </summary>
                    {textoItem("duvidas", i, item)}
                  </details>
                );
              })}
            </div>
          </div>
        </section>
      );
    },

    contato: () =>
      s.contato && (
        <section id="contato" className="ad-secao ad-contato">
          <div className="ad-caixa ad-contato-grade">
            {composicao.contato === "cartao" && <Acervo nome="louros" tom={tom} className="ad-louros" />}
            <div className="ad-contato-chamada">
              {cabeca("contato")}
              {s.contato.texto && (
                <p data-demo-slot="secoes.contato.texto" className="ad-lide">
                  {s.contato.texto}
                </p>
              )}
              <Agendar
                agenda={agenda}
                href={agendar}
                texto={agendar?.startsWith("https:") ? s.contato.cta : s.hero?.cta}
                slot={agendar?.startsWith("https:") ? "secoes.contato.cta" : "secoes.hero.cta"}
              />
            </div>
            {dados.length > 0 && <dl className="ad-dados">{lista(dados)}</dl>}
          </div>
        </section>
      ),
  };

  const links = visiveis
    .filter((id) => id !== "hero" && s[id]?.rotulo)
    .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }));

  return (
    <div
      style={vars}
      {...atributosDaComposicao(composicao)}
      {...atributosDoAcabamento(theme.composicao, data.nome)}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      data-ad-alinha={heroTitulo.alinhamento}
      className="ad"
    >
      <style>{ADVOCACIA_COMPOSICAO_CSS + (theme.composicao ? ADVOCACIA_ACABAMENTO_CSS : "")}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <Nav nome={data.nome} rotulo={rotuloHero} links={links} menuTexto={m.menu} />
      <main>
        {visiveis.map((id) => {
          const tipo = revealDe(id);
          return (
            <SecaoMarcada key={id} id={id} animada={secaoAnimada(data, id)} marcas={marcas[id]}>
              {tipo === null ? (
                secoes[id]?.()
              ) : (
                <SectionReveal animacao={theme.animacao} tipo={tipo}>
                  {secoes[id]?.()}
                </SectionReveal>
              )}
            </SecaoMarcada>
          );
        })}
      </main>
      <footer className="ad-rodape">
        <div className="ad-caixa">
          {composicao.contato === "dupla" && <Acervo nome="louros" tom={tom} className="ad-louros" />}
          <p className="ad-rodape-nome">{data.nome}</p>
          {data.slogan && <p data-demo-slot="slogan">{data.slogan}</p>}
          <p className="ad-rodape-aviso">{m.caraterInformativo}</p>
          <p className="ad-rodape-aviso">
            © {new Date().getFullYear()} {data.nome}
          </p>
        </div>
      </footer>
    </div>
  );
}
