import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { atributosDoAcabamento, marcasDasSecoes, medidasDoNome } from "@/lib/demos/composicao";
import { folhaNaCor } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao, soMarcas } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { IDIOMA_PADRAO } from "@/lib/idioma";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoItem, Densidade, SkinProps } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";
import { mostraBotaoWhatsapp } from "@/components/demos/BotaoWhatsapp";

import { BARBEARIA3_ACABAMENTO_CSS } from "./acabamento";
import { BARBEARIA3_A_VISTA } from "./aVista";
import { BARBEARIA3_DESENHOS, CORES_DE_OBJETO } from "./desenhos";
import { BARBEARIA3_FORMATOS_CSS } from "./desenhos/formatos";
import { diaCivil, FUSO_DA_FOLHA } from "./calendario";
import { BARBEARIA3_FORMATOS } from "./formatos";
import { Escolha } from "./interactive/Escolha";
import { LedEdges } from "./interactive/LedEdges";
import { FaseDaLua, Mes } from "./interactive/Mes";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { TypewriterText } from "./interactive/TypewriterText";
import type { Fase } from "./lua";
import { linkDoWhatsapp } from "./mensagem";
import { niveisDoCorte, type NivelDoCorte } from "./niveis";
import { larguraDe, medirNome } from "./nome";
import { letrasQueCabem } from "./regua";
import { BARBEARIA3_SECOES } from "./secoes";

/**
 * Skin "Barbearia Brasileira": quatro barbearias, cada uma com um objeto que
 * faz alguma coisa. A tira de couro, a folhinha que marca o horário, o pente
 * em que cada dente é um serviço e a página que clareia como um degradê.
 *
 * A marcação é uma só e `theme.barbearia3.desenho` escolhe a folha
 * (./desenhos/); só a ativa vai para o HTML. O que é interativo (o mês, a
 * escolha) mora em ./interactive/ e já sai pronto do servidor.
 *
 * O que some inteiro sem o dado: cada linha de contato e todo botão de
 * agendamento. `depoimentos` nasce vazia e só aparece com um real.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.5rem, 7vw, 5.5rem)",
  confortavel: "clamp(3.25rem, 9vw, 7.5rem)",
  arejada: "clamp(4.25rem, 12vw, 10rem)",
};

/** Largura/altura do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1200, 1500],
  "agendamento-rapido": [1200, 1200],
  servicos: [1200, 1500],
  "equipe-3": [1200, 1500],
  casa: [1200, 1500],
};
const RETRATO = [1200, 1600] as const;

type Desenho = NonNullable<SkinProps["theme"]["barbearia3"]>["desenho"];

/** Largura da caixa de cada foto, para o navegador escolher a versão (ver ImagemDemo). */
function larguraDoQuadro(slot: string, desenho: Desenho): string {
  if (slot.startsWith("equipe")) {
    return desenho === "folhinha" || desenho === "pente"
      ? "(max-width: 900px) 257px, 363px"
      : "(max-width: 900px) 100vw, 390px";
  }
  if (slot === "casa" && desenho === "couro") return "127px";
  if (slot === "hero" && desenho === "pente") return "100vw";
  if (slot === "agendamento-rapido" && desenho === "couro") return "100vw";
  return "(max-width: 900px) 100vw, 49vw";
}

/** Faixas do nome no `degrade`: a altura que sobra das letras em cada passada, em em. */
const PASSADAS = [0.5, 0.36, 0.24, 0.14, 0.07] as const;

/** O `--av` de cada folha: quanto ela conta por letra do nome, em em. */
const LETRA_MEDIA: Record<Desenho, number> = { couro: 0.6, folhinha: 0.665, pente: 0.335, degrade: 0.52 };
/** Espaço entre letras que a folha já escreve no nome, em em. */
const ENTRE_LETRAS: Partial<Record<Desenho, number>> = { degrade: -0.025 };

/** Aberturas do `couro` em que o nome vai na tira, de baixo para cima: linha comprida. */
const TIRA_COM_NOME = ["tira", "espelho", "foto-inteira"];

/** "R$ 99,00" partido em símbolo, inteiro e centavos; preço em texto livre volta sem partes. */
function partesDoPreco(preco: string): [antes: string, numero: string, resto: string] | undefined {
  const partes = /^(\D*?)\s*(\d[\d.\s’']*\d|\d)([.,]\d{2})?\s*(\D{0,4})$/.exec(preco);
  if (!partes || partes[1].trim().length > 4) return undefined;
  return [partes[1].trim() || partes[4].trim(), partes[2], partes[3] ?? ""];
}

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). */
function canalDeAgendamento(data: SkinProps["data"], mensagem: string): string | undefined {
  const digitos = digitosDe(data.whatsapp);
  if (digitos) return linkDoWhatsapp(digitos, mensagem);
  return telefoneHref(data.telefone);
}

const digitosDe = (numero: string | undefined) => (numero ?? "").replace(/\D/g, "");

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

/** `url()` de CSS a partir de um endereço que pode vir de upload: aspas e quebras não fecham a string. */
function urlCss(src: string | undefined): string {
  return src ? `url("${src.replace(/["\\\n\r]/g, encodeURIComponent)}")` : "none";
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
      className={linha ? "bb-link" : "bb-botao"}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

/** `degrade`: cada seção é uma passada da máquina, um número abaixo da anterior. */
function estiloDoNivel(niveis: NivelDoCorte[], i: number): CSSProperties {
  const nivel = niveis[i] ?? niveis[0];
  return {
    "--n-fundo": nivel.fundo,
    "--n-tinta": nivel.tinta,
    "--n-antes": niveis[Math.max(0, i - 1)].fundo,
    "--n-numero": `"${niveis.length - 1 - i}"`,
  } as CSSProperties;
}

function Quadro({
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
    <div className="bb-quadro" data-bb-slot={slot} data-bb-padrao={src.startsWith("/demos/barbearia3/") ? "" : undefined}>
      <ImagemDemo
        src={src}
        alt={data.imagensAlt?.[slot] ?? ""}
        width={largura}
        height={altura}
        sizes={larguraDoQuadro(slot, desenho)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

export function BarbeariaBrasileira({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const desenho = theme.barbearia3?.desenho ?? "couro";
  const s = data.secoes;

  const formatos = theme.composicao?.formatos;

  const nome = data.nome.trim();
  // Fonte trocada pelo operador é de largura desconhecida: a folha reserva folga.
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  const fonteTrocada = !fonteDoNome.includes("--font-bb-display");
  const medido = medirNome(
    nome,
    desenho === "couro" && (!formatos || TIRA_COM_NOME.includes(formatos.hero)) ? [16, 34] : desenho === "folhinha" ? [8, 24] : undefined,
    (linha) => {
      // O pente grava em caixa-alta: a medida é a do texto como ele aparece.
      const texto = desenho === "pente" ? linha.toLocaleUpperCase() : linha;
      const estimada = larguraDe(texto);
      return (desenho === "degrade" || formatos) && !fonteTrocada ? letrasQueCabem(desenho, texto, LETRA_MEDIA[desenho], estimada, ENTRE_LETRAS[desenho]) : estimada;
    },
  );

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
    ...medidasDoNome(theme.composicao, data.nome),
  } as CSSProperties;

  /** Sem o botão flutuante, a abertura não reserva o canto dele. */
  const semZap = agenda?.modo === "site" || !mostraBotaoWhatsapp("barbearia-brasileira", theme, data.whatsapp);
  const mensagem = m.horarioMensagem(nome);
  const digitos = digitosDe(data.whatsapp);
  const agendar = canalDeAgendamento(data, mensagem);
  const visiveis = secoesVisiveis(BARBEARIA3_SECOES, data);
  const marcas = marcasDasSecoes(BARBEARIA3_FORMATOS, theme.composicao, visiveis);
  // Sem depoimento cadastrado a seção é só uma âncora: não entra no menu nem na contagem do corte.
  const comConteudo = visiveis.filter((id) => id !== "depoimentos" || data.depoimentos.length > 0);
  const lingua = idioma ?? IDIOMA_PADRAO;
  const hoje = diaCivil(new Date(), FUSO_DA_FOLHA);
  const niveis = desenho === "degrade" ? niveisDoCorte(paleta, comConteudo.length) : undefined;
  /** O segundo botão da abertura leva ao que a identidade tem de próprio. */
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
    style: niveis && ({
      ...estiloDoNivel(niveis, comConteudo.indexOf(id)),
      ...(formatos && { "--n-i": comConteudo.indexOf(id) }),
    } as CSSProperties),
    className: `bb-secao bb-${classe}`,
    "data-bb-f": formatos?.[id],
    "data-bb-centro": s[id]?.alinhamento === "centro" ? "" : undefined,
  });

  const titulo = (id: string) =>
    s[id]?.titulo && (
      <h2 data-demo-slot={`secoes.${id}.titulo`} className="bb-titulo">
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
        <p data-demo-slot={`secoes.${id}.itens.${i}.subtitulo`} className="bb-item-sub">
          {subtitulo}
        </p>
      )}
      {detalhe && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.detalhe`} className="bb-item-detalhe">
          {detalhe}
        </p>
      )}
      {texto && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.texto`} className="bb-item-texto">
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
    <p data-demo-slot="slogan" className="bb-slogan">
      {data.slogan}
    </p>
  );

  const nomeDesenhado = (
    <h1 data-demo-slot="nome" className="bb-nome">
      {medido.linhas.map((linha, i) => (
        <span key={i} className="bb-linha">
          {linha}
          {i < medido.linhas.length - 1 && " "}
        </span>
      ))}
    </h1>
  );

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="bb-hero" data-bb-f={formatos?.hero} style={niveis && estiloDoNivel(niveis, 0)}>
        <Nav
          cidade={data.cidade}
          menuTexto={m.menu}
          links={comConteudo
            .filter((id) => id !== "hero" && s[id]?.rotulo)
            .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }))}
        />
        <div className="bb-peca">
          {desenho === "folhinha" && <Quadro slot="hero" data={data} desenho={desenho} eager />}
          {nomeDesenhado}
          {desenho === "folhinha" && (
            <>
              {(data.endereco || data.telefone || data.whatsapp) && (
                <p className="bb-brinde" aria-hidden="true">
                  {data.endereco && <span>{data.endereco}</span>} <span>{data.whatsapp || data.telefone}</span>
                </p>
              )}
              <Mes hoje={hoje} idioma={lingua} digitos={digitos} mensagem={mensagem} agenda={soMarcas(agenda)} />
            </>
          )}
          {desenho === "degrade" && (
            <div className="bb-passadas" aria-hidden="true">
              {PASSADAS.map((altura, i) => (
                <span key={altura} style={{ "--a": altura, "--i": i } as CSSProperties}>
                  <span className="bb-linha">{medido.linhas.at(-1)}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        {desenho !== "folhinha" && <Quadro slot="hero" data={data} desenho={desenho} eager />}
        <div className="bb-hero-texto">
          {slogan}
          {apoio && (
            <p data-demo-slot="secoes.hero.titulo" className="bb-apoio">
              {apoio}
            </p>
          )}
          {s.hero?.texto && (
            <p data-demo-slot="secoes.hero.texto" className="bb-hero-p">
              {s.hero.texto}
            </p>
          )}
          <div className="bb-acoes">
            <Botao agenda={agenda} href={agendar} texto={s.hero?.cta} slot="secoes.hero.cta" />
            {visiveis.includes("servicos") && (
              <Botao agenda={agenda} href="#servicos" texto={s.hero?.ctaSecundaria} slot="secoes.hero.ctaSecundaria" linha />
            )}
          </div>
        </div>
      </section>
    ),

    agendamentoRapido: () =>
      s.agendamentoRapido && (
        <section {...secao("agendamentoRapido", "rapido")}>
          <div className="bb-caixa">
            <Quadro slot="agendamento-rapido" data={data} desenho={desenho} />
            <div className="bb-rapido-texto">
              {titulo("agendamentoRapido")}
              {s.agendamentoRapido.texto && (
                <p data-demo-slot="secoes.agendamentoRapido.texto" className="bb-lide">
                  {s.agendamentoRapido.texto}
                </p>
              )}
              {digitos ? (
                <Escolha
                  titulo={s.agendamentoRapido.titulo ?? ""}
                  opcoes={(s.agendamentoRapido.itens ?? []).map((it) => ({ titulo: it.titulo, texto: it.texto }))}
                  digitos={digitos}
                  mensagem={mensagem}
                  cta={s.agendamentoRapido.cta}
                  agenda={agenda}
                />
              ) : (
                <Botao agenda={agenda} href={agendar} texto={s.agendamentoRapido.cta} slot="secoes.agendamentoRapido.cta" />
              )}
            </div>
          </div>
        </section>
      ),

    filosofia: () =>
      s.filosofia && (
        <section {...secao("filosofia", "filosofia")}>
          <div className="bb-caixa">
            {titulo("filosofia")}
            <ul className="bb-filosofia-lista">
              {(s.filosofia.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  {desenho === "folhinha" && i < 4 && <FaseDaLua fase={i as Fase} hoje={hoje} idioma={lingua} />}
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
          <div className="bb-caixa">
            {titulo("servicos")}
            <Quadro slot="servicos" data={data} desenho={desenho} />
            <ul className="bb-servicos-lista">
              {data.servicos.map((servico, i) => {
                const preco = formatarPrecoServico(servico, idioma, moeda);
                const partes = desenho === "folhinha" ? partesDoPreco(preco) : undefined;
                const nomeDoServico = <span data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</span>;
                return (
                  <li key={i} style={{ "--i": i } as CSSProperties}>
                    <div className="bb-servico-linha">
                      <h3>
                        {digitos ? (
                          <a href={linkDoWhatsapp(digitos, mensagem, servico.nome)} target="_blank" rel="noopener noreferrer" className="bb-servico-link" {...marcaDoBotao(agenda, agendar)}>
                            {nomeDoServico}
                          </a>
                        ) : (
                          nomeDoServico
                        )}
                      </h3>
                      {preco && (
                        <p data-demo-slot={`servicos.${i}.preco`} className="bb-preco" data-bb-partes={partes && ""} style={partes && ({ "--digitos": Math.max(2, partes[1].length) } as CSSProperties)}>
                          {partes ? (
                            <>
                              <small>{partes[0]}</small> <b>{partes[1]}</b>
                              <small>{partes[2]}</small>
                            </>
                          ) : (
                            preco
                          )}
                        </p>
                      )}
                    </div>
                    {servico.descricao && (
                      <p data-demo-slot={`servicos.${i}.descricao`} className="bb-servico-texto">
                        {servico.descricao}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <Botao agenda={agenda} href={agendar} texto={s.servicos.cta} slot="secoes.servicos.cta" linha />
          </div>
        </section>
      ),

    equipe: () =>
      s.equipe && (
        <section {...secao("equipe", "equipe")}>
          <div className="bb-caixa">
            {titulo("equipe")}
            <ul className="bb-equipe-lista">
              {(s.equipe.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <Quadro slot={`equipe-${i + 1}`} data={data} desenho={desenho} />
                  <div className="bb-equipe-texto">{item("equipe", i, it)}</div>
                </li>
              ))}
            </ul>
            {/* Só existe em demo salva antes do redesenho: o exemplo não traz mais este botão. */}
            <Botao agenda={agenda} href={agendar} texto={s.equipe.cta} slot="secoes.equipe.cta" linha />
          </div>
        </section>
      ),

    ritual: () =>
      s.ritual && (
        <section {...secao("ritual", "ritual")}>
          <div className="bb-caixa">
            {s.ritual.texto && (
              <p data-demo-slot="secoes.ritual.texto" className="bb-ritual-frase">
                {digitado("ritual", s.ritual.texto)}
              </p>
            )}
            {s.ritual.ctaSecundaria && (
              <p data-demo-slot="secoes.ritual.ctaSecundaria" className="bb-ritual-sub">
                {s.ritual.ctaSecundaria}
              </p>
            )}
          </div>
        </section>
      ),

    depoimentos: () =>
      data.depoimentos.length > 0 && (
        <section {...secao("depoimentos", "depoimentos")}>
          <div className="bb-caixa">
            {titulo("depoimentos")}
            <ul className="bb-depoimentos-lista">
              {data.depoimentos.map((depoimento, i) => (
                <li key={i}>
                  <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{depoimento.texto}</blockquote>
                  <p className="bb-autor">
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
          <div className="bb-caixa">
            {titulo("agendamento")}
            <ol className="bb-passos-lista">
              {(s.agendamento.itens ?? []).map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <span className="bb-passo-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>{item("agendamento", i, it)}</div>
                </li>
              ))}
            </ol>
            <AgendaAVista agenda={agenda} href={agendar} slot={s.agendamento.cta && "secoes.agendamento.cta"} />
            <Botao agenda={agenda} href={agendar} texto={s.agendamento.cta} slot="secoes.agendamento.cta" />
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section {...secao("contato", "contato")}>
          <div className="bb-caixa">
            <div className="bb-contato-corpo">
              {titulo("contato")}
              {dados.length > 0 && (
                <dl className="bb-dados">
                  {dados.map((d) => (
                    <div key={d.slot} {...(d.slot === "whatsapp" && marcaDoBotao(agenda, d.href, "zap"))}>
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
              <div className="bb-acoes">
                <Botao agenda={agenda} href={agendar} texto={s.contato.ctaSecundaria} slot="secoes.contato.ctaSecundaria" />
                <Botao agenda={agenda} href={mapa || undefined} texto={s.contato.cta} slot="secoes.contato.cta" linha />
              </div>
            </div>
            <Quadro slot="casa" data={data} desenho={desenho} />
          </div>
          <footer className="bb-rodape">
            <p className="bb-rodape-nome">{nome}</p>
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
      {...atributosDoAcabamento(theme.composicao, data.nome)}
      data-bb-desenho={desenho}
      data-bb-fonte={fontes.display.includes("--font-bb-display") ? undefined : "trocada"}
      data-bb-alinha={heroTitulo.alinhamento}
      data-bb-sem-zap={semZap ? "" : undefined}
      data-bb-porte={medido.linhas.length > 1 ? "linhas" : medido.maior <= 6 ? "curto" : "medio"}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="bb"
    >
      <style>{folhaNaCor(BARBEARIA3_DESENHOS[desenho] + (formatos ? BARBEARIA3_FORMATOS_CSS[desenho] + BARBEARIA3_ACABAMENTO_CSS[desenho] : "") + (agenda?.vista ? BARBEARIA3_A_VISTA[desenho] : ""), theme.corSite, CORES_DE_OBJETO)}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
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
    </div>
  );
}
