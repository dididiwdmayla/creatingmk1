import { type CSSProperties, type ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import type { DemoItem, Densidade, SkinProps } from "@/lib/demos/types";

import { linkDoWhatsapp } from "../barbearia3/mensagem";
import { medirNome } from "../barbearia3/nome";
import { IMOBILIARIA_DESENHOS } from "./desenhos";
import { BotoesDoFiltro, Contagem, DoMenorAoMaior, Grupo, ImovelDaLista, Posicao, ProvedorDoFiltro } from "./interactive/Filtro";
import { LedEdges } from "./interactive/LedEdges";
import { Nav } from "./interactive/Nav";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { lerImovel, precoDoImovel, type Negocio } from "./propriedade";
import { IMOBILIARIA_SECOES } from "./secoes";
import { descreverImovel, textosImobiliaria } from "./textos";

/**
 * Skin "Imobiliária Curada": quatro imobiliárias de cidade média, cada uma com
 * uma ESTRUTURA de página própria. A pergunta que abre a página, um imóvel por
 * tela, a tabela por preço e a página partida entre comprar e alugar.
 *
 * A marcação é quase toda uma só, e `theme.imobiliaria.desenho` escolhe a folha
 * (./desenhos/); só a ativa vai para o HTML. Nada do ramo é desenhado: o imóvel
 * aparece em foto, e nenhum texto fica por cima dela sem fundo próprio.
 *
 * Todo imóvel tem botão, e o botão diz qual é. O que some inteiro sem o dado:
 * cada linha de contato, o CRECI, a foto que falta e a seção de depoimento.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.25rem, 6vw, 5rem)",
  confortavel: "clamp(3rem, 8vw, 6.5rem)",
  arejada: "clamp(4rem, 11vw, 9rem)",
};

/** Largura/altura do arquivo padrão de cada slot (o SVG tem as mesmas). */
const MEDIDAS: Record<string, readonly [number, number]> = {
  hero: [1400, 1750],
  "imovel-1": [1300, 760],
  "imovel-2": [1000, 1424],
  "imovel-5": [1120, 840],
  "bairro-5": [740, 1050],
  anunciar: [600, 600],
  "depoimento-1": [600, 600],
};
const PADRAO_DE = { imovel: [1400, 1050], bairro: [1000, 1424] } as const;

/** Largura da caixa de cada foto, para o navegador escolher a versão (ver ImagemDemo). */
function larguraDaFoto(slot: string, desenho: string): string {
  if (slot === "depoimento-1") return "96px";
  if (desenho === "lados") return "50vw";
  if (desenho === "preco" && slot.startsWith("bairro-")) return "34vw";
  // Célula de meia tela, mas mais alta que larga: a foto deitada precisa de folga.
  if (desenho === "preco" && slot.startsWith("imovel-")) return "(max-width: 900px) 70vw, 30vw";
  if (slot.startsWith("bairro-")) return desenho === "busca" ? "(max-width: 900px) 96px, 20vw" : "(max-width: 900px) 80vw, 30rem";
  if (slot.startsWith("imovel-") && desenho === "busca") return "(max-width: 900px) 60vw, 34vw";
  return "(max-width: 900px) 100vw, 62vw";
}

function medidasDe(slot: string): readonly [number, number] {
  return MEDIDAS[slot] ?? (slot.startsWith("bairro-") ? PADRAO_DE.bairro : PADRAO_DE.imovel);
}

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

function Botao({
  href,
  slot,
  linha,
  agenda,
  children,
}: {
  href?: string;
  slot: string;
  linha?: boolean;
  agenda?: SkinProps["agenda"];
  children?: ReactNode;
}) {
  if (!href || !children) return null;
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className={linha ? "im-link" : "im-botao"}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {children}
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
  const [largura, altura] = medidasDe(slot);
  return (
    <div
      className={classe ? `im-quadro ${classe}` : "im-quadro"}
      data-im-slot={slot}
      data-im-padrao={src.startsWith("/demos/imobiliaria/") ? "" : undefined}
    >
      <ImagemDemo
        src={src}
        alt={repetida ? "" : (data.imagensAlt?.[slot] ?? "")}
        width={largura}
        height={altura}
        sizes={larguraDaFoto(slot, desenho)}
        eager={eager}
        data-demo-slot={`imagens.${slot}`}
      />
    </div>
  );
}

export function ImobiliariaCurada({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const t = textosImobiliaria(idioma);
  const desenho = theme.imobiliaria?.desenho ?? "busca";
  const s = data.secoes;

  const nome = data.nome.trim();
  const medido = medirNome(nome, desenho === "busca" ? [22, 44] : [12, 24]);
  // Fonte trocada pelo operador é de largura desconhecida: a folha reserva folga.
  const fonteDoNome = heroTitulo.fonte || fontes.display;
  const fonteTrocada = !fonteDoNome.includes("--font-im-display");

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
    // A letra da `preco` é condensada: qualquer outra ocupa bem mais.
    "--folga": !fonteTrocada ? 1 : desenho === "preco" ? 1.7 : 1.3,
    "--av-trocada": fontes.display.includes("--font-im-display") ? 0 : 0.65,
    "--espaco": heroTitulo.espacamento,
  } as CSSProperties;

  /**
   * Por onde se fala: WhatsApp → telefone → WhatsApp sem número, que abre com
   * a mensagem pronta para a pessoa escolher o contato (o mesmo que o botão
   * fixo de toda demo já faz). Por isso todo botão existe sempre.
   */
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  const soTelefone = digitos ? undefined : telefoneHref(data.telefone);
  const falar = (mensagem: string) => soTelefone ?? linkDoWhatsapp(digitos, mensagem);

  const imoveis = data.servicos.map((servico, i) => {
    const ficha = lerImovel(servico.descricao);
    const soAluguel = ficha.negocios.length === 1 && ficha.negocios[0] === "aluguel";
    const preco = precoDoImovel(servico, idioma, moeda, soAluguel ? m.simPorMes : undefined);
    const foto = data.imagens[`imovel-${i + 1}`] ? `imovel-${i + 1}` : undefined;
    return { ...ficha, servico, preco, foto, que: descreverImovel(ficha, servico.nome.trim(), idioma) };
  });
  type ImovelNaPagina = (typeof imoveis)[number];

  /** Dois imóveis que a frase não separa levam o nome junto. */
  const mensagemDo = ({ que, preco, servico }: ImovelNaPagina) => {
    const valor = preco.valor && [preco.prefixo?.toLocaleLowerCase(), `${preco.valor}${preco.sufixo ?? ""}`].filter(Boolean).join(" ");
    const iguais = imoveis.filter((x) => x.que === que && x.preco.valor === preco.valor).length > 1;
    return t.doImovel(iguais ? `${que} (${servico.nome.trim()})` : que, valor);
  };

  /**
   * Os dois lados do negócio. Imóvel que vale para os dois entra em comprar.
   * Ficha que não diz (demo antiga) fica de fora: a página não adivinha.
   */
  const doNegocio = (negocio: Negocio) =>
    imoveis.flatMap((x, i) => ((x.negocios.length > 1 ? "venda" : x.negocios[0]) === negocio ? [i] : []));
  const lados = (
    [
      { negocio: "venda", lado: "a", ancora: "para-comprar", verbo: t.comprar, titulo: t.paraComprar },
      { negocio: "aluguel", lado: "b", ancora: "para-alugar", verbo: t.alugar, titulo: t.paraAlugar },
    ] as const
  ).map((lado) => {
    const lista = doNegocio(lado.negocio);
    const menor = lista
      .map((i) => imoveis[i].preco)
      .filter((p) => p.numero !== undefined)
      .sort((x, y) => x.numero! - y.numero!)[0];
    return { ...lado, lista, menor };
  });
  const semNegocio = imoveis.flatMap((x, i) => (x.negocios.length === 0 ? [i] : []));
  const visiveis = secoesVisiveis(IMOBILIARIA_SECOES, data);
  const apoio = linhaDeApoio(s.hero?.titulo, nome);
  const mapa = data.endereco && `https://maps.google.com/?q=${encodeURIComponent(data.endereco)}`;
  const temDepoimento = data.depoimentos.length > 0;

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
    className: `im-secao im-${id}`,
    "data-im-centro": s[id]?.alinhamento === "centro" ? "" : undefined,
  });

  const titulo = (id: string) =>
    s[id]?.titulo && (
      <h2 data-demo-slot={`secoes.${id}.titulo`} className="im-titulo">
        {s[id].titulo}
      </h2>
    );

  /** Texto corrido opcional de uma seção; o exemplo nem sempre traz, o editor sempre aceita. */
  const lide = (id: string) =>
    s[id]?.texto && (
      <p data-demo-slot={`secoes.${id}.texto`} className="im-lide">
        {s[id].texto}
      </p>
    );

  const linhasDoItem = (id: string, i: number, { subtitulo, detalhe, texto }: DemoItem) =>
    Object.entries({ subtitulo, detalhe, texto }).map(
      ([campo, valor]) =>
        valor && (
          <p key={campo} data-demo-slot={`secoes.${id}.itens.${i}.${campo}`} className={`im-item-${campo}`}>
            {valor}
          </p>
        ),
    );

  const creci = data.registroProfissional?.trim();
  const rotuloCreci = m.registroProfissional === microcopiaDemo("pt-BR").registroProfissional ? "CRECI" : m.registroProfissional;

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco, href: mapa },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.whatsapp && { slot: "whatsapp", rotulo: "WhatsApp", valor: data.whatsapp, href: falar(t.procurar(nome)), conversa: true },
    data.telefone &&
      data.telefone !== data.whatsapp && {
        slot: "telefone",
        rotulo: m.telefone,
        valor: data.telefone,
        href: telefoneHref(data.telefone),
        conversa: true,
      },
    data.instagram && {
      slot: "instagram",
      rotulo: "Instagram",
      valor: data.instagram,
      href: `https://instagram.com/${data.instagram.trim().replace(/^@/, "")}`,
      conversa: true,
    },
    creci && { slot: "registroProfissional", rotulo: rotuloCreci, valor: creci },
  ].filter((d): d is { slot: string; rotulo: string; valor: string; href?: string; conversa?: boolean } => Boolean(d));

  /** Comprimento do preço: as folhas de letra grande tiram o corpo dele daqui. */
  const letrasDo = ({ valor, sufixo }: { valor?: string; sufixo?: string }) =>
    Math.max(10, (valor?.length ?? 0) + (sufixo ? 1.6 : 0));

  const precoNaFicha = ({ prefixo, valor, sufixo }: ImovelNaPagina["preco"], i: number) => (
    <p
      data-demo-slot={`servicos.${i}.preco`}
      className="im-preco"
      style={{ "--letras": letrasDo({ valor, sufixo }) } as CSSProperties}
    >
      {valor ? (
        <>
          {prefixo && <small>{prefixo} </small>}
          <strong>{valor}</strong>
          {sufixo && <small>{sufixo}</small>}
        </>
      ) : (
        <em>{prefixo ?? m.semPreco}</em>
      )}
    </p>
  );

  /** Um imóvel. O miolo é o mesmo nas quatro; cada folha o arruma do seu jeito. */
  const cartao = (i: number, naColuna = false) => {
    const imovel = imoveis[i];
    const fatos = [imovel.quartos, imovel.vagas, imovel.area].filter((f) => f !== undefined);
    const foto = imovel.foto && <Quadro slot={imovel.foto} data={data} desenho={desenho} />;
    const nomeNaFicha = <h3 data-demo-slot={`servicos.${i}.nome`}>{imovel.servico.nome}</h3>;
    // Na coluna de aluguel, "Apartamento para alugar" diz duas vezes.
    const selo = imovel.selo && <p className="im-selo">{naColuna && imovel.negocios.length === 1 ? imovel.tipo : imovel.selo}</p>;
    const numeros = fatos.length > 0 && (
      <p className="im-fatos">
        {fatos.map(({ numero, rotulo }, j) => (
          <span key={j}>
            <b>{numero}</b> {rotulo}
          </span>
        ))}
      </p>
    );
    const extras = imovel.extras.length > 0 && <p className="im-extras">{imovel.extras.join(" · ")}</p>;
    const botao = (
      <Botao agenda={agenda} href={falar(mensagemDo(imovel))} slot="secoes.imoveis.ctaSecundaria">
        {s.imoveis?.ctaSecundaria}
      </Botao>
    );
    if (desenho === "preco") {
      return (
        <ImovelDaLista key={i} i={i} semFoto={!imovel.foto}>
          <div className="im-ficha">
            <div className="im-linha-topo">
              {nomeNaFicha}
              {selo}
              {precoNaFicha(imovel.preco, i)}
            </div>
            {(foto || numeros) && (
              <div className="im-celulas">
                {foto}
                {numeros}
              </div>
            )}
            <div className="im-linha-fim">
              {extras}
              {botao}
            </div>
          </div>
        </ImovelDaLista>
      );
    }
    return (
      <ImovelDaLista key={i} i={i} semFoto={!imovel.foto}>
        {foto}
        <div className="im-ficha">
          {desenho === "catalogo" && <Posicao i={i} idioma={idioma} />}
          {nomeNaFicha}
          {precoNaFicha(imovel.preco, i)}
          {imovel.servico.descricao && (
            <div data-demo-slot={`servicos.${i}.descricao`} className="im-descricao">
              {selo}
              {numeros}
              {extras}
            </div>
          )}
          {botao}
        </div>
      </ImovelDaLista>
    );
  };

  const textoDaAbertura = (
    <div className="im-hero-texto">
      {s.hero?.rotulo && (
        <p data-demo-slot="secoes.hero.rotulo" className="im-hero-rotulo">
          {s.hero.rotulo}
        </p>
      )}
      {data.slogan && (
        <p data-demo-slot="slogan" className="im-slogan">
          {data.slogan}
        </p>
      )}
      {apoio && (
        <p data-demo-slot="secoes.hero.titulo" className="im-apoio">
          {apoio}
        </p>
      )}
      {s.hero?.texto && (
        <p data-demo-slot="secoes.hero.texto" className="im-hero-p">
          {s.hero.texto}
        </p>
      )}
      {creci && (
        <p className="im-creci">
          {!/creci/i.test(creci) && `${rotuloCreci} `}
          <span data-demo-slot="registroProfissional">{creci}</span>
        </p>
      )}
    </div>
  );

  const acoesDaAbertura = (
    <div className="im-acoes">
      {visiveis.includes("imoveis") && imoveis.length > 0 && (
        <Botao agenda={agenda} href="#imoveis" slot="secoes.hero.cta">
          {s.hero?.cta}
        </Botao>
      )}
      {visiveis.includes("anunciar") && (
        <Botao agenda={agenda} href="#anunciar" slot="secoes.hero.ctaSecundaria" linha>
          {s.hero?.ctaSecundaria}
        </Botao>
      )}
    </div>
  );

  /**
   * As duas entradas da abertura, uma por negócio. Na `preco`, com o menor
   * preço de cada; na `lados`, com quantos há, porque ali a porta tem foto e o
   * menor preço pareceria ser o do imóvel fotografado. Sem saber o que é venda e o que é aluguel, sobra a foto.
   */
  const naOrdem = desenho === "preco" ? [lados[1], lados[0]] : lados;
  const portas = naOrdem.filter((l) => l.lista.length > 0 && visiveis.includes("imoveis"));
  const textoDaPorta = ({ verbo, menor }: (typeof lados)[number]) => (
    <>
      <b>{verbo}</b>
      {menor && (
        <span className="im-porta-de">
          {t.aPartirDe}{" "}
          <strong style={{ "--letras": Math.max(...portas.map((p) => (p.menor ? letrasDo(p.menor) : 0))) } as CSSProperties}>
            {menor.valor}
            {menor.sufixo && <small>{menor.sufixo}</small>}
          </strong>
        </span>
      )}
    </>
  );

  const aberturaDoMeio = () => {
    const hero = <Quadro slot="hero" data={data} desenho={desenho} eager classe="im-foto-hero" />;
    if (desenho === "preco") {
      return (
        <div className="im-grade">
          {hero}
          {portas.map((p) => (
            <a key={p.lado} href={`#${p.ancora}`} className="im-porta" data-lado={p.lado}>
              {textoDaPorta(p)}
            </a>
          ))}
        </div>
      );
    }
    if (desenho !== "lados") return hero;
    if (portas.length < 2) return <div className="im-portas">{hero}</div>;
    // De um lado a foto da abertura, do outro a do primeiro imóvel de aluguel.
    const fotoDoLado = [
      data.imagens.hero ? "hero" : imoveis[portas[0].lista[0]].foto,
      portas[1].lista.map((i) => imoveis[i].foto).find(Boolean),
    ];
    return (
      <div className="im-portas">
        {portas.map((p, i) => (
          <a key={p.lado} href={`#${p.ancora}`} className="im-porta" data-lado={p.lado}>
            {fotoDoLado[i] && <Quadro slot={fotoDoLado[i]} data={data} desenho={desenho} eager repetida={fotoDoLado[i] !== "hero"} />}
            <span className="im-porta-texto">
              <b>{p.verbo}</b>
              <span className="im-porta-de">{t.contagem(p.lista.length)}</span>
            </span>
          </a>
        ))}
      </div>
    );
  };

  // "Não achei, me avisa" é conversa: em "Pelo site" a caixa inteira sai, e não só o link.
  const fimDaLista = agenda?.modo !== "site" && (
    <div className="im-fim">
      <Botao agenda={agenda} href={falar(t.procurar(nome))} slot="secoes.imoveis.cta" linha>
        {s.imoveis?.cta}
      </Botao>
    </div>
  );

  const listaDeImoveis = () => {
    if (desenho === "preco") {
      const trechos = [...naOrdem, { ancora: undefined, titulo: undefined, lista: semNegocio }];
      return (
        <>
          {trechos
            .filter(({ lista }) => lista.length > 0)
            .map(({ ancora, titulo: nomeDoTrecho, lista }) => (
              <Grupo key={ancora ?? "resto"} id={ancora} imoveis={lista}>
                {nomeDoTrecho && <p className="im-grupo-titulo">{nomeDoTrecho}</p>}
                <ul className="im-lista" aria-label={nomeDoTrecho}>
                  <DoMenorAoMaior imoveis={lista.map((i) => ({ i, valor: imoveis[i].preco.numero, cartao: cartao(i) }))} />
                </ul>
              </Grupo>
            ))}
          {fimDaLista}
        </>
      );
    }
    if (desenho === "lados") {
      // Sem os dois negócios não há o que separar: as colunas só se alternam.
      const separa = lados.every((l) => l.lista.length > 0);
      const colunas = separa ? lados.map((l) => [...l.lista]) : [0, 1].map((r) => imoveis.map((_, i) => i).filter((i) => i % 2 === r));
      if (separa) for (const i of semNegocio) colunas[colunas[0].length <= colunas[1].length ? 0 : 1].push(i);
      const menor = colunas[0].length < colunas[1].length ? 0 : 1;
      // O título, os imóveis e o fim da lista na coluna mais curta.
      const linhas = Math.max(colunas[1 - menor].length, colunas[menor].length + 1) + 1;
      return (
        <div className="im-colunas">
          {lados.map(({ lado, ancora, titulo: nomeDoLado }, c) => (
            <div key={lado} id={separa ? ancora : undefined} className="im-coluna" data-lado={lado} style={{ "--linhas-da-lista": linhas, "--quantos": Math.max(1, colunas[c].length) } as CSSProperties}>
              {separa && <p className="im-grupo-titulo">{nomeDoLado}</p>}
              <ul className="im-lista" aria-label={separa ? nomeDoLado : undefined}>
                {colunas[c].map((i) => cartao(i, separa))}
              </ul>
              {c === menor && fimDaLista}
            </div>
          ))}
        </div>
      );
    }
    return (
      <>
        <ul className="im-lista">{imoveis.map((_, i) => cartao(i))}</ul>
        {fimDaLista}
      </>
    );
  };

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="im-hero" data-im-sem-foto={data.imagens.hero ? undefined : ""}>
        <Nav
          cidade={data.cidade}
          menuTexto={m.menu}
          links={visiveis
            .filter((id) => id !== "hero" && s[id]?.rotulo && (id !== "depoimento" || temDepoimento))
            .map((id) => ({ href: `#${id}`, label: s[id].rotulo! }))}
        />
        <div className="im-nome-caixa">
          <h1 data-demo-slot="nome" className="im-nome">
            {medido.linhas.map((linha, i) => (
              <span key={i} className="im-linha">
                {linha}
                {i < medido.linhas.length - 1 && " "}
              </span>
            ))}
          </h1>
        </div>
        {aberturaDoMeio()}
        <div className="im-hero-folha">
          {textoDaAbertura}
          {desenho === "busca" && <BotoesDoFiltro eixos={["negocio", "tipo", "quartos"]} idioma={idioma} />}
          {acoesDaAbertura}
        </div>
      </section>
    ),

    imoveis: () =>
      imoveis.length > 0 && (
        <section {...secao("imoveis")}>
          <div className="im-caixa">
            <div className="im-cabeca">
              {titulo("imoveis")}
              {lide("imoveis")}
              {(s.imoveis?.itens?.length ?? 0) > 0 && (
                <ul className="im-notas">
                  {s.imoveis.itens!.map((it, i) => (
                    <li key={i}>
                      <p data-demo-slot={`secoes.imoveis.itens.${i}.titulo`} className="im-item-nome">
                        {it.titulo}
                      </p>
                      {linhasDoItem("imoveis", i, it)}
                    </li>
                  ))}
                </ul>
              )}
              {desenho === "catalogo" && <BotoesDoFiltro eixos={["negocio"]} idioma={idioma} />}
              {desenho === "preco" && <BotoesDoFiltro eixos={["tipo"]} idioma={idioma} />}
              {desenho !== "lados" && <Contagem idioma={idioma} />}
            </div>
            {listaDeImoveis()}
          </div>
        </section>
      ),

    bairros: () =>
      (s.bairros?.itens?.length ?? 0) > 0 && (
        <section {...secao("bairros")}>
          <div className="im-caixa">
            <div className="im-cabeca">
              {titulo("bairros")}
              {lide("bairros")}
            </div>
            <ul className="im-bairros-lista">
              {s.bairros.itens!.map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <Quadro slot={`bairro-${i + 1}`} data={data} desenho={desenho} />
                  <div className="im-bairro-texto">
                    <h3>
                      <a
                        href={falar(t.noLugar(it.titulo))}
                        className="im-toque"
                        data-demo-slot={`secoes.bairros.itens.${i}.titulo`}
                        {...(!soTelefone && { target: "_blank", rel: "noopener noreferrer" })}
                        {...marcaDoBotao(agenda, falar(""), "bairros")}
                      >
                        {it.titulo}
                      </a>
                    </h3>
                    {linhasDoItem("bairros", i, it)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    como: () =>
      (s.como?.itens?.length ?? 0) > 0 && (
        <section {...secao("como")}>
          <div className="im-caixa">
            <div className="im-cabeca">
              {titulo("como")}
              {lide("como")}
            </div>
            <ol className="im-como-lista">
              {s.como.itens!.map((it, i) => (
                <li key={i} style={{ "--i": i } as CSSProperties}>
                  <h3 data-demo-slot={`secoes.como.itens.${i}.titulo`}>{it.titulo}</h3>
                  {linhasDoItem("como", i, it)}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ),

    anunciar: () =>
      s.anunciar && (
        <section {...secao("anunciar")}>
          <div className="im-caixa">
            <Quadro slot="anunciar" data={data} desenho={desenho} />
            <div className="im-anunciar-texto">
              {titulo("anunciar")}
              {lide("anunciar")}
              <Botao agenda={agenda} href={falar(t.anunciar(nome))} slot="secoes.anunciar.cta">
                {s.anunciar.cta}
              </Botao>
            </div>
          </div>
        </section>
      ),

    depoimento: () =>
      temDepoimento && (
        <section {...secao("depoimento")}>
          <div className="im-caixa">
            <div className="im-cabeca">
              {titulo("depoimento")}
              {lide("depoimento")}
            </div>
            <ul className="im-depoimentos">
              {data.depoimentos.map((d, i) => (
                <li key={i}>
                  <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{d.texto}</blockquote>
                  <div className="im-autor">
                    {i === 0 && <Quadro slot="depoimento-1" data={data} desenho={desenho} />}
                    <div>
                      <p data-demo-slot={`depoimentos.${i}.autor`}>{d.autor}</p>
                      {d.contexto && <p data-demo-slot={`depoimentos.${i}.contexto`}>{d.contexto}</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section {...secao("contato")}>
          <div className="im-caixa">
            <div className="im-cabeca">
              {titulo("contato")}
              {lide("contato")}
              <Botao agenda={agenda} href={falar(t.procurar(nome))} slot="secoes.contato.cta">
                {s.contato.cta}
              </Botao>
            </div>
            {(desenho === "lados"
              ? [dados.filter((d) => !d.conversa), dados.filter((d) => d.conversa)]
              : [dados]
            ).map(
              (parte, lado) =>
                parte.length > 0 && (
                  <dl key={lado} className="im-dados" data-lado={desenho === "lados" ? "ab"[lado] : undefined}>
                    {parte.map((d) => (
                      <div key={d.slot} data-im-dado={d.slot} {...(d.slot === "whatsapp" && marcaDoBotao(agenda, d.href, "zap"))}>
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
                ),
            )}
          </div>
          <footer className="im-rodape">
            <p className="im-rodape-nome">{nome}</p>
            <p>
              © {new Date().getFullYear()} {nome}.{" "}
              {s.contato.ctaSecundaria && <span data-demo-slot="secoes.contato.ctaSecundaria">{s.contato.ctaSecundaria}</span>}
            </p>
          </footer>
        </section>
      ),
  };

  return (
    <div
      style={vars}
      data-im-desenho={desenho}
      data-im-fonte={fontes.display.includes("--font-im-display") ? undefined : "trocada"}
      data-im-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="im"
    >
      <style>{IMOBILIARIA_DESENHOS[desenho]}</style>
      <noscript>
        <style>{".im .im-filtro{display:none}"}</style>
      </noscript>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <ProvedorDoFiltro
        fichas={imoveis.map(({ negocios, tipo, quartos }) => ({
          negocios,
          tipo,
          quartos: quartos && Number(quartos.numero.replace(",", ".")),
        }))}
      >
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
      </ProvedorDoFiltro>
    </div>
  );
}
