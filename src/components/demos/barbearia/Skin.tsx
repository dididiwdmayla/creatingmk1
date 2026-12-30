import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { contrasteWcag, HEX_RE } from "@/lib/demos/contraste";
import { folhaNaCor } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoServico, Densidade, SkinProps } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";
import { letrasQueCabem } from "@/components/demos/barbearia3/regua";

import { BARBEARIA_A_VISTA } from "./aVista";
import { BARBEARIA_DESENHOS, CORES_DE_OBJETO } from "./desenhos";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { TypewriterText } from "./interactive/TypewriterText";
import { Ferramenta } from "./pecas/Ferramentas";
import { linhasDoNome } from "./pecas/linhas";
import { NomeFundido } from "./pecas/NomeFundido";
import { partesDoPreco } from "./pecas/preco";
import { BARBEARIA_SECOES } from "./secoes";

/**
 * Skin "Barbearia Editorial": a barbearia de ofício, com matéria e calma.
 *
 * Componente PURO e com um só caminho de render: os slots e as seções são os
 * mesmos nas quatro variantes, e `theme.barbearia.desenho` escolhe a folha de
 * estilo (./desenhos/) e as peças próprias (./pecas/). Só a folha ativa vai
 * para o HTML.
 *
 * O que some inteiro sem o dado: linha de contato, botão de agendamento (sem
 * WhatsApp nem telefone), botão de rota (sem endereço) e a seção de
 * depoimentos enquanto não há nenhum cadastrado.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.25rem, 7vw, 5.5rem)",
  confortavel: "clamp(3rem, 9vw, 7.5rem)",
  arejada: "clamp(3.75rem, 11vw, 9.5rem)",
};

/** Altura/largura dos arquivos de produção (public/demos/barbearia/foto). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1600, 2000],
  "agendamento-rapido": [1600, 1600],
  mapa: [1600, 2000],
};
const RETRATO = [1600, 2133] as const;

type Desenho = NonNullable<SkinProps["theme"]["barbearia"]>["desenho"];

/** A equipe é o slot que mais muda de tamanho entre os desenhos. */
const EQUIPE: Record<Desenho, string> = {
  cadeira: "(max-width: 900px) 92vw, 530px",
  fachada: "(max-width: 900px) 60vw, 50vw",
  tabela: "(max-width: 900px) 46vw, 33vw",
  rolo: "(max-width: 900px) 68vw, 282px",
};

/** Largura da caixa de cada foto, para o navegador escolher a versão (ver ImagemDemo). */
function larguraDaFoto(slot: string, desenho: Desenho): string {
  if (slot.startsWith("equipe")) return EQUIPE[desenho];
  if (desenho === "cadeira" && slot === "servicos") return "92vw";
  if (desenho === "tabela" && (slot === "hero" || slot === "servicos")) return "(max-width: 900px) 60vw, 33vw";
  // A foto da fachada cobre a tela inteira e, no celular, entra aproximada.
  if (desenho === "fachada") return slot === "hero" ? "(max-width: 900px) 150vw, 100vw" : "100vw";
  return "(max-width: 900px) 100vw, 45vw";
}

/** A primeira cor que se lê sobre todos os fundos; a última é o recurso garantido. */
function legivel(cor: string, fundos: readonly string[], reserva: string): string {
  if (!HEX_RE.test(cor)) return reserva;
  return fundos.every((fundo) => !HEX_RE.test(fundo) || contrasteWcag(cor, fundo) >= 4.5) ? cor : reserva;
}

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). `escolha` vai no fim da mensagem. */
function canalDeAgendamento(data: SkinProps["data"], mensagem: string, escolha = ""): string | undefined {
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  const fim = escolha.trim().replace(/[.!?]+$/, "");
  if (digitos) return `https://wa.me/${digitos}?text=${encodeURIComponent(fim ? `${mensagem} ${fim}.` : mensagem)}`;
  return telefoneHref(data.telefone);
}

function Botao({
  href,
  texto,
  slot,
  linha,
  agenda,
}: {
  href?: string;
  texto?: string;
  slot: string;
  linha?: boolean;
  agenda?: SkinProps["agenda"];
}) {
  if (!href || !texto) return null;
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className={linha ? "be-botao be-botao-linha" : "be-botao"}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

/** Slot de foto. O recorte é da folha de cada desenho, nunca do arquivo. */
function Foto({
  slot,
  data,
  desenho,
  eager,
}: {
  slot: string;
  data: SkinProps["data"];
  desenho: Desenho;
  eager?: boolean;
}) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? RETRATO;
  return (
    <div className="be-foto" data-be-foto={slot}>
      <ImagemDemo
        src={src}
        alt={data.imagensAlt?.[slot] ?? ""}
        width={largura}
        height={altura}
        sizes={larguraDaFoto(slot, desenho)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

/**
 * Foto repetida de outra seção, como fundo. Sem slot: quem troca a foto troca
 * no lugar dela, e a repetição acompanha.
 */
function FotoDeApoio({ slot, data, sizes }: { slot: string; data: SkinProps["data"]; sizes: string }) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? RETRATO;
  return (
    <div className="be-foto be-apoio" aria-hidden="true">
      <ImagemDemo src={src} alt="" width={largura} height={altura} sizes={sizes} />
    </div>
  );
}

/**
 * A última frase de um texto, separada para o desenho poder dar outro peso a
 * ela. Texto de uma frase só volta inteiro em `resto`.
 */
function separarFim(texto: string): { inicio: string; resto: string } {
  const corte = /^([\s\S]*[.!?])\s+(\S[\s\S]*)$/.exec(texto.trim());
  return corte ? { inicio: corte[1], resto: corte[2] } : { inicio: "", resto: texto.trim() };
}

/** `subtitulo` "01"/"02" de demo antiga era numeração decorativa: não volta à página. */
/** `rolo`: em quantas linhas o nome quebra. A folha dimensiona pela maior palavra e cabem uns 15% a mais de letras. */
function voltasDoNome(nome: string, maiorPalavra: number): number {
  let voltas = 1;
  let letras = -1;
  for (const { length } of nome.split(/\s+/)) {
    if (letras + 1 + length > maiorPalavra * 1.15 && letras > 0) [voltas, letras] = [voltas + 1, length];
    else letras += 1 + length;
  }
  return voltas;
}

const soNumero = (texto: string | undefined) => /^\s*\d+\s*$/.test(texto ?? "");

export function BarbeariaEditorial({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const desenho = theme.barbearia?.desenho ?? "cadeira";
  const s = data.secoes;
  const nome = data.nome.trim();
  const maiorPalavra = Math.max(4, ...nome.split(/\s+/).map((p) => p.length));
  const linhas = linhasDoNome(nome);
  const porte = nome.length <= 10 ? "curto" : nome.length <= 24 ? "medio" : "longo";
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  /** Letras que a linha ocupa. "MAMMA" vale mais do que cinco: M e W passam da média da folha. */
  const letrasDaLinha = (linha: string) => {
    if (!fonteDoNome.includes("--font-be-")) return linha.length;
    if (desenho === "tabela") return letrasQueCabem("tabela", linha, 0.555, linha.length, -0.045);
    if (desenho === "fachada") return letrasQueCabem("fachada", linha.toLocaleUpperCase(), 0.82, linha.length);
    return linha.length;
  };

  const vars = {
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    "--d-accent-ink": paleta.destaqueInk,
    "--d-accent-2": paleta.acentoSecundario,
    "--d-accent-3": paleta.acentoTerciario,
    "--d-text": paleta.texto,
    "--d-muted": paleta.textoSuave,
    "--d-border": paleta.borda,
    "--d-radius": theme.raio,
    "--d-display": fontes.display,
    "--d-corpo": fontes.corpo,
    "--d-hero-font": fonteDoNome,
    "--d-hero-escala": heroTitulo.escala,
    "--d-hero-espaco": `${heroTitulo.espacamento}em`,
    "--d-sec-y": SECTION_PAD[theme.densidade],
    // Destaque como LETRA: a cor escolhida no editor só entra se passar 4,5:1.
    "--be-realce": legivel(paleta.destaque, [paleta.fundo, paleta.fundoAlt, paleta.fundoElevado], paleta.texto),
    "--be-palavra": maiorPalavra,
    "--be-linha": Math.max(4, ...linhas.map(letrasDaLinha)),
    "--be-linhas": linhas.length,
    ...(desenho === "rolo" && maiorPalavra <= 6 && { "--be-voltas": voltasDoNome(nome, maiorPalavra) }),
    // Largura média da letra, em em. Fonte trocada no editor entra com a
    // medida mais larga da lista curada: encolhe, mas não passa da borda.
    ...(!fonteDoNome.includes("--font-be-") && { "--be-letra": 0.86 }),
  } as CSSProperties;

  const mensagem = m.horarioMensagem(nome);
  const agendar = canalDeAgendamento(data, mensagem);
  /** Nestas duas, cada serviço tem o próprio botão, com o nome dele na mensagem. */
  const agendaPorServico = desenho === "fachada" || desenho === "tabela";
  const mapa = data.endereco && `https://maps.google.com/?q=${encodeURIComponent(data.endereco)}`;
  const visiveis = secoesVisiveis(BARBEARIA_SECOES, data);
  const apoio = linhaDeApoio(s.hero?.titulo, nome);
  const temDepoimentos = data.depoimentos.length > 0;

  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === undefined ? "padrao" : "fade";
  };
  /** Máquina de escrever: só quando o operador pediu nesta seção. */
  const texto = (id: string, valor: string) =>
    s[id]?.animacaoEntrada === "typewriter" && theme.animacao !== "nenhuma" && secaoAnimada(data, id) ? (
      <TypewriterText text={valor} triggerOnInView speed={40} />
    ) : (
      valor
    );

  const secao = (id: string, conteudo: ReactNode) => (
    <section
      id={id}
      className={`be-secao be-${id}`}
      data-be-centro={s[id]?.alinhamento === "centro" ? "" : undefined}
    >
      <div className="be-caixa">{conteudo}</div>
    </section>
  );

  const cabeca = (id: string) =>
    (s[id]?.titulo || s[id]?.texto) && (
      <div className="be-cabeca">
        {s[id]?.titulo && (
          <h2 data-demo-slot={`secoes.${id}.titulo`} className="be-titulo">
            {texto(id, s[id].titulo)}
          </h2>
        )}
        {s[id]?.texto && (
          <p data-demo-slot={`secoes.${id}.texto`} className="be-lide">
            {s[id].texto}
          </p>
        )}
      </div>
    );

  /** Endereço, horário, telefone e Instagram: cada linha só existe com o dado. */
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
  ].filter((d): d is { slot: string; rotulo: string; valor: string; href?: string } => Boolean(d));

  /** Todos os números da tabela no mesmo corpo: o que cabe para o preço mais comprido. */
  const digitos = {
    "--digitos": Math.max(
      2,
      ...data.servicos.map((item) => partesDoPreco(formatarPrecoServico(item, idioma, moeda))?.numero.length ?? 0),
    ),
  } as CSSProperties;

  /** Preço com o número separado, para as folhas que o põem grande. */
  const precoGrande = (preco: string) => {
    const partes = partesDoPreco(preco);
    return partes ? (
      <>
        <small>{partes.antes}</small>
        <b>{partes.numero}</b>
        <small>{partes.depois}</small>
      </>
    ) : (
      preco
    );
  };

  const servico = (item: DemoServico, i: number) => {
    const preco = formatarPrecoServico(item, idioma, moeda);
    const canal = agendaPorServico ? canalDeAgendamento(data, mensagem, item.nome) : undefined;
    return (
      <li key={i} className="be-servico" style={{ "--i": i } as CSSProperties}>
        {desenho === "rolo" && (
          <div className="be-elastico" aria-hidden="true">
            <Ferramenta indice={i} />
          </div>
        )}
        <div className="be-servico-corpo">
          <div className="be-servico-topo">
            <h3 data-demo-slot={`servicos.${i}.nome`}>{item.nome}</h3>
            {preco && (
              <p data-demo-slot={`servicos.${i}.preco`} className="be-preco">
                {desenho === "tabela" ? precoGrande(preco) : preco}
              </p>
            )}
          </div>
          {item.descricao && (
            <p data-demo-slot={`servicos.${i}.descricao`} className="be-servico-texto">
              {item.descricao}
            </p>
          )}
          {canal && (
            <a
              href={canal}
              className="be-servico-agendar"
              aria-label={`${m.agendar}: ${item.nome}`}
              {...(canal.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
              {...marcaDoBotao(agenda, canal)}
            >
              {m.agendar}
            </a>
          )}
        </div>
      </li>
    );
  };

  /** O nome do negócio, na matéria de cada desenho. O texto é sempre o nome inteiro. */
  const nomeDoHero = () => {
    if (desenho === "cadeira") return <NomeFundido nome={nome} />;
    if (desenho === "fachada" || desenho === "tabela")
      return linhas.map((linha, i) => (
        <span key={i} className="be-linha">
          {i > 0 && " "}
          {linha}
        </span>
      ));
    return <span className="be-nome-texto">{nome}</span>;
  };

  /** Os três primeiros preços, já na primeira tela da `tabela`. */
  const precosDoHero = () => {
    const lista = data.servicos
      .map((item) => ({ nome: item.nome, preco: formatarPrecoServico(item, idioma, moeda) }))
      .filter((item) => item.nome)
      .slice(0, 3);
    if (!lista.length || !visiveis.includes("servicos")) return null;
    return (
      <ul className="be-hero-precos" style={digitos}>
        {lista.map((item, i) => (
          <li key={i}>
            <a href="#servicos">
              <span>{item.nome}</span>
              {item.preco && <span className="be-preco">{precoGrande(item.preco)}</span>}
            </a>
          </li>
        ))}
      </ul>
    );
  };

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="be-hero">
        <div className="be-caixa be-hero-grade">
          <div className="be-hero-peca">
            {desenho === "rolo" && (
              <div className="be-bolsos" aria-hidden="true">
                {[2, 0, 1, 3, 4].map((indice, i) => (
                  <i key={indice} style={{ "--i": i } as CSSProperties}>
                    <Ferramenta indice={indice} />
                  </i>
                ))}
              </div>
            )}
            <Foto slot="hero" data={data} desenho={desenho} eager />
            <h1 data-demo-slot="nome" data-be-porte={porte} className="be-nome">
              {nomeDoHero()}
            </h1>
            {desenho === "tabela" && precosDoHero()}
          </div>
          <div className="be-hero-texto">
            {apoio && (
              <p data-demo-slot="secoes.hero.titulo" className="be-hero-apoio">
                {apoio}
              </p>
            )}
            {data.slogan && (
              <p data-demo-slot="slogan" className="be-hero-slogan">
                {data.slogan}
              </p>
            )}
            {s.hero?.texto && (
              <p data-demo-slot="secoes.hero.texto" className="be-hero-p">
                {s.hero.texto}
              </p>
            )}
            <div className="be-acoes">
              <Botao agenda={agenda} href={agendar} texto={s.hero?.cta} slot="secoes.hero.cta" />
              {visiveis.includes("servicos") && s.hero?.ctaSecundaria && (
                <a href="#servicos" data-demo-slot="secoes.hero.ctaSecundaria" className="be-botao be-botao-linha">
                  {s.hero.ctaSecundaria}
                </a>
              )}
            </div>
            {data.cidade && (
              <p data-demo-slot="cidade" className="be-hero-cidade">
                {data.cidade}
              </p>
            )}
          </div>
        </div>
      </section>
    ),

    agendamentoRapido: () =>
      s.agendamentoRapido &&
      secao(
        "agendamentoRapido",
        <div className="be-rapido">
          <Foto slot="agendamento-rapido" data={data} desenho={desenho} />
          <div>
            {cabeca("agendamentoRapido")}
            <Botao agenda={agenda} href={agendar} texto={s.agendamentoRapido.cta} slot="secoes.agendamentoRapido.cta" />
          </div>
        </div>,
      ),

    filosofia: () =>
      s.filosofia &&
      secao(
        "filosofia",
        <>
          {desenho === "fachada" && <FotoDeApoio slot="servicos" data={data} sizes="100vw" />}
          {cabeca("filosofia")}
          <ul className="be-principios">
            {(s.filosofia.itens ?? []).map((it, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <h3 data-demo-slot={`secoes.filosofia.itens.${i}.titulo`}>{it.titulo}</h3>
                {it.subtitulo && !soNumero(it.subtitulo) && (
                  <p data-demo-slot={`secoes.filosofia.itens.${i}.subtitulo`} className="be-sub">
                    {it.subtitulo}
                  </p>
                )}
                {it.texto && <p data-demo-slot={`secoes.filosofia.itens.${i}.texto`}>{it.texto}</p>}
              </li>
            ))}
          </ul>
        </>,
      ),

    servicos: () =>
      s.servicos &&
      secao(
        "servicos",
        <>
          <div className="be-servicos-topo">
            {cabeca("servicos")}
            <Foto slot="servicos" data={data} desenho={desenho} />
          </div>
          <ul className="be-lista" style={desenho === "tabela" ? digitos : undefined}>
            {data.servicos.map(servico)}
          </ul>
          <Botao agenda={agenda} href={agendar} texto={s.servicos.cta} slot="secoes.servicos.cta" />
        </>,
      ),

    equipe: () =>
      s.equipe &&
      secao(
        "equipe",
        <>
          {cabeca("equipe")}
          <ul className="be-equipe-lista">
            {(s.equipe.itens ?? []).map((it, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <Foto slot={`equipe-${i + 1}`} data={data} desenho={desenho} />
                <div className="be-equipe-texto">
                  <h3 data-demo-slot={`secoes.equipe.itens.${i}.titulo`}>{it.titulo}</h3>
                  {it.subtitulo && (
                    <p data-demo-slot={`secoes.equipe.itens.${i}.subtitulo`} className="be-sub">
                      {it.subtitulo}
                    </p>
                  )}
                  {it.detalhe && (
                    <p data-demo-slot={`secoes.equipe.itens.${i}.detalhe`} className="be-sub">
                      {it.detalhe}
                    </p>
                  )}
                  {it.texto && <p data-demo-slot={`secoes.equipe.itens.${i}.texto`}>{it.texto}</p>}
                </div>
              </li>
            ))}
          </ul>
          <Botao agenda={agenda} href={agendar} texto={s.equipe.cta} slot="secoes.equipe.cta" linha />
        </>,
      ),

    ritual: () => {
      if (!s.ritual?.texto) return null;
      const { inicio, resto } = separarFim(s.ritual.texto);
      return secao(
        "ritual",
        <div className="be-ritual-peca">
          {desenho === "fachada" && <FotoDeApoio slot="hero" data={data} sizes="max(100vw, 64svh)" />}
          <p data-demo-slot="secoes.ritual.texto" className="be-frase">
            {s.ritual.animacaoEntrada === "typewriter" ? (
              texto("ritual", s.ritual.texto)
            ) : (
              <>
                {inicio && <span>{inicio} </span>}
                <span className="be-frase-fim">{resto}</span>
              </>
            )}
          </p>
          {s.ritual.ctaSecundaria && (
            <p data-demo-slot="secoes.ritual.ctaSecundaria" className="be-frase-nota">
              {s.ritual.ctaSecundaria}
            </p>
          )}
        </div>,
      );
    },

    // Nasce vazia: depoimento só existe quando o operador cadastra um real.
    depoimentos: () =>
      temDepoimentos &&
      secao(
        "depoimentos",
        <>
          {cabeca("depoimentos")}
          <ul className="be-falas">
            {data.depoimentos.map((d, i) => (
              <li key={i}>
                <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{d.texto}</blockquote>
                <p>
                  <strong data-demo-slot={`depoimentos.${i}.autor`}>{d.autor}</strong>
                  {d.nota ? <span>{m.avaliacaoEstrelas(d.nota)}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </>,
      ),

    agendamento: () =>
      s.agendamento &&
      secao(
        "agendamento",
        <>
          {cabeca("agendamento")}
          <ol className="be-passos">
            {(s.agendamento.itens ?? []).map((it, i) => (
              <li key={i} style={{ "--i": i } as CSSProperties}>
                <span className="be-passo-numero" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 data-demo-slot={`secoes.agendamento.itens.${i}.titulo`}>{it.titulo}</h3>
                  {it.subtitulo && !soNumero(it.subtitulo) && (
                    <p data-demo-slot={`secoes.agendamento.itens.${i}.subtitulo`} className="be-sub">
                      {it.subtitulo}
                    </p>
                  )}
                  {it.texto && <p data-demo-slot={`secoes.agendamento.itens.${i}.texto`}>{it.texto}</p>}
                </div>
              </li>
            ))}
          </ol>
          <AgendaAVista agenda={agenda} href={agendar} slot={s.agendamento.cta && "secoes.agendamento.cta"} />
          <Botao agenda={agenda} href={agendar} texto={s.agendamento.cta} slot="secoes.agendamento.cta" />
        </>,
      ),

    contato: () =>
      s.contato && (
        <section id="contato" className="be-secao be-contato">
          <div className="be-caixa be-contato-grade">
            <Foto slot="mapa" data={data} desenho={desenho} />
            <div className="be-contato-corpo">
              {s.contato.titulo && (
                <h2 data-demo-slot="secoes.contato.titulo" className="be-titulo">
                  {texto("contato", s.contato.titulo)}
                </h2>
              )}
              {dados.length > 0 && (
                <dl className="be-dados">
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
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="be-acoes">
                <Botao agenda={agenda} href={agendar} texto={s.contato.ctaSecundaria} slot="secoes.contato.ctaSecundaria" />
                <Botao agenda={agenda} href={mapa || undefined} texto={s.contato.cta} slot="secoes.contato.cta" linha />
              </div>
            </div>
          </div>
          <footer className="be-rodape">
            <div className="be-caixa">
              <p className="be-rodape-nome">{nome}</p>
              <p>
                © {new Date().getFullYear()} {nome}.{" "}
                <span data-demo-slot="secoes.contato.texto">{s.contato.texto ?? m.direitosReservados}</span>
              </p>
            </div>
          </footer>
        </section>
      ),
  };

  const links = visiveis
    .filter((id) => id !== "hero" && s[id]?.rotulo && (id !== "depoimentos" || temDepoimentos))
    .map((id) => ({ href: `#${id}`, label: s[id].rotulo!, slot: `secoes.${id}.rotulo` }));

  return (
    <div
      style={vars}
      data-be-desenho={desenho}
      data-be-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="be"
    >
      <style>{folhaNaCor(BARBEARIA_DESENHOS[desenho] + (agenda?.vista ? BARBEARIA_A_VISTA[desenho] : ""), theme.corSite, CORES_DE_OBJETO)}</style>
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
