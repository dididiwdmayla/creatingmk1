import type { CSSProperties, ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { atributosDoAcabamento, comLigacao, marcasDasSecoes, medidasDoNome } from "@/lib/demos/composicao";
import { botaoNoBloco, destaqueDeTexto } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import { marcaDoBotao } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { linhaDeApoio } from "@/lib/demos/montar";
import { formatarPrecoServico, formatarValorMoeda } from "@/lib/demos/precos";
import type { DemoServico, Densidade, SkinProps } from "@/lib/demos/types";
import { AgendaAVista } from "@/components/demos/AgendaAVista";

import { AUTOMOTIVA_A_VISTA } from "./aVista";
import { AUTOMOTIVA_ACABAMENTO_CSS } from "./acabamento";
import { ARTES, caminhoArte, DONA, FOTOS, larguraDaFoto, origemDaImagem, SEM_DONA, type SlotAutomotiva } from "./artes";
import { atributosDaComposicao, AUTOMOTIVA_COMPOSICAO_CSS } from "./composicao";
import { AUTOMOTIVA_FORMATOS } from "./formatos";
import { LedEdges } from "./interactive/LedEdges";
import { larguraDaPalavra } from "./medidas";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { AUTOMOTIVA_SECOES } from "./secoes";
import { AUTOMOTIVA_COMPOSICAO_PADRAO } from "./themes";

/**
 * Skin "Automotiva Reflexo" — estética automotiva, feita do zero para o Radar.
 *
 * Componente PURO e sem script próprio: nada na página depende de rolagem
 * para aparecer, o único movimento é o do farol, que clareia UMA vez na
 * chegada (só na variante `farol`, só com a imagem padrão, por `opacity`).
 * Dúvidas abrem com `<details>` nativo.
 *
 * O desenho de cada seção sai de `theme.automotiva` como `data-ea-*`, lidos por
 * ./composicao.ts — um caminho de render só para as quatro variantes.
 */

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.75rem, 5vw, 4rem)",
  confortavel: "clamp(3.5rem, 6.4vw, 5.5rem)",
  arejada: "clamp(4rem, 7.6vw, 6.75rem)",
};

/** Item de `resultado` → slot de imagem, na ordem do exemplo. */
const SLOTS_RESULTADO: readonly SlotAutomotiva[] = ["pintura", "roda", "interior"];

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). */
function canal(data: SkinProps["data"], mensagem: string): string | undefined {
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  if (digitos) return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
  const telefone = (data.telefone ?? "").replace(/[^\d+]/g, "");
  return telefone ? `tel:${telefone}` : undefined;
}

/** `data-ea-foto`: imagem do cliente. `data-ea-base`: a nossa, foto ou arte. */
const marca = (origem: ReturnType<typeof origemDaImagem>) =>
  origem === "cliente" ? { "data-ea-foto": "" } : { "data-ea-base": origem };

function Botao({ href, texto, slot, agenda }: { href?: string; texto?: string; slot: string; agenda?: SkinProps["agenda"] }) {
  if (!href || !texto) return null;
  return (
    <a
      href={href}
      data-demo-slot={slot}
      className="ea-botao"
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
      {...marcaDoBotao(agenda, href, slot)}
    >
      {texto}
    </a>
  );
}

export function AutomotivaReflexo({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const composicao = theme.automotiva ?? AUTOMOTIVA_COMPOSICAO_PADRAO;
  const { arte } = composicao;
  const s = data.secoes;

  // Nome comprido desce de corpo antes de virar cinco linhas; a palavra mais
  // larga é o teto, para não partir nem passar da coluna (ver ./medidas.ts).
  const porte = data.nome.length <= 12 ? 1 : data.nome.length <= 26 ? 0.8 : 0.62;
  const vars = {
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    "--d-accent-texto": destaqueDeTexto(theme),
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
    "--d-hero-font": heroTitulo.fonte || fontes.display,
    "--d-hero-escala": heroTitulo.escala,
    "--d-hero-espaco": `${heroTitulo.espacamento}em`,
    "--d-sec-y": SECTION_PAD[theme.densidade],
    "--ea-porte": porte,
    "--ea-palavra": larguraDaPalavra(theme.composicao ? comLigacao(data.nome) : data.nome, arte, theme, composicao.abertura).toFixed(3),
    ...medidasDoNome(theme.composicao, data.nome),
  } as CSSProperties;

  const href = canal(data, m.maisInformacoesDe(data.nome));
  const whats = href?.startsWith("https:") ?? false;
  const visiveis = secoesVisiveis(AUTOMOTIVA_SECOES, data);
  const marcas = marcasDasSecoes(AUTOMOTIVA_FORMATOS, theme.composicao, visiveis);

  // Sem override no editor, a seção simplesmente está lá: nada de entrada
  // por rolagem como padrão desta skin.
  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" ? "fade" : null;
  };

  const rotuloHero =
    s.hero?.rotulo && !data.nome.toLocaleLowerCase().includes(s.hero.rotulo.toLocaleLowerCase())
      ? s.hero.rotulo
      : undefined;
  const apoio = linhaDeApoio(s.hero?.titulo, data.nome);

  /**
   * A foto da abertura só se funde à página na abertura para a qual foi feita.
   * Em outra, ou com moldura de fio, entra emoldurada, como a do cliente.
   */
  const fundida = !SEM_DONA.has(composicao.abertura) && DONA[composicao.abertura] === arte && theme.composicao?.acabamento.moldura !== "fio";
  const abertura = fundida ? origemDaImagem(data.imagens.hero ?? "") : "cliente";

  /**
   * Slot de imagem. A foto padrão de cada variante foi feita para se fundir à
   * página dela; a do cliente entra em moldura comum (`data-ea-foto`), na
   * mesma célula. A folha trata os três casos (ver ./composicao.ts).
   */
  const imagem = (slot: SlotAutomotiva, eager = false) => {
    const src = data.imagens[slot];
    if (!src) return null;
    const origem = origemDaImagem(src);
    const medidas = (origem === "arte" ? ARTES : FOTOS)[arte][slot];
    const [largura, altura] = medidas;
    return (
      <span
        className="ea-moldura"
        data-ea-slot={slot}
        {...marca(slot === "hero" ? abertura : origem)}
        {...(theme.composicao && origem === "cliente" && { "data-ea-cliente": "" })}
      >
        <ImagemDemo
          src={src}
          alt={data.imagensAlt?.[slot] ?? ""}
          width={largura}
          height={altura}
          eager={eager}
          sizes={larguraDaFoto(arte, slot === "hero" ? composicao.abertura : composicao.resultado, slot, medidas)}
          data-demo-slot={`imagens.${slot}`}
        />
        {origem === "arte" && slot === "hero" && arte === "farol" && abertura === "arte" && (
          <ImagemDemo
            src={caminhoArte(arte, "hero-luz")}
            alt=""
            width={largura}
            height={altura}
            eager
            className="ea-luz"
          />
        )}
      </span>
    );
  };

  const preco = (servico: DemoServico, i: number) => {
    const completo = formatarPrecoServico(servico, idioma, moeda);
    if (!completo) return null;
    const prefixo = servico.precoPrefixo?.trim();
    return (
      <p className="ea-preco" data-demo-slot={`servicos.${i}.preco`} data-ea-numero={servico.precoValor === undefined ? undefined : ""}>
        {servico.precoValor !== undefined && prefixo ? (
          <>
            <small>{prefixo}</small> {formatarValorMoeda(servico.precoValor, idioma, moeda)}
          </>
        ) : (
          completo
        )}
      </p>
    );
  };

  const dados = [
    data.telefone && {
      slot: "telefone",
      rotulo: m.telefone,
      valor: data.telefone,
      href: `tel:${data.telefone.replace(/[^\d+]/g, "")}`,
    },
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.instagram && {
      slot: "instagram",
      rotulo: "Instagram",
      valor: data.instagram,
      href: `https://instagram.com/${data.instagram.trim().replace(/^@/, "")}`,
    },
  ].filter((d): d is { slot: string; rotulo: string; valor: string; href?: string } => Boolean(d));

  const titulo = (id: string) => (
    <div className="ea-cabeca">
      {s[id]?.titulo && <h2 data-demo-slot={`secoes.${id}.titulo`}>{s[id].titulo}</h2>}
      {s[id]?.texto && (
        <p data-demo-slot={`secoes.${id}.texto`} className="ea-lide">
          {s[id].texto}
        </p>
      )}
    </div>
  );

  const secoes: Record<string, () => ReactNode> = {
    hero: () => (
      <section id="topo" className="ea-hero" {...marca(abertura)}>
        <header className="ea-topo">
          <p className="ea-topo-lugar">
            {rotuloHero && <span data-demo-slot="secoes.hero.rotulo">{rotuloHero}</span>}
            {data.cidade && <span data-demo-slot="cidade">{data.cidade}</span>}
          </p>
          <nav>
            {visiveis
              .filter((id) => id !== "hero" && s[id]?.rotulo)
              .map((id) => (
                <a key={id} href={`#${id}`}>
                  {s[id].rotulo}
                </a>
              ))}
          </nav>
        </header>
        <div className="ea-hero-nome">
          <h1 data-demo-slot="nome">{data.nome}</h1>
        </div>
        <div className="ea-hero-arte">{imagem("hero", true)}</div>
        <div className="ea-hero-fala">
          {apoio && (
            <p data-demo-slot="secoes.hero.titulo" className="ea-hero-apoio">
              {apoio}
            </p>
          )}
          {s.hero?.texto && (
            <p data-demo-slot="secoes.hero.texto" className="ea-hero-texto">
              {s.hero.texto}
            </p>
          )}
          <Botao agenda={agenda} href={href} texto={s.hero?.cta} slot="secoes.hero.cta" />
        </div>
        {(s.hero?.itens?.length ?? 0) > 0 && (
          <ul className="ea-partes">
            {s.hero.itens!.map((item, i) => (
              <li key={i}>
                <strong data-demo-slot={`secoes.hero.itens.${i}.titulo`}>{item.titulo}</strong>
                {item.texto && <span data-demo-slot={`secoes.hero.itens.${i}.texto`}>{item.texto}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    ),

    servicos: () =>
      s.servicos && (
        <section id="servicos" className="ea-secao ea-servicos">
          <div className="ea-caixa">
            {titulo("servicos")}
            <ul className="ea-servicos-lista">
              {data.servicos.map((servico, i) => (
                <li key={i}>
                  <h3 data-demo-slot={`servicos.${i}.nome`}>{servico.nome}</h3>
                  {servico.descricao && (
                    <p data-demo-slot={`servicos.${i}.descricao`} className="ea-descricao">
                      {servico.descricao}
                    </p>
                  )}
                  {preco(servico, i)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ),

    resultado: () =>
      s.resultado && (
        <section id="resultado" className="ea-secao ea-resultado">
          <div className="ea-caixa">
            {titulo("resultado")}
            <div className="ea-fotos">
              {SLOTS_RESULTADO.map((slot, i) => {
                const item = s.resultado.itens?.[i];
                return (
                  <figure key={slot} data-ea-peca={slot}>
                    {imagem(slot)}
                    {item && (
                      <figcaption>
                        <strong data-demo-slot={`secoes.resultado.itens.${i}.titulo`}>{item.titulo}</strong>
                        {item.texto && (
                          <span data-demo-slot={`secoes.resultado.itens.${i}.texto`}>{item.texto}</span>
                        )}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
            {/* Só avaliação cadastrada pelo operador: o exemplo nasce sem nenhuma. */}
            {data.depoimentos.length > 0 && (
              <ul className="ea-provas">
                {data.depoimentos.map((prova, i) => (
                  <li key={i}>
                    <blockquote data-demo-slot={`depoimentos.${i}.texto`}>{prova.texto}</blockquote>
                    <p>
                      <span data-demo-slot={`depoimentos.${i}.autor`}>{prova.autor}</span>
                      {prova.contexto && <span data-demo-slot={`depoimentos.${i}.contexto`}>{prova.contexto}</span>}
                      {prova.nota !== undefined && <span>{m.avaliacaoEstrelas(prova.nota)}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ),

    processo: () =>
      s.processo && (
        <section id="processo" className="ea-secao ea-processo">
          <div className="ea-caixa">
            {titulo("processo")}
            <ol className="ea-etapas">
              {(s.processo.itens ?? []).map((item, i) => (
                <li key={i} style={{ "--ea-i": i } as CSSProperties}>
                  <span className="ea-etapa-numero" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 data-demo-slot={`secoes.processo.itens.${i}.titulo`}>{item.titulo}</h3>
                  {item.texto && <p data-demo-slot={`secoes.processo.itens.${i}.texto`}>{item.texto}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ),

    duvidas: () =>
      s.duvidas && (
        <section id="duvidas" className="ea-secao ea-duvidas">
          <div className="ea-caixa">
            {titulo("duvidas")}
            <div className="ea-duvidas-lista">
              {(s.duvidas.itens ?? []).map((item, i) => {
                const pergunta = <h3 data-demo-slot={`secoes.duvidas.itens.${i}.titulo`}>{item.titulo}</h3>;
                const resposta = item.texto && (
                  <p data-demo-slot={`secoes.duvidas.itens.${i}.texto`}>{item.texto}</p>
                );
                return composicao.duvidas === "aberta" ? (
                  <div key={i} className="ea-duvida">
                    {pergunta}
                    {resposta}
                  </div>
                ) : (
                  // `name` comum: o navegador mantém uma aberta por vez, sem script.
                  <details key={i} name="ea-duvidas" open={i === 0} className="ea-duvida">
                    <summary>
                      {pergunta}
                      <span className="ea-duvida-sinal" aria-hidden="true" />
                    </summary>
                    {resposta}
                  </details>
                );
              })}
            </div>
          </div>
        </section>
      ),

    contato: () =>
      s.contato && (
        <section id="contato" className="ea-secao ea-contato">
          <div className="ea-caixa">
            <div className="ea-contato-chamada">
              {titulo("contato")}
              <AgendaAVista agenda={agenda} href={href} slot={whats ? "secoes.contato.cta" : "secoes.hero.cta"} />
              <Botao
                agenda={agenda}
                href={href}
                texto={whats ? s.contato.cta : s.hero?.cta}
                slot={whats ? "secoes.contato.cta" : "secoes.hero.cta"}
              />
            </div>
            {dados.length > 0 && (
              <dl className="ea-dados">
                {dados.map((d) => (
                  <div key={d.slot} data-ea-dado={d.slot}>
                    <dt>{d.rotulo}</dt>
                    <dd data-demo-slot={d.slot}>{d.href ? <a href={d.href}>{d.valor}</a> : d.valor}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      ),
  };

  return (
    <div
      style={vars}
      {...atributosDaComposicao(composicao)}
      {...atributosDoAcabamento(theme.composicao, data.nome)}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      data-ea-alinha={heroTitulo.alinhamento}
      data-ea-imagem={abertura}
      data-ea-cor={theme.corSite ? "" : undefined}
      className="ea"
    >
      <style>{AUTOMOTIVA_COMPOSICAO_CSS + (theme.composicao ? AUTOMOTIVA_ACABAMENTO_CSS : "") + (agenda?.vista ? AUTOMOTIVA_A_VISTA : "")}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <main>
        {composicao.abertura === "pista" && <span className="ea-rastro" aria-hidden="true" />}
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
      <footer className="ea-rodape">
        <div className="ea-caixa">
          <p className="ea-rodape-nome">{data.nome}</p>
          {data.slogan && <p data-demo-slot="slogan">{data.slogan}</p>}
          <p>
            © {new Date().getFullYear()} {data.nome}
          </p>
        </div>
      </footer>
    </div>
  );
}
