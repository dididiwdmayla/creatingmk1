import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { destaqueDeTexto, folhaNaCor } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoItem, DemoServico, Densidade, SkinProps } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";

import { ESTETICA_A_VISTA } from "./aVista";
import { ESTETICA_DESENHOS } from "./desenhos";
import { CanvasPauta } from "./interactive/CanvasPauta";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { ESTETICA_SECOES } from "./secoes";

/**
 * Skin "Estética Estúdio Nove": conversão do material bruto (clinicabeleza),
 * um site de estética e unhas que diz o que o procedimento inclui, quando
 * adiar e o que fazer depois.
 *
 * Componente PURO e com um só caminho de render: a marcação é a mesma nas
 * quatro variantes e `theme.estetica.desenho` escolhe a folha de estilo
 * (./desenhos/). Só a folha ativa vai para o HTML.
 *
 * O que some inteiro sem o dado: cada linha de contato, o registro
 * profissional e todo botão de agendamento. O que nunca some: a
 * contraindicação e o cuidado posterior de cada serviço.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.25rem, 7vw, 6rem)",
  confortavel: "clamp(2.9rem, 9vw, 8.5rem)",
  arejada: "clamp(3.75rem, 11vw, 10.5rem)",
};

/** Largura/altura intrínsecas do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1200, 675],
  protocolo: [1200, 675],
  "unhas-1": [800, 800],
  "unhas-2": [800, 800],
  "galeria-1": [800, 800],
  "galeria-6": [1400, 1400],
  "equipe-1": [800, 1000],
  "equipe-2": [800, 1000],
};
const RETRATO = [1120, 1400] as const;

/** Quantos itens de `unhas` são materiais com foto; o resto são fatos curtos. */
const MATERIAIS = 2;
/** Pontas do leque decorativo da variante `leque`. */
const PONTAS = 9;

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). */
function canalDeAgendamento(data: SkinProps["data"], mensagem: string): string | undefined {
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  if (digitos) return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
  return telefoneHref(data.telefone);
}

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

function Agendar({ href, texto, slot, agenda }: { href?: string; texto?: string; slot: string; agenda?: SkinProps["agenda"] }) {
  if (!href || !texto) return null;
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className="es-botao"
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

type Desenho = NonNullable<SkinProps["theme"]["estetica"]>["desenho"];

/** Largura da caixa de cada foto, para o navegador escolher a versão (ver ImagemDemo). */
function larguraDoQuadro(slot: string, desenho: Desenho): string {
  if (slot.startsWith("galeria")) {
    return desenho === "pauta" ? "(max-width: 639px) 45vw, (max-width: 1023px) 246px, 32vw" : "(max-width: 639px) 45vw, 246px";
  }
  if (slot.startsWith("unhas")) return "(max-width: 1023px) 46vw, 45vw";
  if (slot === "hero" && desenho === "leque") return "205px";
  if (slot === "protocolo" && desenho === "azulejo") return "90vw";
  return "(max-width: 1023px) 92vw, 43vw";
}

/**
 * Slot de imagem. O arquivo padrão é um recorte com fundo transparente e
 * entra inteiro sobre a superfície da variante; upload do operador é foto e
 * preenche o quadro.
 */
function Quadro({
  slot,
  data,
  desenho,
  eager,
  children,
}: {
  slot: string;
  data: SkinProps["data"];
  desenho: Desenho;
  eager?: boolean;
  children?: ReactNode;
}) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? RETRATO;
  return (
    <div className="es-quadro" data-es-foto={src.startsWith("/demos/estetica/") ? undefined : ""}>
      <ImagemDemo
        src={src}
        alt={data.imagensAlt?.[slot] ?? ""}
        width={largura}
        height={altura}
        sizes={larguraDoQuadro(slot, desenho)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
      {children}
    </div>
  );
}

/** Uma linha por parágrafo; "Contraindicação: ..." ganha o rótulo em destaque, em qualquer idioma. */
function Descricao({ texto, slot }: { texto: string; slot: string }) {
  return (
    <div data-demo-slot={slot} className="es-descricao">
      {texto
        .split("\n")
        .filter((linha) => linha.trim())
        .map((linha, i) => {
          const rotulo = i > 0 ? /^([^:.]{3,28}):\s+/.exec(linha) : null;
          return rotulo ? (
            <p key={i} className="es-cuidado">
              <strong>{rotulo[1]}:</strong> {linha.slice(rotulo[0].length)}
            </p>
          ) : (
            <p key={i}>{linha}</p>
          );
        })}
    </div>
  );
}

/**
 * O nome em peças (variante `azulejo`): cada palavra é um bloco de N peças e
 * a fonte monoespaçada põe uma letra em cada. A palavra continua inteira no
 * texto; `--a` é a peça em que ela começa, para o assentamento seguir a fila.
 */
function Pecas({ nome }: { nome: string }) {
  const palavras = nome.split(/\s+/);
  // Nome longo assenta mais rápido: a parede inteira fecha em menos de 1 s,
  // para nenhum print de prospecção sair com o nome pela metade.
  const passo = `${Math.min(55, Math.round(800 / palavras.join("").length))}ms`;
  return palavras.map((palavra, i) => {
    const antes = palavras.slice(0, i).join("").length;
    return (
      <span key={i}>
        {i > 0 && " "}
        <span className="es-palavra" style={{ "--n": palavra.length, "--a": antes, "--passo": passo } as CSSProperties}>
          {palavra}
        </span>
      </span>
    );
  });
}

/** Serviços por categoria, na ordem em que aparecem; guarda o índice original do slot. */
function porFamilia(servicos: DemoServico[]) {
  const familias = new Map<string, { servico: DemoServico; i: number }[]>();
  servicos.forEach((servico, i) => {
    const chave = servico.categoria?.trim() ?? "";
    familias.set(chave, [...(familias.get(chave) ?? []), { servico, i }]);
  });
  return [...familias].map(([nome, itens]) => ({ nome, itens }));
}

export function EsteticaEstudioNove({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const desenho = theme.estetica?.desenho ?? "pauta";
  const s = data.secoes;

  // Tamanho do nome: a palavra mais longa nunca passa da coluna, e nome
  // comprido desce de corpo antes de virar seis linhas.
  const nome = data.nome.trim();
  const maiorPalavra = Math.max(3, ...nome.split(/\s+/).map((p) => p.length));
  const porte = nome.length <= 12 ? "curto" : nome.length <= 30 ? "medio" : "longo";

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
    "--es-palavra": maiorPalavra,
  } as CSSProperties;

  const agendar = canalDeAgendamento(data, m.horarioMensagem(nome));
  const visiveis = secoesVisiveis(ESTETICA_SECOES, data);
  const numeroDe = new Map(visiveis.filter((id) => id !== "hero").map((id, i) => [id, doisDigitos(i + 1)]));

  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" ? "fade" : "padrao";
  };

  const apoio = linhaDeApoio(s.hero?.titulo, nome);

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.telefone && { slot: "telefone", rotulo: m.telefone, valor: data.telefone, href: telefoneHref(data.telefone) },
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

  // Rótulo de seção acima do título é traço do material bruto e só existe na
  // `pauta`; nas outras ele aparece como link do menu.
  const comRotulo = desenho === "pauta";

  const cabeca = (id: string) => (
    <div className="es-cabeca">
      <div>
        {comRotulo && s[id]?.rotulo && (
          <p className="es-rotulo">
            <span aria-hidden="true">{numeroDe.get(id)} / </span>
            <span data-demo-slot={`secoes.${id}.rotulo`}>{s[id].rotulo}</span>
          </p>
        )}
        {s[id]?.titulo && (
          <h2 data-demo-slot={`secoes.${id}.titulo`} className="es-titulo">
            {s[id].titulo}
          </h2>
        )}
      </div>
      {s[id]?.texto && (
        <p data-demo-slot={`secoes.${id}.texto`} className="es-lide">
          {s[id].texto}
        </p>
      )}
    </div>
  );

  /** Título, subtítulo e texto de um item, na ordem comum às seções de lista. */
  const item = (secao: string, i: number, { titulo, subtitulo, texto }: DemoItem) => (
    <>
      {subtitulo && (
        <p data-demo-slot={`secoes.${secao}.itens.${i}.subtitulo`} className="es-item-sub">
          {subtitulo}
        </p>
      )}
      <h3 data-demo-slot={`secoes.${secao}.itens.${i}.titulo`}>{titulo}</h3>
      {texto && (
        <p data-demo-slot={`secoes.${secao}.itens.${i}.texto`} className="es-item-texto">
          {texto}
        </p>
      )}
    </>
  );

  const familias = porFamilia(data.servicos);

  const servicoCartao = ({ servico, i }: { servico: DemoServico; i: number }, Titulo: "h3" | "h4") => {
    const preco = formatarPrecoServico(servico, idioma, moeda);
    return (
      <li key={i} className="es-servico" style={{ "--i": i } as CSSProperties}>
        <div className="es-servico-topo">
          <span className="es-servico-numero" aria-hidden="true">
            {doisDigitos(i + 1)}
          </span>
          <Titulo data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</Titulo>
          {preco && (
            <p data-demo-slot={`servicos.${i}.preco`} className="es-preco">
              {preco}
            </p>
          )}
        </div>
        <div className="es-servico-corpo">
          {servico.descricao && <Descricao texto={servico.descricao} slot={`servicos.${i}.descricao`} />}
          {(servico.destaques?.length ?? 0) > 0 && (
            <ul className="es-chips">
              {servico.destaques!.map((destaque, j) => (
                <li key={j}>{destaque}</li>
              ))}
            </ul>
          )}
        </div>
      </li>
    );
  };

  /** Uma linha por família, com o menor preço dos próprios serviços: nunca diverge da lista completa. */
  const faixas = familias.flatMap(({ nome: familia, itens }) => {
    const comValor = itens.map(({ servico }) => servico).filter((x) => x.precoValor !== undefined);
    if (comValor.length === 0) return [];
    const menor = comValor.reduce((a, b) => (b.precoValor! < a.precoValor! ? b : a));
    return [{ familia: familia || s.servicos?.rotulo || "", preco: formatarPrecoServico(menor, idioma, moeda) }];
  });

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="es-hero">
        <div className="es-caixa es-hero-grade">
          <div className="es-hero-texto">
            <h1 data-demo-slot="nome" data-es-porte={porte} className="es-hero-nome">
              {desenho === "azulejo" ? <Pecas nome={nome} /> : <span>{nome}</span>}
            </h1>
            {s.hero?.rotulo && (
              <p data-demo-slot="secoes.hero.rotulo" className="es-hero-rotulo">
                {s.hero.rotulo}
              </p>
            )}
            {apoio && (
              <p data-demo-slot="secoes.hero.titulo" className="es-hero-apoio">
                {apoio}
              </p>
            )}
            {data.slogan && (
              <p data-demo-slot="slogan" className="es-hero-slogan">
                {data.slogan}
              </p>
            )}
            {s.hero?.texto && (
              <p data-demo-slot="secoes.hero.texto" className="es-hero-p">
                {s.hero.texto}
              </p>
            )}
            {agendar && (
              <div className="es-hero-acao">
                <Agendar agenda={agenda} href={agendar} texto={s.hero?.cta} slot="secoes.hero.cta" />
                {data.telefone && agendar.startsWith("https:") && (
                  <a href={telefoneHref(data.telefone)} className="es-botao es-botao-linha">
                    {data.telefone}
                  </a>
                )}
              </div>
            )}
            {data.cidade && (
              <p data-demo-slot="cidade" className="es-hero-cidade">
                {data.cidade}
              </p>
            )}
          </div>
          <div className="es-hero-figura">
            {desenho === "leque" && (
              <div className="es-leque" aria-hidden="true">
                {Array.from({ length: PONTAS }, (_, i) => (
                  <i key={i} style={{ "--p": i - (PONTAS - 1) / 2, "--i": i } as CSSProperties} />
                ))}
              </div>
            )}
            <Quadro slot="hero" data={data} desenho={desenho} eager>
              {desenho === "pauta" && (
                <CanvasPauta
                  animado={theme.animacao !== "nenhuma" && secaoAnimada(data, "hero")}
                  cores={`${paleta.borda}${paleta.destaque}${paleta.textoSuave}`}
                />
              )}
            </Quadro>
          </div>
        </div>
      </section>
    ),

    credenciais: () =>
      s.credenciais && (
        <section id="credenciais" className="es-secao es-credenciais">
          <div className="es-caixa">
            {cabeca("credenciais")}
            <ul className="es-credenciais-lista">
              {(s.credenciais.itens ?? []).map((it, i) => (
                <li key={i}>{item("credenciais", i, it)}</li>
              ))}
            </ul>
          </div>
        </section>
      ),

    // A lista COMPLETA: os nove serviços, com preço. `precos` só resume.
    servicos: () =>
      s.servicos && (
        <section id="servicos" className="es-secao es-servicos">
          <div className="es-caixa">
            {cabeca("servicos")}
            {familias.map(({ nome: familia, itens }, f) => (
              <div key={familia} className="es-familia" data-es-familia={f % 2}>
                {familia && <h3 className="es-familia-nome">{familia}</h3>}
                <ul className="es-servicos-lista" tabIndex={desenho === "leque" ? 0 : undefined}>
                  {itens.map((linha) => servicoCartao(linha, familia ? "h4" : "h3"))}
                </ul>
              </div>
            ))}
            <Agendar agenda={agenda} href={agendar} texto={s.servicos.cta} slot="secoes.servicos.cta" />
          </div>
        </section>
      ),

    unhas: () => {
      if (!s.unhas) return null;
      const itens = s.unhas.itens ?? [];
      return (
        <section id="unhas" className="es-secao es-unhas">
          <div className="es-caixa">
            {cabeca("unhas")}
            <ul className="es-materiais">
              {itens.slice(0, MATERIAIS).map((it, i) => (
                <li key={i}>
                  <Quadro slot={`unhas-${i + 1}`} data={data} desenho={desenho} />
                  <div>{item("unhas", i, it)}</div>
                </li>
              ))}
            </ul>
            {itens.length > MATERIAIS && (
              <ul className="es-fatos">
                {itens.slice(MATERIAIS).map((it, i) => (
                  <li key={i}>{item("unhas", i + MATERIAIS, it)}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      );
    },

    protocolo: () =>
      s.protocolo && (
        <section id="protocolo" className="es-secao es-protocolo">
          <div className="es-caixa">
            {cabeca("protocolo")}
            <div className="es-protocolo-corpo">
              <Quadro slot="protocolo" data={data} desenho={desenho} />
              <ol className="es-etapas">
                {(s.protocolo.itens ?? []).map((it, i) => (
                  <li key={i}>
                    <span className="es-etapa-numero" aria-hidden="true">
                      {comRotulo ? doisDigitos(i + 1) : i + 1}
                    </span>
                    <div>{item("protocolo", i, it)}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ),

    galeria: () =>
      s.galeria && (
        <section id="galeria" className="es-secao es-galeria">
          <div className="es-caixa">
            {cabeca("galeria")}
            <ul className="es-galeria-lista">
              {(s.galeria.itens ?? []).map((it, i) => (
                <li key={i}>
                  <Quadro slot={`galeria-${i + 1}`} data={data} desenho={desenho} />
                  <div>{item("galeria", i, it)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    equipe: () =>
      s.equipe && (
        <section id="equipe" className="es-secao es-equipe">
          <div className="es-caixa">
            {cabeca("equipe")}
            <ul className="es-equipe-lista">
              {(s.equipe.itens ?? []).map((it, i) => (
                <li key={i}>
                  <Quadro slot={`equipe-${i + 1}`} data={data} desenho={desenho} />
                  <div>{item("equipe", i, it)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    precos: () =>
      s.precos && (
        <section id="precos" className="es-secao es-precos">
          <div className="es-caixa">
            {cabeca("precos")}
            {faixas.length > 0 && (
              <dl className="es-faixas">
                {faixas.map((faixa) => (
                  <div key={faixa.familia}>
                    <dt>{faixa.familia}</dt>
                    <dd>{faixa.preco}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="es-fatores">
              {(s.precos.itens ?? []).map((it, i) => (
                <li key={i}>{item("precos", i, it)}</li>
              ))}
            </ul>
          </div>
        </section>
      ),

    duvidas: () =>
      s.duvidas && (
        <section id="duvidas" className="es-secao es-duvidas">
          <div className="es-caixa es-duvidas-grade">
            {cabeca("duvidas")}
            <div className="es-duvidas-lista">
              {(s.duvidas.itens ?? []).map((it, i) => (
                // `name` comum: o navegador mantém uma aberta por vez, sem script.
                <details key={i} name="es-duvidas" open={i === 0}>
                  <summary>
                    <h3 data-demo-slot={`secoes.duvidas.itens.${i}.titulo`}>{it.titulo}</h3>
                    <span className="es-duvida-sinal" aria-hidden="true" />
                  </summary>
                  {it.texto && <p data-demo-slot={`secoes.duvidas.itens.${i}.texto`}>{it.texto}</p>}
                </details>
              ))}
            </div>
          </div>
        </section>
      ),

    // Localização, contato e rodapé do original, numa seção só.
    contato: () =>
      s.contato && (
        <section id="contato" className="es-secao es-contato">
          <div className="es-caixa es-contato-grade">
            <div className="es-contato-chamada">
              {cabeca("contato")}
              <AgendaAVista
                agenda={agenda}
                href={agendar}
                slot={agendar?.startsWith("https:") ? "secoes.contato.cta" : "secoes.hero.cta"}
              />
              <Agendar
                agenda={agenda}
                href={agendar}
                texto={agendar?.startsWith("https:") ? s.contato.cta : s.hero?.cta}
                slot={agendar?.startsWith("https:") ? "secoes.contato.cta" : "secoes.hero.cta"}
              />
            </div>
            {dados.length > 0 && (
              <dl className="es-dados">
                {dados.map((d) => (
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
                          className="es-mapa"
                        >
                          {m.abrirNoMaps}
                        </a>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <footer className="es-rodape">
            <div className="es-caixa">
              <p className="es-rodape-nome">{nome}</p>
              <p>
                © {new Date().getFullYear()} {nome}
              </p>
            </div>
          </footer>
        </section>
      ),
  };

  const links = visiveis
    .filter((id) => id !== "hero" && s[id]?.rotulo)
    .map((id) => ({
      href: `#${id}`,
      label: s[id].rotulo!,
      ...(!comRotulo && { slot: `secoes.${id}.rotulo` }),
    }));

  return (
    <div
      style={vars}
      data-es-desenho={desenho}
      data-es-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="es"
    >
      <style>{folhaNaCor(ESTETICA_DESENHOS[desenho] + (agenda?.vista ? ESTETICA_A_VISTA[desenho] : ""), theme.corSite)}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <Nav nome={nome} links={links} menuTexto={m.menu} />
      <main>
        {visiveis.map((id) => {
          const tipo = revealDe(id);
          return (
            <SecaoMarcada key={id} id={id} animada={secaoAnimada(data, id)}>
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
    </div>
  );
}
