import Image from "next/image";
import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoItem, Densidade, SkinProps } from "@/lib/demos/types";

import { BARBEARIA_DESENHOS } from "./desenhos";
import { FrascoDeServico } from "./FrascoDeServico";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { TypewriterText } from "./interactive/TypewriterText";
import { larguraDe, medirNome } from "./nome";
import { BARBEARIA_SECOES } from "./secoes";

/**
 * Skin "Barbearia Editorial": quatro barbearias de ofício. Cada identidade
 * nasce de um objeto do ramo (a tira de couro, o espelho embaçado, o pente
 * de osso, o frasco de loção) e o nome do negócio está DENTRO desse objeto.
 *
 * Componente PURO e com um só caminho de render: a marcação é a mesma nas
 * quatro e `theme.barbearia.desenho` escolhe a folha (./desenhos/). Só a
 * folha ativa vai para o HTML. Peça que só uma identidade tem é decorativa e
 * sai com `aria-hidden`.
 *
 * O que some inteiro sem o dado: cada linha de contato, o mapa e todo botão
 * de agendamento. `depoimentos` nasce vazia e só aparece com um real.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.5rem, 7vw, 5.5rem)",
  confortavel: "clamp(3.25rem, 9vw, 7.5rem)",
  arejada: "clamp(4.25rem, 12vw, 10rem)",
};

/** Largura/altura do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1600, 2000],
  "agendamento-rapido": [1600, 1600],
  servicos: [1600, 2133],
  mapa: [1600, 2000],
};
const RETRATO = [1600, 2133] as const;

/** Gotas que escorrem do nome (variante `vapor`): posição na linha e comprimento. */
const GOTAS = [
  [7, 1],
  [31, 0.45],
  [58, 0.8],
  [86, 0.3],
] as const;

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

/** `url()` de CSS a partir de um endereço que pode vir de upload: aspas e quebras não fecham a string. */
function urlCss(src: string | undefined): string {
  return src ? `url("${src.replace(/["\\\n\r]/g, encodeURIComponent)}")` : "none";
}

function Botao({ href, texto, slot, linha }: { href?: string; texto?: string; slot: string; linha?: boolean }) {
  if (!href || !texto) return null;
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className={linha ? "be-link" : "be-botao"}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {texto}
    </a>
  );
}

function Quadro({ slot, data, eager }: { slot: string; data: SkinProps["data"]; eager?: boolean }) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? RETRATO;
  return (
    <div className="be-quadro" data-be-slot={slot} data-be-padrao={src.startsWith("/demos/barbearia/") ? "" : undefined}>
      <Image
        src={src}
        alt={data.imagensAlt?.[slot] ?? ""}
        width={largura}
        height={altura}
        unoptimized
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

export function BarbeariaEditorial({ data, theme, idioma, moeda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const desenho = theme.barbearia?.desenho ?? "couro";
  const s = data.secoes;

  const nome = data.nome.trim();
  // O pente grava em caixa-alta: a medida é a do texto como ele aparece.
  const medido = medirNome(
    nome,
    desenho === "couro" ? [16, 34] : undefined,
    desenho === "pente" ? (texto) => larguraDe(texto.toLocaleUpperCase()) : undefined,
  );
  // Fonte trocada pelo operador é de largura desconhecida: a folha reserva folga.
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  const fonteTrocada = !fonteDoNome.includes("--font-be-display");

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
    "--linhas": medido.linhas.length,
    "--maior": medido.maior,
    "--folga": fonteTrocada ? (desenho === "pente" ? 1.95 : 1.3) : 1,
    "--espaco": heroTitulo.espacamento,
    "--foto": urlCss(data.imagens.hero),
  } as CSSProperties;

  const agendar = canalDeAgendamento(data, m.horarioMensagem(nome));
  const visiveis = secoesVisiveis(BARBEARIA_SECOES, data);
  const apoio = linhaDeApoio(s.hero?.titulo, nome);
  const mapa = data.endereco && `https://maps.google.com/?q=${encodeURIComponent(data.endereco)}`;

  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" || entrada === "typewriter" ? "fade" : "padrao";
  };
  const digitado = (id: string, texto: string) =>
    s[id]?.animacaoEntrada === "typewriter" && theme.animacao !== "nenhuma" && secaoAnimada(data, id) ? (
      <TypewriterText text={texto} triggerOnInView speed={40} />
    ) : (
      texto
    );

  /** Atributos comuns de toda seção: âncora, classe e o alinhamento pedido no editor. */
  const secao = (id: string, classe: string) => ({
    id,
    className: `be-secao be-${classe}`,
    "data-be-centro": s[id]?.alinhamento === "centro" ? "" : undefined,
  });

  const titulo = (id: string) =>
    s[id]?.titulo && (
      <h2 data-demo-slot={`secoes.${id}.titulo`} className="be-titulo">
        {digitado(id, s[id].titulo)}
      </h2>
    );

  /**
   * Item de lista. Subtítulo que é só número é resto do desenho antigo, que
   * numerava pilares sem sequência: não é desenhado.
   */
  const item = (id: string, i: number, { titulo: nomeItem, subtitulo, detalhe, texto }: DemoItem) => (
    <>
      <h3 data-demo-slot={`secoes.${id}.itens.${i}.titulo`}>{nomeItem}</h3>
      {subtitulo && !/^\d+$/.test(subtitulo.trim()) && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.subtitulo`} className="be-item-sub">
          {subtitulo}
        </p>
      )}
      {detalhe && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.detalhe`} className="be-item-detalhe">
          {detalhe}
        </p>
      )}
      {texto && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.texto`} className="be-item-texto">
          {texto}
        </p>
      )}
    </>
  );

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.whatsapp && { slot: "whatsapp", rotulo: "WhatsApp", valor: data.whatsapp, href: agendar },
    data.telefone &&
      data.telefone !== data.whatsapp && {
        slot: "telefone",
        rotulo: m.telefone,
        valor: data.telefone,
        href: telefoneHref(data.telefone),
      },
    data.instagram && {
      slot: "instagram",
      rotulo: "Instagram",
      valor: data.instagram,
      href: `https://instagram.com/${data.instagram.trim().replace(/^@/, "")}`,
    },
  ].filter((d): d is { slot: string; rotulo: string; valor: string; href?: string } => Boolean(d));

  const slogan = data.slogan && (
    <p data-demo-slot="slogan" className="be-slogan">
      {data.slogan}
    </p>
  );

  const nomeDesenhado = (
    <h1 data-demo-slot="nome" className="be-nome">
      {medido.linhas.map((linha, i) => (
        <span key={i} className="be-linha">
          {linha}
          {i < medido.linhas.length - 1 && " "}
          {desenho === "vapor" &&
            i === medido.linhas.length - 1 &&
            GOTAS.map(([x, comprimento]) => (
              <i
                key={x}
                aria-hidden="true"
                className="be-gota"
                style={{ "--x": `${x}%`, "--c": comprimento } as CSSProperties}
              />
            ))}
        </span>
      ))}
    </h1>
  );

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="be-hero">
        <Nav
          cidade={data.cidade}
          menuTexto={m.menu}
          links={visiveis
            .filter((id) => id !== "hero" && s[id]?.rotulo)
            .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }))}
        />
        <div className="be-peca">
          {desenho === "frasco" ? (
            <div className="be-rotulo">
              <Quadro slot="hero" data={data} eager />
              {nomeDesenhado}
              {slogan}
            </div>
          ) : (
            nomeDesenhado
          )}
        </div>
        {desenho !== "frasco" && <Quadro slot="hero" data={data} eager />}
        <div className="be-hero-texto">
          {desenho !== "frasco" && slogan}
          {apoio && (
            <p data-demo-slot="secoes.hero.titulo" className="be-apoio">
              {apoio}
            </p>
          )}
          {s.hero?.texto && (
            <p data-demo-slot="secoes.hero.texto" className="be-hero-p">
              {s.hero.texto}
            </p>
          )}
          <div className="be-acoes">
            <Botao href={agendar} texto={s.hero?.cta} slot="secoes.hero.cta" />
            {visiveis.includes("servicos") && (
              <Botao href="#servicos" texto={s.hero?.ctaSecundaria} slot="secoes.hero.ctaSecundaria" linha />
            )}
          </div>
        </div>
      </section>
    ),

    agendamentoRapido: () =>
      s.agendamentoRapido && (
        <section {...secao("agendamentoRapido", "rapido")}>
          <div className="be-caixa">
            <Quadro slot="agendamento-rapido" data={data} />
            <div className="be-rapido-texto">
              {titulo("agendamentoRapido")}
              {s.agendamentoRapido.texto && (
                <p data-demo-slot="secoes.agendamentoRapido.texto" className="be-lide">
                  {s.agendamentoRapido.texto}
                </p>
              )}
              <Botao href={agendar} texto={s.agendamentoRapido.cta} slot="secoes.agendamentoRapido.cta" />
            </div>
          </div>
        </section>
      ),

    filosofia: () =>
      s.filosofia && (
        <section {...secao("filosofia", "filosofia")}>
          <div className="be-caixa">
            {titulo("filosofia")}
            <ul className="be-filosofia-lista">
              {(s.filosofia.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  {item("filosofia", i, it)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    servicos: () =>
      s.servicos && (
        <section {...secao("servicos", "servicos")}>
          <div className="be-caixa">
            {titulo("servicos")}
            <Quadro slot="servicos" data={data} />
            <ul className="be-servicos-lista">
              {data.servicos.map((servico, i) => {
                const preco = formatarPrecoServico(servico, idioma, moeda);
                return (
                  <li key={i} style={{ "--i": i } as CSSProperties}>
                    {desenho === "frasco" && <FrascoDeServico i={i} />}
                    <div className="be-servico-linha">
                      <h3 data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</h3>
                      {preco && (
                        <p data-demo-slot={`servicos.${i}.preco`} className="be-preco">
                          {preco}
                        </p>
                      )}
                    </div>
                    {servico.descricao && (
                      <p data-demo-slot={`servicos.${i}.descricao`} className="be-servico-texto">
                        {servico.descricao}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <Botao href={agendar} texto={s.servicos.cta} slot="secoes.servicos.cta" linha />
          </div>
        </section>
      ),

    equipe: () =>
      s.equipe && (
        <section {...secao("equipe", "equipe")}>
          <div className="be-caixa">
            {titulo("equipe")}
            <ul className="be-equipe-lista">
              {(s.equipe.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <Quadro slot={`equipe-${i + 1}`} data={data} />
                  <div className="be-equipe-texto">{item("equipe", i, it)}</div>
                </li>
              ))}
            </ul>
            {/* Só existe em demo salva antes do redesenho: o exemplo não traz mais este botão. */}
            <Botao href={agendar} texto={s.equipe.cta} slot="secoes.equipe.cta" linha />
          </div>
        </section>
      ),

    ritual: () =>
      s.ritual && (
        <section {...secao("ritual", "ritual")}>
          <div className="be-caixa">
            {s.ritual.texto && (
              <p data-demo-slot="secoes.ritual.texto" className="be-ritual-frase">
                {digitado("ritual", s.ritual.texto)}
              </p>
            )}
            {s.ritual.ctaSecundaria && (
              <p data-demo-slot="secoes.ritual.ctaSecundaria" className="be-ritual-sub">
                {s.ritual.ctaSecundaria}
              </p>
            )}
          </div>
        </section>
      ),

    depoimentos: () =>
      data.depoimentos.length > 0 && (
        <section {...secao("depoimentos", "depoimentos")}>
          <div className="be-caixa">
            {titulo("depoimentos")}
            <ul className="be-depoimentos-lista">
              {data.depoimentos.map((depoimento, i) => (
                <li key={i}>
                  <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{depoimento.texto}</blockquote>
                  <p className="be-autor">
                    <strong data-demo-slot={`depoimentos.${i}.autor`}>{depoimento.autor}</strong>
                    {depoimento.contexto && <span>{depoimento.contexto}</span>}
                    {depoimento.nota !== undefined && <span>{m.avaliacaoEstrelas(depoimento.nota)}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    agendamento: () =>
      s.agendamento && (
        <section {...secao("agendamento", "passos")}>
          <div className="be-caixa">
            {titulo("agendamento")}
            <ol className="be-passos-lista">
              {(s.agendamento.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <span className="be-passo-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>{item("agendamento", i, it)}</div>
                </li>
              ))}
            </ol>
            <Botao href={agendar} texto={s.agendamento.cta} slot="secoes.agendamento.cta" />
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section {...secao("contato", "contato")}>
          <div className="be-caixa">
            <div className="be-contato-corpo">
              {titulo("contato")}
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
                <Botao href={agendar} texto={s.contato.ctaSecundaria} slot="secoes.contato.ctaSecundaria" />
                <Botao href={mapa || undefined} texto={s.contato.cta} slot="secoes.contato.cta" linha />
              </div>
            </div>
            <Quadro slot="mapa" data={data} />
          </div>
          <footer className="be-rodape">
            <p className="be-rodape-nome">{nome}</p>
            <p>
              © {new Date().getFullYear()} {nome}.{" "}
              {s.contato.texto && <span data-demo-slot="secoes.contato.texto">{s.contato.texto}</span>}
            </p>
          </footer>
        </section>
      ),
  };

  return (
    <div
      style={vars}
      data-be-desenho={desenho}
      data-be-fonte={fontes.display.includes("--font-be-display") ? undefined : "trocada"}
      data-be-alinha={heroTitulo.alinhamento}
      data-be-porte={medido.linhas.length > 1 ? "linhas" : medido.maior <= 6 ? "curto" : "medio"}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="be"
    >
      <style>{BARBEARIA_DESENHOS[desenho]}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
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
