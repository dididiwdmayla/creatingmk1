import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { folhaNaCor } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { agendaPeloSite } from "@/lib/demos/agendaPor";
import { marcaDoBotao, soMarcas } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico, formatarValorMoeda } from "@/lib/demos/precos";
import type { DemoItem, DemoServico, Densidade, SkinProps } from "@/lib/demos/types";

import { AgendaAVista } from "../AgendaAVista";
import { linkDoWhatsapp } from "../barbearia3/mensagem";
import { medirNome } from "../barbearia3/nome";
import { PETSHOP_A_VISTA } from "./aVista";
import { PETSHOP_DESENHOS } from "./desenhos";
import { BICHOS, PORTES, frasesDoPet } from "./frases";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { CaixaDoServico, LinkDoPedido, MensagemDoPedido, Opcao, ParaQuem, ProvedorDoPedido, VistaDoPedido } from "./interactive/Pedido";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { PETSHOP_SECOES } from "./secoes";

/**
 * Skin "Focinho Feliz": quatro pet shops de bairro, cada um com uma ESTRUTURA
 * de página própria. A escolha por foto, os olhares de borda a borda, a
 * visita em sequência e a tabela de preços atravessada pelos bichos.
 *
 * A marcação é uma só e `theme.petshop.desenho` escolhe a folha (./desenhos/);
 * só a ativa vai para o HTML. Nada é desenhado: o bicho aparece em foto, e na
 * `tabela` em foto recortada. Nenhum texto fica por cima de foto.
 *
 * O pedido de horário (./interactive/Pedido.tsx) é um só na página: o que se
 * toca na abertura, nos serviços ou na seção `pedido` sai escrito em todo
 * link de WhatsApp.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2rem, 5vw, 4.5rem)",
  confortavel: "clamp(2.75rem, 7vw, 6.5rem)",
  arejada: "clamp(3.75rem, 10vw, 9rem)",
};

/** Largura/altura do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1400, 1522],
  "servico-1": [1000, 667],
  "servico-2": [1000, 667],
  "servico-3": [1000, 667],
  "servico-4": [740, 590],
  "equipe-1": [600, 637],
  "equipe-2": [500, 565],
  "equipe-3": [800, 800],
  "equipe-4": [800, 800],
};
/** O mesmo, das duas fotos sem fundo de /demos/petshop/recorte. */
const RECORTES: Record<string, readonly [number, number]> = {
  hero: [828, 1100],
  "galeria-1": [539, 720],
};
const QUADRADA = [1000, 1000] as const;
const GALERIA = 6;
const PASTA = "/demos/petshop/";

/** Foto de cada serviço, na ordem; os que não têm slot próprio repetem outra. */
const FOTO_DO_SERVICO = ["servico-1", "servico-2", "servico-3", "servico-4", "galeria-4", "galeria-1"];
/** Foto de cada etapa da visita. */
const FOTO_DA_ETAPA = ["equipe-1", "equipe-2", "servico-2", "galeria-4"];
/** Um bicho de cada porte. */
const FOTO_DO_PORTE = { pequeno: "galeria-6", medio: "galeria-2", grande: "galeria-4" } as const;

/** Texto do selo giratório da versão anterior: sem o selo, não é um fato. */
const SELO_ANTIGO = /^agende hoje · /;

/**
 * Largura da caixa de cada foto, para o navegador escolher a versão (ver
 * ImagemDemo), já com a ampliação do recorte.
 */
function larguraDaFoto(slot: string, classe: string, desenho: string): string {
  if (classe.includes("pf-fatia")) return "(max-width: 1000px) 190vw, 100vw";
  if (classe.includes("pf-cheia")) return "(max-width: 1000px) 100vw, 50vw";
  if (classe.includes("pf-mini")) return "160px";
  if (slot === "hero") return desenho === "escolha" ? "(max-width: 1000px) 70vw, 45vw" : "(max-width: 1000px) 100vw, 55vw";
  if (slot.startsWith("equipe-")) return desenho === "escolha" ? "300px" : "(max-width: 1000px) 50vw, 25vw";
  if (slot.startsWith("servico-")) return "(max-width: 1000px) 60vw, 25vw";
  return "(max-width: 1000px) 60vw, 33vw";
}

/** Régua da caixa-alta estreita da `tabela`, onde quase toda letra tem a mesma largura. */
const larguraAlta = (texto: string) =>
  [...texto.toUpperCase()].reduce((soma, l) => soma + (/[I1.,'’!: -]/.test(l) ? 0.55 : /[MW]/.test(l) ? 1.35 : 1), 0);

const digitosDe = (numero: string | undefined) => (numero ?? "").replace(/\D/g, "");

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

/** `repetida`: a mesma foto já aparece com descrição em outra parte da página. */
function Quadro({
  slot,
  data,
  desenho,
  eager,
  repetida,
  classe = "",
}: {
  slot: string;
  data: SkinProps["data"];
  desenho: string;
  eager?: boolean;
  repetida?: boolean;
  classe?: string;
}) {
  const src = data.imagens[slot];
  if (!src) return null;
  const [largura, altura] = MEDIDAS[slot] ?? QUADRADA;
  return (
    <div
      className={`pf-quadro ${classe}`.trim()}
      data-pf-slot={slot}
      data-pf-padrao={src.startsWith(PASTA) ? "" : undefined}
    >
      <ImagemDemo
        src={src}
        alt={repetida ? "" : (data.imagensAlt?.[slot] ?? "")}
        width={largura}
        height={altura}
        sizes={larguraDaFoto(slot, classe, desenho)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

/**
 * O bicho sem fundo, para atravessar as linhas da `tabela`. Só a foto padrão
 * tem recorte; a que o lead envia entra num retângulo, no mesmo lugar.
 */
function Recorte(props: Parameters<typeof Quadro>[0]) {
  const { slot, data, eager, repetida, classe = "" } = props;
  const medidas = RECORTES[slot];
  if (!medidas || data.imagens[slot] !== `${PASTA}foto/${slot}.webp`) {
    return <Quadro {...props} classe={`${classe} pf-emoldurada`} />;
  }
  return (
    <div className={`pf-recorte ${classe}`.trim()} data-pf-slot={slot}>
      <ImagemDemo
        src={`${PASTA}recorte/${slot}.webp`}
        alt={repetida ? "" : (data.imagensAlt?.[slot] ?? "")}
        width={medidas[0]}
        height={medidas[1]}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

export function PetshopFocinhoFeliz({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const f = frasesDoPet(idioma);
  const desenho = theme.petshop?.desenho ?? "escolha";
  const s = data.secoes;
  const comum = { data, desenho };

  const nome = data.nome.trim();
  const medido = desenho === "tabela" ? medirNome(nome, [9, 22], larguraAlta) : medirNome(nome);
  // Fonte trocada pelo operador é de largura desconhecida: a folha reserva folga.
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  const fonteTrocada = !fonteDoNome.includes("--font-pf-display");

  const vars = {
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    "--d-accent-ink": paleta.destaqueInk,
    "--d-bloco": paleta.acentoSecundario,
    "--d-bloco-ink": paleta.acentoTerciario,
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
    "--folga": fonteTrocada ? (desenho === "tabela" ? 1.9 : 1.3) : 1,
    "--espaco": heroTitulo.espacamento,
    // A `tabela` é medida para letra estreita; fonte larga escolhida no editor entra menor.
    "--letra": desenho === "tabela" && !fontes.display.includes("--font-pf-display") ? 0.58 : 1,
  } as CSSProperties;

  // Por onde se marca: WhatsApp → telefone → WhatsApp sem número, que abre com
  // a mensagem pronta para a pessoa escolher o contato (o mesmo do botão fixo).
  const digitos = digitosDe(data.whatsapp);
  const telefone = digitos ? undefined : telefoneHref(data.telefone);
  /** O link antes de qualquer escolha, igual ao que os botões do pedido levam. */
  const agendar = telefone ?? linkDoWhatsapp(digitos, f.mensagem({ servicos: [] }));
  /** Botão que diz "WhatsApp" e só tem telefone diria uma coisa e faria outra. */
  const dizer = (texto: string) => (telefone && /whats/i.test(texto) ? f.ligar : texto);

  const temServicos = data.servicos.length > 0;
  /** Seção vazia guarda a âncora, sem altura e fora do menu. */
  const vazia = (id: string) =>
    (id === "numeros" && !s.numeros?.itens?.length) ||
    (id === "depoimentos" && !data.depoimentos.length) ||
    (id === "servicos" && !temServicos);
  const visiveis = secoesVisiveis(PETSHOP_SECOES, data);
  const apoio = linhaDeApoio(s.hero?.titulo, nome);
  const fatos = (s.hero?.itens ?? []).map((it, i) => ({ it, i })).filter(({ it }) => it.titulo && !SELO_ANTIGO.test(it.titulo));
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
    className: `pf-secao pf-${id}`,
    "data-pf-centro": s[id]?.alinhamento === "centro" ? "" : undefined,
  });

  const titulo = (id: string) =>
    s[id]?.titulo && (
      <h2 data-demo-slot={`secoes.${id}.titulo`} className="pf-titulo">
        {s[id].titulo}
      </h2>
    );

  /** Texto corrido opcional de uma seção; o exemplo nem sempre traz, o editor sempre aceita. */
  const lide = (id: string) =>
    s[id]?.texto && (
      <p data-demo-slot={`secoes.${id}.texto`} className="pf-lide">
        {s[id].texto}
      </p>
    );

  const item = (id: string, i: number, { titulo: nomeItem, subtitulo, detalhe, texto }: DemoItem) => (
    <>
      <h3 data-demo-slot={`secoes.${id}.itens.${i}.titulo`}>{nomeItem}</h3>
      {(["subtitulo", "detalhe"] as const).map((campo) => {
        const valor = { subtitulo, detalhe }[campo];
        return (
          valor && (
            <p key={campo} data-demo-slot={`secoes.${id}.itens.${i}.${campo}`} className="pf-item-sub">
              {valor}
            </p>
          )
        );
      })}
      {texto && (
        <p data-demo-slot={`secoes.${id}.itens.${i}.texto`} className="pf-item-texto">
          {texto}
        </p>
      )}
    </>
  );

  /** "a partir de" pequeno e o valor grande. */
  const preco = (servico: DemoServico, i?: number) => {
    const prefixo = servico.precoPrefixo?.trim();
    const valor =
      servico.precoValor === undefined
        ? prefixo
          ? ""
          : formatarPrecoServico(servico, idioma, moeda)
        : formatarValorMoeda(servico.precoValor, idioma, moeda);
    if (!prefixo && !valor) return null;
    return (
      <p className="pf-preco" data-demo-slot={i === undefined ? undefined : `servicos.${i}.preco`}>
        {prefixo && <small>{prefixo}</small>} {valor && <b>{valor}</b>}
      </p>
    );
  };

  const botao = (id: string, classe?: string) =>
    s[id]?.cta && (
      <LinkDoPedido slot={`secoes.${id}.cta`} classe={classe}>
        {dizer(s[id].cta)}
      </LinkDoPedido>
    );

  /** Rótulo e caixa de uma opção de bicho ou porte. */
  const opcao = (grupo: "bicho" | "porte", valor: string, texto: string, lugar: string, foto?: ReactNode) => (
    <div key={valor} className="pf-opcao" data-pf-valor={valor}>
      <Opcao grupo={grupo} valor={valor} lugar={lugar} />
      <label htmlFor={`pf-${lugar}-${valor}`}>
        {foto}
        <span className="pf-opcao-nome">{texto}</span>
      </label>
    </div>
  );

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco, href: mapa },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.whatsapp && { slot: "whatsapp", rotulo: "WhatsApp", valor: data.whatsapp, href: digitos ? `https://wa.me/${digitos}` : undefined },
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

  const fotosDosServicos = (classe: string, numeros: readonly number[]) => (
    <div className={classe}>
      {numeros.map((n) => (
        <Quadro key={n} slot={`servico-${n}`} {...comum} />
      ))}
    </div>
  );

  const abertura: Record<typeof desenho, () => ReactNode> = {
    escolha: () => (
      <div className="pf-bichos" role="radiogroup" aria-label={f.quemVem}>
        {opcao("bicho", "cachorro", f.bicho.cachorro, "abertura", <Quadro slot="hero" {...comum} eager />)}
        {opcao("bicho", "gato", f.bicho.gato, "abertura", <Quadro slot="galeria-5" {...comum} eager repetida />)}
      </div>
    ),
    olhar: () => (
      <div className="pf-pilha">
        <Quadro slot="hero" {...comum} eager classe="pf-fatia" />
        <Quadro slot="galeria-3" {...comum} eager repetida classe="pf-fatia" />
        <Quadro slot="galeria-2" {...comum} eager repetida classe="pf-fatia" />
      </div>
    ),
    visita: () => (
      <>
        <figure className="pf-chega">
          <Quadro slot="servico-1" {...comum} eager classe="pf-cheia" />
          <figcaption>{f.banho}</figcaption>
        </figure>
        <figure className="pf-sai">
          <Quadro slot="hero" {...comum} eager classe="pf-cheia" />
          <figcaption>{f.tosa}</figcaption>
        </figure>
      </>
    ),
    tabela: () => (
      <div className="pf-amostra">
        <ul>
          {data.servicos.slice(0, 3).map((servico, i) => (
            <li key={i}>
              <CaixaDoServico i={i} id={`pf-abertura-servico-${i}`} />
              <label htmlFor={`pf-abertura-servico-${i}`}>{servico.nome}</label>
              {preco(servico)}
              <span className="pf-visto" aria-hidden="true" />
            </li>
          ))}
        </ul>
        <Recorte slot="hero" {...comum} eager classe="pf-salta" />
      </div>
    ),
  };

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="pf-hero">
        <Nav
          cidade={data.cidade}
          menuTexto={m.menu}
          links={visiveis
            .filter((id) => id !== "hero" && s[id]?.rotulo && !vazia(id))
            .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }))}
        />
        <div className="pf-nome-caixa">
          <h1 data-demo-slot="nome" className="pf-nome">
            {medido.linhas.map((linha, i) => (
              <span key={i} className="pf-linha">
                {linha}
                {i < medido.linhas.length - 1 && " "}
              </span>
            ))}
          </h1>
        </div>
        <div className="pf-hero-texto">
          {data.slogan && (
            <p data-demo-slot="slogan" className="pf-slogan">
              {data.slogan}
            </p>
          )}
          {apoio && (
            <p data-demo-slot="secoes.hero.titulo" className="pf-apoio">
              {apoio}
            </p>
          )}
          {s.hero?.rotulo && (
            <p data-demo-slot="secoes.hero.rotulo" className="pf-apoio">
              {s.hero.rotulo}
            </p>
          )}
          {s.hero?.texto && (
            <p data-demo-slot="secoes.hero.texto" className="pf-hero-p">
              {s.hero.texto}
            </p>
          )}
          {fatos.length > 0 && (
            <ul className="pf-fatos">
              {fatos.map(({ it, i }) => (
                <li key={i}>
                  <b data-demo-slot={`secoes.hero.itens.${i}.titulo`}>{it.titulo}</b>{" "}
                  {it.subtitulo && <span data-demo-slot={`secoes.hero.itens.${i}.subtitulo`}>{it.subtitulo}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {abertura[desenho]()}
        <div className="pf-acoes">
          {botao("hero")}
          {visiveis.includes("servicos") && temServicos && s.hero?.ctaSecundaria && (
            <a href="#servicos" data-demo-slot="secoes.hero.ctaSecundaria" className="pf-link">
              {s.hero.ctaSecundaria}
            </a>
          )}
        </div>
      </section>
    ),

    faixa: () =>
      (s.faixa?.itens?.length ?? 0) > 0 && (
        <section {...secao("faixa")}>
          <ul className="pf-faixa-lista">
            {s.faixa.itens!.map((it, i) => (
              <li key={i} data-demo-slot={`secoes.faixa.itens.${i}.titulo`}>
                {it.titulo}
              </li>
            ))}
          </ul>
        </section>
      ),

    numeros: () =>
      !vazia("numeros") && (
        <section {...secao("numeros")}>
          <div className="pf-caixa">
            {titulo("numeros")}
            {lide("numeros")}
            <ul className="pf-numeros-lista">
              {s.numeros.itens!.map((it, i) => (
                <li key={i}>
                  <b data-demo-slot={`secoes.numeros.itens.${i}.titulo`}>{it.titulo}</b>
                  {[it.subtitulo, it.detalhe, it.texto].map(
                    (valor, k) =>
                      valor && (
                        <span key={k} data-demo-slot={`secoes.numeros.itens.${i}.${["subtitulo", "detalhe", "texto"][k]}`}>
                          {valor}
                        </span>
                      ),
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    servicos: () => {
      if (!temServicos) return null;
      const marcavel = desenho === "escolha" || desenho === "tabela";
      return (
        <section {...secao("servicos")}>
          <div className="pf-caixa">
            <div className="pf-servicos-topo">
              {titulo("servicos")}
              {desenho === "escolha" && <ParaQuem />}
              {lide("servicos")}
              {desenho === "tabela" && <Recorte slot="galeria-1" {...comum} repetida classe="pf-senta" />}
            </div>
            {desenho === "visita" && fotosDosServicos("pf-par", [3, 4])}
            <ul className="pf-servicos-lista">
              {data.servicos.map((servico, i) => {
                const slot = FOTO_DO_SERVICO[i];
                const textoNome = <span data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</span>;
                return (
                  <li key={i} style={{ "--i": i } as CSSProperties}>
                    {marcavel && <CaixaDoServico i={i} id={`pf-servico-${i}`} />}
                    {(desenho === "escolha" || desenho === "olhar") && slot && (
                      <Quadro
                        slot={slot}
                        {...comum}
                        repetida={!slot.startsWith("servico-")}
                        classe={desenho === "olhar" ? "pf-fatia" : "pf-mini"}
                      />
                    )}
                    <div className="pf-servico-texto">
                      <h3>{marcavel ? <label htmlFor={`pf-servico-${i}`}>{textoNome}</label> : textoNome}</h3>
                      {servico.descricao && <p data-demo-slot={`servicos.${i}.descricao`}>{servico.descricao}</p>}
                    </div>
                    {preco(servico, i)}
                    {marcavel ? (
                      <span className="pf-visto" aria-hidden="true" />
                    ) : (
                      <LinkDoPedido servico={i} classe="pf-marcar" rotulo={`${m.agendar}: ${servico.nome}`}>
                        {m.agendar}
                      </LinkDoPedido>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="pf-acoes">
              {visiveis.includes("pedido") && s.servicos?.cta ? (
                <a href="#pedido" data-demo-slot="secoes.servicos.cta" className="pf-botao">
                  {s.servicos.cta}
                </a>
              ) : (
                botao("servicos")
              )}
            </div>
            {desenho === "tabela" && fotosDosServicos("pf-celulas", [1, 2, 3, 4])}
          </div>
        </section>
      );
    },

    pedido: () => (
      <section {...secao("pedido")}>
        <div className="pf-caixa">
          <div className="pf-pedido-topo">
            {titulo("pedido")}
            {lide("pedido")}
          </div>
          <div className="pf-ficha">
            <div className="pf-escolhas">
              <fieldset className="pf-grupo pf-grupo-bicho">
                <legend>{f.quemVem}</legend>
                <div>{BICHOS.map((b) => opcao("bicho", b, f.bicho[b], "pedido"))}</div>
              </fieldset>
              <fieldset className="pf-grupo pf-grupo-porte">
                <legend>{f.qualPorte}</legend>
                <div>
                  {PORTES.map((p) =>
                    opcao(
                      "porte",
                      p,
                      f.porte[p],
                      "pedido",
                      desenho === "escolha" && <Quadro slot={FOTO_DO_PORTE[p]} {...comum} repetida />,
                    ),
                  )}
                </div>
              </fieldset>
              {temServicos && (
                <fieldset className="pf-grupo pf-grupo-servicos">
                  <legend>{f.qualServico}</legend>
                  <div>
                    {data.servicos.map((servico, i) => (
                      <div key={i} className="pf-opcao">
                        <CaixaDoServico i={i} id={`pf-pedido-servico-${i}`} />
                        <label htmlFor={`pf-pedido-servico-${i}`}>
                          <span className="pf-opcao-nome">{servico.nome}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
            <div className="pf-envio">
              <p className="pf-envio-rotulo">{agendaPeloSite(agenda?.modo) ? f.seuPedido : f.suaMensagem}</p>
              <MensagemDoPedido />
              {agenda?.vista && (
                <VistaDoPedido>
                  <AgendaAVista agenda={agenda} href={agendar} slot={s.pedido?.cta && "secoes.pedido.cta"} />
                </VistaDoPedido>
              )}
              {botao("pedido")}
            </div>
          </div>
        </div>
      </section>
    ),

    comoFunciona: () =>
      (s.comoFunciona?.itens?.length ?? 0) > 0 && (
        <section {...secao("comoFunciona")}>
          <div className="pf-caixa">
            {titulo("comoFunciona")}
            {lide("comoFunciona")}
            <ol className="pf-etapas">
              {s.comoFunciona.itens!.map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  {desenho === "visita" && FOTO_DA_ETAPA[i] && (
                    <Quadro slot={FOTO_DA_ETAPA[i]} {...comum} repetida classe="pf-cheia" />
                  )}
                  <div className="pf-etapa-texto">
                    <span className="pf-passo" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>{item("comoFunciona", i, it)}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ),

    depoimentos: () =>
      !vazia("depoimentos") && (
        <section {...secao("depoimentos")}>
          <div className="pf-caixa">
            {titulo("depoimentos")}
            {lide("depoimentos")}
            <ul className="pf-falas">
              {data.depoimentos.map((d, i) => (
                <li key={i}>
                  <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{d.texto}</blockquote>
                  <p className="pf-fala-autor">
                    <b data-demo-slot={`depoimentos.${i}.autor`}>{d.autor}</b>
                    {d.contexto && <span data-demo-slot={`depoimentos.${i}.contexto`}>{d.contexto}</span>}
                    {d.nota !== undefined && <span>{m.avaliacaoEstrelas(d.nota)}</span>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    equipe: () =>
      (s.equipe?.itens?.length ?? 0) > 0 && (
        <section {...secao("equipe")}>
          <div className="pf-caixa">
            {titulo("equipe")}
            {lide("equipe")}
            <ul className="pf-equipe-lista">
              {s.equipe.itens!.map((it, i) => (
                <li key={i}>
                  <Quadro slot={`equipe-${i + 1}`} {...comum} />
                  <div className="pf-equipe-texto">{item("equipe", i, it)}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    diferenciais: () =>
      (s.diferenciais?.itens?.length ?? 0) > 0 && (
        <section {...secao("diferenciais")}>
          <div className="pf-caixa">
            <div>
              {titulo("diferenciais")}
              {lide("diferenciais")}
            </div>
            <ul className="pf-saber">
              {s.diferenciais.itens!.map((it, i) => (
                <li key={i}>{item("diferenciais", i, it)}</li>
              ))}
            </ul>
          </div>
        </section>
      ),

    galeria: () => {
      return (
        <section {...secao("galeria")}>
          <div className="pf-caixa">
            {titulo("galeria")}
            {lide("galeria")}
            <ul className="pf-galeria-lista">
              {Array.from({ length: s.galeria?.itens?.length || GALERIA }, (_, i) => {
                const it = s.galeria?.itens?.[i];
                const slot = `galeria-${i + 1}`;
                if (!data.imagens[slot] && !it?.titulo) return null;
                return (
                  <li key={i}>
                    <Quadro slot={slot} {...comum} />
                    {it?.titulo && <div className="pf-legenda">{item("galeria", i, it)}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      );
    },

    ctaFinal: () =>
      s.ctaFinal && (
        <section {...secao("ctaFinal")}>
          <div className="pf-caixa">
            <div>
              {titulo("ctaFinal")}
              {lide("ctaFinal")}
            </div>
            {botao("ctaFinal")}
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section {...secao("contato")}>
          {desenho === "olhar" && <Quadro slot="galeria-5" {...comum} repetida classe="pf-fatia" />}
          <div className="pf-caixa">
            {titulo("contato")}
            {dados.length > 0 && (
              <dl className="pf-dados">
                {dados.map((d) => (
                  <div key={d.slot} data-pf-dado={d.slot} {...(d.slot === "whatsapp" && marcaDoBotao(agenda, d.href, "zap"))}>
                    <dt>{d.rotulo}</dt>
                    <dd>
                      {d.href ? (
                        <a
                          href={d.href}
                          data-demo-slot={d.slot}
                          {...(d.href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
                        >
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
            <div className="pf-acoes">
              {botao("contato")}
              {mapa && s.contato.ctaSecundaria && (
                <a
                  href={mapa}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-demo-slot="secoes.contato.ctaSecundaria"
                  className="pf-link"
                >
                  {s.contato.ctaSecundaria}
                </a>
              )}
            </div>
            <footer className="pf-rodape">
              <p>
                © {new Date().getFullYear()} {nome}.{" "}
                {s.contato.texto && <span data-demo-slot="secoes.contato.texto">{s.contato.texto}</span>}
              </p>
            </footer>
          </div>
        </section>
      ),
  };

  return (
    <div
      style={vars}
      data-pf-desenho={desenho}
      data-pf-fonte={fonteTrocada || !fontes.display.includes("--font-pf-display") ? "trocada" : undefined}
      data-pf-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="pf"
    >
      <style>{folhaNaCor(PETSHOP_DESENHOS[desenho] + (agenda?.vista ? PETSHOP_A_VISTA[desenho] : ""), theme.corSite)}</style>
      <noscript>
        <style>{".pf .pf-escolhas,.pf .pf-input,.pf .pf-visto{display:none}"}</style>
      </noscript>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <ProvedorDoPedido
        servicos={data.servicos.map((x) => x.nome)}
        digitos={digitos}
        telefone={telefone}
        idioma={idioma}
        agenda={soMarcas(agenda)}
      >
        <main>
          {visiveis.map((id) => {
            const tipo = revealDe(id);
            return (
              <SecaoMarcada key={id} id={id} animada={secaoAnimada(data, id)}>
                {tipo === null || vazia(id) ? (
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
      </ProvedorDoPedido>
    </div>
  );
}
