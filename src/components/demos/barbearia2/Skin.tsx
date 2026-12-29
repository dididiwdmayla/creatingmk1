import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { atributosDoAcabamento, marcasDasSecoes, medidasDoNome } from "@/lib/demos/composicao";
import { botaoNoBloco } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao, soMarcas } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { DemoItem, Densidade, SkinProps } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";

import { linkDoWhatsapp } from "../barbearia3/mensagem";
import { medirNome } from "../barbearia3/nome";
import { BARBEARIA2_A_VISTA } from "./aVista";
import { BARBEARIA2_ACABAMENTO_CSS } from "./acabamento";
import { BARBEARIA2_DESENHOS } from "./desenhos";
import { BARBEARIA2_FORMATOS } from "./formatos";
import { BARBEARIA2_FORMATOS_CSS } from "./desenhos/formatos";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { BarraDoPedido, BotaoDoPedido, CaixaDoServico, ProvedorDoPedido, VistaDoPedido } from "./interactive/Pedido";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { BARBEARIA2_SECOES } from "./secoes";

/**
 * Skin "Barbearia Sul": quatro barbearias jovens, cada uma com uma ESTRUTURA
 * de página própria. A parede de fotos, o corte na diagonal, a foto parada na
 * lateral e o pedido de horário que vai sendo montado.
 *
 * A marcação é uma só e `theme.barbearia2.desenho` escolhe a folha
 * (./desenhos/); só a ativa vai para o HTML. Com composição, cada seção leva
 * `data-bs-f` com o formato dela, lido por ./desenhos/formatos/ e ./acabamento.ts. Nenhum objeto do ramo é
 * desenhado: ele aparece em foto, e nenhum texto fica por cima de foto.
 *
 * O que some inteiro sem o dado: cada linha de contato e o botão de rota. O
 * de agendar existe sempre (ver `canalDeAgendamento`).
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.25rem, 6vw, 5rem)",
  confortavel: "clamp(3rem, 8vw, 7rem)",
  arejada: "clamp(4rem, 11vw, 9.5rem)",
};

/** Largura/altura do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1200, 1200],
  "equipe-1": [960, 1000],
  "equipe-2": [1200, 1600],
};
const RETRATO = [1200, 1500] as const;

/**
 * Largura da caixa de cada foto, para o navegador escolher a versão (ver
 * ImagemDemo). Medida em 360 a 1920 px, já com a ampliação do recorte.
 */
function larguraDaFoto(slot: string, classe: string | undefined, desenho: string, formato?: string): string {
  const noFormato = formato && LARGURA_NO_FORMATO[`${desenho} ${classe ?? slot.split("-")[0]} ${formato}`];
  if (noFormato) return noFormato;
  if (classe === "bs-faixa" || classe === "bs-lado") return "100vw";
  if (slot === "hero") {
    const celular = { lateral: "300px", parede: "60vw", risca: "122vw" }[desenho] ?? "100vw";
    return `(max-width: 900px) ${celular}, 105vh`;
  }
  if (slot.startsWith("equipe-")) return desenho === "pedido" ? "340px" : "(max-width: 900px) 72vw, 55vw";
  if (desenho === "pedido") return "360px";
  if (desenho === "lateral") return "62vw";
  if (desenho === "risca") return "(max-width: 900px) 100vw, 46vw";
  return slot === "galeria-1" || slot === "casa" ? "(max-width: 900px) 100vw, 50vw" : "50vw";
}

/** O mesmo, onde o formato muda o tamanho da caixa: "personalidade foto formato". */
const LARGURA_NO_FORMATO: Record<string, string> = {
  "parede bs-foto-hero nome-antes": "(max-width: 900px) 100vw, 60vw",
  "parede bs-foto-hero coluna": "(max-width: 900px) 45vw, 45vw",
  "parede bs-foto-hero foto-inteira": "100vw",
  "risca bs-foto-hero faixa": "100vw",
  "risca bs-foto-hero tira": "(max-width: 999px) 75vw, 60vw",
  "lateral bs-foto-hero faixa": "(max-width: 900px) 60vw, 45vw",
  "lateral bs-foto-hero uma-coluna": "(max-width: 900px) 150vw, 105vh",
  "pedido bs-foto-hero espelho": "(max-width: 900px) 60vw, 50vw",
  "pedido bs-foto-hero noite": "(max-width: 900px) 60vw, 60vw",
  "pedido bs-foto-hero tira": "(max-width: 900px) 90vw, 50vw",
  "parede bs-foto-hero xadrez": "(max-width: 900px) 75vw, 45vw",
  "parede bs-foto-hero cartaz": "(max-width: 900px) 50vw, 40vw",
  "lateral bs-foto-hero noite": "(max-width: 900px) 90vw, 75vw",
  "lateral bs-foto-hero tira": "(max-width: 900px) 105vw, 75vw",
  "lateral bs-foto-hero rodape": "100vw",
  "parede galeria xadrez": "50vw",
  "parede galeria tira": "(max-width: 900px) 72vw, 30vw",
  "parede galeria faixas": "(max-width: 900px) 100vw, 45vw",
  "risca galeria pares": "(max-width: 900px) 92vw, 50vw",
  "risca galeria tira": "(max-width: 900px) 78vw, 36rem",
  "lateral galeria pares": "(max-width: 900px) 62vw, 50vw",
  "pedido galeria pares": "(max-width: 900px) 92vw, 40rem",
  "pedido galeria xadrez": "(max-width: 900px) 50vw, 24rem",
  "parede equipe alternado": "60vw",
  "parede equipe faixa": "(max-width: 900px) 100vw, 50vw",
  "risca equipe alternado": "60vw",
  "risca equipe faixa": "(max-width: 900px) 110vw, 60vw",
  "pedido equipe pares": "(max-width: 900px) 50vw, 40rem",
  "pedido equipe alternado": "60vw",
};

/** Aberturas em que o nome mora em coluna estreita: ele quebra antes. */
const NOME_ESTREITO = new Set(["parede coluna", "parede xadrez", "pedido espelho"]);

/** Quantos serviços cabem tocáveis na primeira tela da `pedido`. */
const NA_ABERTURA = 4;

const digitosDe = (numero: string | undefined) => (numero ?? "").replace(/\D/g, "");

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

/**
 * Por onde se marca: WhatsApp → telefone → WhatsApp sem número, que abre com
 * a mensagem pronta para a pessoa escolher o contato (o mesmo que o botão
 * fixo de toda demo já faz). `digitos` ausente = o canal não é o WhatsApp.
 */
function canalDeAgendamento(data: SkinProps["data"], mensagem: string): { href: string; digitos?: string } {
  const digitos = digitosDe(data.whatsapp);
  const telefone = digitos ? undefined : telefoneHref(data.telefone);
  return telefone ? { href: telefone } : { href: linkDoWhatsapp(digitos, mensagem), digitos };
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
      className={linha ? "bs-link" : "bs-botao"}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

/** `repetida`: a mesma foto já aparece com descrição em outra parte da página. */
function Quadro({
  slot,
  data,
  desenho,
  eager,
  repetida,
  classe,
  formato,
}: {
  slot: string;
  data: SkinProps["data"];
  desenho: string;
  eager?: boolean;
  repetida?: boolean;
  classe?: string;
  /** Formato da seção onde a foto está, quando a demo tem composição. */
  formato?: string;
}) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? RETRATO;
  return (
    <div
      className={classe ? `bs-quadro ${classe}` : "bs-quadro"}
      data-bs-slot={slot}
      data-bs-padrao={src.startsWith("/demos/barbearia2/") ? "" : undefined}
    >
      <ImagemDemo
        src={src}
        alt={repetida ? "" : (data.imagensAlt?.[slot] ?? "")}
        width={largura}
        height={altura}
        sizes={larguraDaFoto(slot, classe, desenho, formato)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

export function BarbeariaSul({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const desenho = theme.barbearia2?.desenho ?? "parede";
  const s = data.secoes;

  const formatos = theme.composicao?.formatos;
  const nome = data.nome.trim();
  const estreito = desenho === "lateral" || NOME_ESTREITO.has(`${desenho} ${formatos?.hero}`);
  const medido = medirNome(nome, estreito ? [9, 18] : [10, 22]);
  // Fonte trocada pelo operador é de largura desconhecida: a folha reserva folga.
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  const fonteTrocada = !fonteDoNome.includes("--font-bs-display");

  const vars = {
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    ...botaoNoBloco(theme),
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
    "--folga": fonteTrocada ? (desenho === "parede" ? 1.7 : 1.3) : 1,
    "--espaco": heroTitulo.espacamento,
    ...medidasDoNome(theme.composicao, data.nome),
  } as CSSProperties;

  const mensagem = m.horarioMensagem(nome);
  const { href: agendar, digitos } = canalDeAgendamento(data, mensagem);
  /** Link com a escolha escrita na mensagem; sem WhatsApp não há onde escrevê-la. */
  const pedir = (escolha: string) => (digitos === undefined ? undefined : linkDoWhatsapp(digitos, mensagem, escolha));
  const proximos = <AgendaAVista agenda={agenda} href={agendar} slot={s.agendamento?.cta && "secoes.agendamento.cta"} />;
  const visiveis = secoesVisiveis(BARBEARIA2_SECOES, data);
  const marcas = marcasDasSecoes(BARBEARIA2_FORMATOS, theme.composicao, visiveis);
  const apoio = linhaDeApoio(s.hero?.titulo, nome);
  const mapa = data.endereco && `https://maps.google.com/?q=${encodeURIComponent(data.endereco)}`;

  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" ? "fade" : "padrao";
  };

  /** Atributos comuns de toda seção: âncora, classe e o alinhamento pedido no editor. */
  const secao = (id: string) => ({
    id,
    className: `bs-secao bs-${id}`,
    "data-bs-f": formatos?.[id],
    "data-bs-centro": s[id]?.alinhamento === "centro" ? "" : undefined,
  });

  const titulo = (id: string) =>
    s[id]?.titulo && (
      <h2 data-demo-slot={`secoes.${id}.titulo`} className="bs-titulo">
        {s[id].titulo}
      </h2>
    );

  /** Texto corrido opcional de uma seção; o exemplo nem sempre traz, o editor sempre aceita. */
  const lide = (id: string) =>
    s[id]?.texto && (
      <p data-demo-slot={`secoes.${id}.texto`} className="bs-lide">
        {s[id].texto}
      </p>
    );

  const item = (id: string, i: number, { titulo: nomeItem, subtitulo, detalhe, texto }: DemoItem) => (
    <>
      <h3 data-demo-slot={`secoes.${id}.itens.${i}.titulo`}>{nomeItem}</h3>
      {subtitulo && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.subtitulo`} className="bs-item-sub">
          {subtitulo}
        </p>
      )}
      {detalhe && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.detalhe`} className="bs-item-detalhe">
          {detalhe}
        </p>
      )}
      {texto && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.texto`} className="bs-item-texto">
          {texto}
        </p>
      )}
    </>
  );

  /** A foto acha o preço pelo NOME do serviço; catálogo editado que não tem o nome fica sem preço, nunca com o errado. */
  const precoDoCorte = (it: DemoItem): string | undefined => {
    const alvo = it.subtitulo?.trim().toLocaleLowerCase();
    const servico = alvo && data.servicos.find((x) => x.nome.trim().toLocaleLowerCase() === alvo);
    return servico ? formatarPrecoServico(servico, idioma, moeda) || undefined : undefined;
  };

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco, href: mapa },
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

  /** O botão principal: na `pedido` ele leva o que foi marcado. */
  const botaoAgendar = (slot: string, texto?: string) =>
    texto &&
    (desenho === "pedido" ? (
      <BotaoDoPedido slot={slot}>{texto}</BotaoDoPedido>
    ) : (
      <Botao agenda={agenda} href={agendar} texto={texto} slot={slot} />
    ));

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="bs-hero" data-bs-f={formatos?.hero}>
        <Nav
          cidade={data.cidade}
          menuTexto={m.menu}
          links={visiveis
            .filter((id) => id !== "hero" && s[id]?.rotulo)
            .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }))}
        />
        <div className="bs-nome-caixa">
          <h1 data-demo-slot="nome" className="bs-nome">
            {medido.linhas.map((linha, i) => (
              <span key={i} className="bs-linha">
                {linha}
                {i < medido.linhas.length - 1 && " "}
              </span>
            ))}
          </h1>
        </div>
        <Quadro slot="hero" data={data} desenho={desenho} eager classe="bs-foto-hero" formato={formatos?.hero} />
        {desenho === "parede" && (
          <>
            <Quadro slot="galeria-5" data={data} desenho={desenho} eager repetida classe="bs-foto-b" />
            <Quadro slot="casa" data={data} desenho={desenho} eager repetida classe="bs-foto-c" />
          </>
        )}
        {desenho === "lateral" && (
          <>
            <Quadro slot="galeria-4" data={data} desenho={desenho} eager repetida classe="bs-foto-b" />
            <Quadro slot="galeria-5" data={data} desenho={desenho} eager repetida classe="bs-foto-c" />
          </>
        )}
        <div className="bs-hero-texto">
          {data.slogan && (
            <p data-demo-slot="slogan" className="bs-slogan">
              {data.slogan}
            </p>
          )}
          {apoio && (
            <p data-demo-slot="secoes.hero.titulo" className="bs-apoio">
              {apoio}
            </p>
          )}
          {s.hero?.texto && (
            <p data-demo-slot="secoes.hero.texto" className="bs-hero-p">
              {s.hero.texto}
            </p>
          )}
        </div>
        {desenho === "pedido" && data.servicos.length > 0 && (
          <ul className="bs-atalhos">
            {data.servicos.slice(0, NA_ABERTURA).map((servico, i) => (
              <li key={i}>
                <CaixaDoServico i={i} id={`bs-atalho-${i}`} />
                <label htmlFor={`bs-atalho-${i}`}>
                  <span>{servico.nome}</span>
                  <b>{formatarPrecoServico(servico, idioma, moeda)}</b>
                </label>
              </li>
            ))}
          </ul>
        )}
        <div className="bs-acoes">
          {botaoAgendar("secoes.hero.cta", s.hero?.cta)}
          {visiveis.includes("servicos") && (
            <Botao agenda={agenda} href="#servicos" texto={s.hero?.ctaSecundaria} slot="secoes.hero.ctaSecundaria" linha />
          )}
        </div>
      </section>
    ),

    manifesto: () =>
      (s.manifesto?.titulo || s.manifesto?.texto) && (
        <section {...secao("manifesto")}>
          {desenho === "pedido" && <Quadro slot="galeria-4" data={data} desenho={desenho} repetida classe="bs-faixa" />}
          <div className="bs-caixa">
            {titulo("manifesto")}
            {lide("manifesto")}
          </div>
        </section>
      ),

    servicos: () =>
      data.servicos.length > 0 && (
        <section {...secao("servicos")}>
          {desenho === "pedido" && <Quadro slot="galeria-2" data={data} desenho={desenho} repetida classe="bs-faixa" />}
          <div className="bs-caixa">
            {titulo("servicos")}
            {lide("servicos")}
            {desenho === "lateral" && (
              <div className="bs-lado">
                <div className="bs-tira">
                  {["galeria-2", "casa", "galeria-1"].map((slot) => (
                    <Quadro key={slot} slot={slot} data={data} desenho={desenho} repetida />
                  ))}
                </div>
              </div>
            )}
            <ul className="bs-servicos-lista">
              {data.servicos.map((servico, i) => {
                const preco = formatarPrecoServico(servico, idioma, moeda);
                const link = desenho === "pedido" ? undefined : pedir(servico.nome);
                const nomeDoServico = <span data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</span>;
                return (
                  <li key={i} style={{ "--i": i } as CSSProperties}>
                    {desenho === "pedido" && <CaixaDoServico i={i} id={`bs-servico-${i}`} />}
                    <h3>
                      {desenho === "pedido" ? (
                        <label htmlFor={`bs-servico-${i}`}>{nomeDoServico}</label>
                      ) : link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer" className="bs-toque" {...marcaDoBotao(agenda, link)}>
                          {nomeDoServico}
                        </a>
                      ) : (
                        nomeDoServico
                      )}
                    </h3>
                    {preco && (
                      <p data-demo-slot={`servicos.${i}.preco`} className="bs-preco">
                        <span>{preco}</span>
                      </p>
                    )}
                    {servico.descricao && (
                      <p data-demo-slot={`servicos.${i}.descricao`} className="bs-servico-texto">
                        {servico.descricao}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <Botao agenda={agenda} href={agendar} texto={s.servicos?.cta} slot="secoes.servicos.cta" linha />
          </div>
        </section>
      ),

    ritual: () =>
      (s.ritual?.itens?.length ?? 0) > 0 && (
        <section {...secao("ritual")}>
          <div className="bs-caixa">
            {titulo("ritual")}
            {lide("ritual")}
            <ol className="bs-ritual-lista">
              {s.ritual.itens!.map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <span className="bs-passo" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>{item("ritual", i, it)}</div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ),

    galeria: () =>
      (s.galeria?.itens?.length ?? 0) > 0 && (
        <section {...secao("galeria")}>
          <div className="bs-caixa">
            <div className="bs-galeria-titulo">
              {titulo("galeria")}
              {lide("galeria")}
            </div>
            <ul className="bs-galeria-lista">
              {s.galeria.itens!.map((it, i) => {
                const slot = `galeria-${i + 1}`;
                if (!data.imagens[slot]) return null;
                const preco = precoDoCorte(it);
                const link = it.titulo ? pedir(it.titulo) : undefined;
                const nomeDoCorte = <span data-demo-slot={`secoes.galeria.itens.${i}.titulo`}>{it.titulo}</span>;
                return (
                  <li key={slot} style={{ "--i": i } as CSSProperties}>
                    <Quadro slot={slot} data={data} desenho={desenho} formato={formatos?.galeria} />
                    {it.titulo && (
                      <div className="bs-corte">
                        {it.detalhe && (
                          <p data-demo-slot={`secoes.galeria.itens.${i}.detalhe`} className="bs-corte-selo">
                            {it.detalhe}
                          </p>
                        )}
                        <h3>
                          {link ? (
                            <a href={link} target="_blank" rel="noopener noreferrer" className="bs-toque" {...marcaDoBotao(agenda, link)}>
                              {nomeDoCorte}
                            </a>
                          ) : (
                            nomeDoCorte
                          )}
                        </h3>
                        {it.subtitulo && (
                          <p className="bs-corte-servico">
                            <span data-demo-slot={`secoes.galeria.itens.${i}.subtitulo`}>{it.subtitulo}</span>
                            {preco && <b>{preco}</b>}
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ),

    barbeiros: () =>
      (s.barbeiros?.itens?.length ?? 0) > 0 && (
        <section {...secao("barbeiros")}>
          <div className="bs-caixa">
            {titulo("barbeiros")}
            {lide("barbeiros")}
            <ul className="bs-barbeiros-lista">
              {s.barbeiros.itens!.map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <Quadro slot={`equipe-${i + 1}`} data={data} desenho={desenho} formato={formatos?.barbeiros} />
                  <div className="bs-barbeiro-texto">{item("barbeiros", i, it)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    agendamento: () =>
      s.agendamento && (
        <section {...secao("agendamento")}>
          <div className="bs-caixa">
            {titulo("agendamento")}
            {lide("agendamento")}
            {desenho === "pedido" && agenda?.vista ? <VistaDoPedido>{proximos}</VistaDoPedido> : proximos}
            {botaoAgendar("secoes.agendamento.cta", s.agendamento.cta)}
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section {...secao("contato")}>
          <div className="bs-caixa">
            <Quadro slot="casa" data={data} desenho={desenho} classe="bs-lado" />
            <div className="bs-contato-corpo">
              {titulo("contato")}
              {dados.length > 0 && (
                <dl className="bs-dados">
                  {dados.map((d) => (
                    <div key={d.slot} data-bs-dado={d.slot} {...(d.slot === "whatsapp" && marcaDoBotao(agenda, d.href, "zap"))}>
                      <dt>{d.rotulo}</dt>
                      <dd>
                        {d.href ? (
                          <a href={d.href} data-demo-slot={d.slot} {...(d.href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}>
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
              <div className="bs-acoes">
                {digitos !== undefined && (
                  <Botao agenda={agenda} href={agendar} texto={s.contato.ctaSecundaria} slot="secoes.contato.ctaSecundaria" />
                )}
                <Botao agenda={agenda} href={mapa || undefined} texto={s.contato.cta} slot="secoes.contato.cta" linha />
              </div>
            </div>
          </div>
          <footer className="bs-rodape">
            <p className="bs-rodape-nome">{nome}</p>
            <p>
              © {new Date().getFullYear()} {nome}.{" "}
              {s.contato.texto && <span data-demo-slot="secoes.contato.texto">{s.contato.texto}</span>}
            </p>
          </footer>
        </section>
      ),
  };

  const pagina = (
    <main>
      {visiveis.map((id) => {
        const tipo = revealDe(id);
        return (
          <SecaoMarcada key={id} id={id} animada={secaoAnimada(data, id)} marcas={marcas?.[id]}>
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
  );

  return (
    <div
      style={vars}
      data-bs-desenho={desenho}
      {...atributosDoAcabamento(theme.composicao, data.nome)}
      data-bs-fonte={fontes.display.includes("--font-bs-display") ? undefined : "trocada"}
      data-bs-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="bs"
    >
      <style>
        {BARBEARIA2_DESENHOS[desenho] +
          (theme.composicao ? BARBEARIA2_FORMATOS_CSS[desenho] + BARBEARIA2_ACABAMENTO_CSS[desenho] : "") +
          (agenda?.vista ? BARBEARIA2_A_VISTA[desenho] : "")}
      </style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      {desenho === "pedido" ? (
        <ProvedorDoPedido
          servicos={data.servicos.map((x) => ({ nome: x.nome, valor: x.precoPrefixo ? undefined : x.precoValor }))}
          digitos={digitos}
          mensagem={mensagem}
          padrao={agendar}
          agenda={soMarcas(agenda)}
        >
          {pagina}
          {s.hero?.cta && <BarraDoPedido cta={s.hero.cta} idioma={idioma} moeda={moeda} />}
        </ProvedorDoPedido>
      ) : (
        pagina
      )}
    </div>
  );
}
