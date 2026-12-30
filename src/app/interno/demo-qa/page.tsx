import type { Viewport } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { agendaParaSkin, contatoDaPagina, CSS_SEM_ZAP, modoNaPublica } from "@/lib/demos/agendaNaPagina";
import { modoAgendaValido } from "@/lib/demos/agendaPor";
import { BarraNavegador } from "@/lib/demos/barra/BarraNavegador";
import { barraModoEfetivo, barraModoValido, corDaBarra } from "@/lib/demos/barra/modos";
import { cssPlanoDaPagina } from "@/lib/demos/barra/plano";
import { resolverCamadaEfeito } from "@/lib/demos/efeitos/camada";
import { EfeitoCamada } from "@/lib/demos/efeitos/EfeitoCamada";
import { resolverEfeitoFundo } from "@/lib/demos/efeitos/registry";
import { fontesEscolhidas } from "@/lib/demos/fontes";
import { montarDemoDataAvulsa, patchIdentidadeAvulsa } from "@/lib/demos/avulsas/identidade";
import { montarDemoData } from "@/lib/demos/montar";
import { codigoDaComposicao } from "@/lib/demos/composicao";
import { getSkin } from "@/lib/demos/registry";
import { exemploDaSkin, varianteEfetiva } from "@/lib/demos/variantes";
import { fontesDaDemo, resolverVisual } from "@/lib/demos/visual";
import type { EfeitoIntensidade } from "@/lib/demos/efeitos/types";
import { modoValido } from "@/lib/demos/cores/modos";
import { ALINHAMENTOS } from "@/lib/demos/types";
import type { Alinhamento, CoresModoValor, DemoData, ImagensModo, LedPreset, TemaPatch } from "@/lib/demos/types";
import { demoCoreFontsClassName, resolveExtraFontClassNames } from "@/app/demo/fonts";
import { agendaDaPagina, comAgendaAVista } from "@/app/demo/publica";
import { AgendaDaPagina } from "@/components/simulacao/publico/AgendaDaPagina";
import { BotaoWhatsapp } from "@/components/demos/BotaoWhatsapp";
import { FocoDasFotos } from "@/components/demos/FocoDasFotos";

import { composicaoDoHarness, dadosDificeis } from "./composicao";

/**
 * Harness interno de AVALIAÇÃO VISUAL da camada decorativa (efeitos de
 * fundo + estilos de LED) sobre uma skin real. Irmã de /interno/efeitos —
 * aquela isola cada efeito em painéis de fundo chapado (bom pra comparar
 * efeitos entre si), esta renderiza a MESMA árvore da rota pública
 * (`<Skin>` + `<EfeitoDinamico>` como sibling; o LED já vem embutido no
 * `Skin.tsx` de cada skin), que é onde os defeitos de acabamento aparecem:
 * aresta dura contra o conteúdo, opacidade alta por cima de texto, faixa
 * do LED cortando a página.
 *
 * Não toca no Firestore: skin, preset, efeito, intensidade e LED vêm
 * SÓ da query string, sobre o `demoDataExemplo` da própria skin — nenhum
 * lead precisa existir, nenhuma demo precisa estar salva. Protegida pela
 * sessão como o resto do app (o proxy cobre /interno por padrão), então
 * pode ficar no repo: é o que torna o laço de verificação visual
 * (`scripts/qa-visual.mjs`) reproduzível sem rota temporária nem exceção
 * no proxy — ver "Verificação da UI" em ARCHITECTURE.md.
 *
 * Query string (tudo opcional):
 *   skin=<id>            default: barbearia-editorial
 *   preset=<themeId>     default: o themeDefault da skin
 *   efeito=<id>|nenhum   default: nenhum
 *   intensidade=0..3     default: o default do nicho
 *   led=desligado|sutil|marcante
 *   ledEstilo=barra|dissipado|cantos|moldura
 *   corModo=<modo>       modo de cor do   const efeitoFundo = resolverEfeitoFundo(
    theme.fundoEfeito,
    patch.fundoEfeitoIntensidade,
    skin.nicho,
  );
  const camada = resolverCamadaEfeito({
    paleta: theme.paleta,
    efeitoId: efeitoFundo?.efeito.id,
    efeitoCores: theme.efeitoCores,
    auraCores: undefined,
    modosReprovados: varianteEfetiva(skin, texto(query.preset))?.modosDeCorReprovados,
  });

 (tema/fixa/transicao/iridescente/arco-iris)
 *   cores=#aabbcc,#...   cores do modo do efeito (1 em "fixa", 2-3 em "transicao")
 *   ledCorModo=<modo>    idem para o LED
 *   ledCores=#aabbcc,#...
 *   semAnim=id1,id2      seções com a animação DESLIGADA (DemoSecao.animacao)
 *   imagens=foto|grafico modo de base das imagens (DemoData.imagensModo)  default: foto
 *   intro=0              desliga a splash de abertura (default nas capturas)
 *   barra=<modo>         modo da cor da barra (automatico/fundo/destaque/personalizada)
 *   barraCor=#aabbcc     cor do modo "personalizada"
 *   avulsa=1             monta como DEMO AVULSA (identidade em branco — ver abaixo)
 *   identidade=cheia     com avulsa=1, preenche os campos de identidade
 *   identidade=minima    com avulsa=1, só o telefone (o lead mais pobre que ainda tem contato)
 *   nome=<texto>         com avulsa=1, o nome digitado (default "Negócio Avulso")
 *   titulo=<texto>       texto do título hero (`secoes.hero.titulo`); "\n" quebra linha
 *   heroFonte=<id>       id da lista curada para `heroTitulo.fonte` (seletor do editor)
 *   heroEscala=<num>     `heroTitulo.escala` (recortada por heroEscalaLimites)
 *   heroEspacamento=<num> `heroTitulo.espacamento` (entre-letras em em, somado ao da skin)
 *   heroAlinhamento=esquerda|centro|direita
 *   site=<hex>           cor do site (`TemaPatch.corSite`), com ou sem "#"
 *   agenda=site|whatsapp|ambos   como o cliente agenda (LeadDemo.agendaPor)
 *   horas=0|HH:MM-HH:MM  funcionamento conhecido (default ter a sáb, 9h às 19h; 0 = nenhum)
 *   dias=0123456         em que dias ele abre
 *   contato=telefone     sem WhatsApp, só o telefone
 *   idioma=, moeda=      da folha e dos rótulos fixos
 *   comp=…               composição: código, trocas ou sorteio (ver ./composicao.ts)
 *   servicos, semPreco, fotos   dados difíceis (idem)
 *   video=<url>          `videos.titulo` — vídeo-no-título sem precisar de upload/lead
 */

export const dynamic = "force-dynamic";

/**
 * Identidade digitada de mentira, para o lado "com dado" da comparação de
 * `avulsa=1&identidade=cheia`. Não é dado de negócio nenhum — é o
 * contraponto do lado em branco, que é o que interessa julgar.
 */
const IDENTIDADE_DE_EXEMPLO = {
  endereco: "Rua Digitada, 100 — Centro",
  cidade: "Maringá - PR",
  telefone: "(44) 3222-1111",
  whatsapp: "+55 44 99999-0000",
  horarios: "Terça a sábado, 9h às 19h",
  instagram: "@negocioavulso",
  registroProfissional: "Registro 0.000",
};

/**
 * O nome é OBRIGATÓRIO na criação de uma avulsa de verdade — sem ele não
 * há título hero nem rótulo na listagem. O harness segue a mesma regra:
 * mesmo no lado "em branco" o nome está lá, senão a captura mostraria a
 * marca do template e a comparação viraria outra coisa.
 */
const NOME_AVULSA_PADRAO = "Negócio Avulso";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/**
 * A cor da barra sai daqui pelo MESMO caminho da rota pública
 * (`corDaBarra` no `generateViewport`) — é o que permite ao laço
 * (`qa-visual.mjs --so=barra`) medir a rampa de cor num harness sem banco
 * e ainda estar medindo o produto.
 */
export async function generateViewport({ searchParams }: Props): Promise<Viewport> {
  const query = await searchParams;
  const skin = getSkin(texto(query.skin) ?? "barbearia-editorial");
  if (!skin) return {};
  const patch = { ...barraDaQuery(query), ...corSiteDaQuery(query) };
  const { theme } = resolverVisual(skin, {
    themeId: texto(query.preset),
    tema: patch,
  });
  return { themeColor: corDaBarra(theme) };
}

/** Só o pedaço de `TemaPatch` que a barra usa (a query inteira vira patch abaixo). */
function barraDaQuery(query: { [key: string]: string | string[] | undefined }): TemaPatch {
  const modo = texto(query.barra);
  if (!barraModoValido(modo)) return {};
  return { barraCor: { modo, cor: texto(query.barraCor) } };
}

/** "Cor do site" da aba Tema. O "#" some fácil numa URL, então ele é opcional. */
function corSiteDaQuery(query: { [key: string]: string | string[] | undefined }): TemaPatch {
  const cor = texto(query.site);
  return cor ? { corSite: `#${cor.replace(/^#/, "")}` } : {};
}

/** Bloco "Título principal (hero)" da aba Tema, montado da query. */
function heroTituloDaQuery(query: {
  [key: string]: string | string[] | undefined;
}): Pick<TemaPatch, "heroTitulo"> {
  const fonte = texto(query.heroFonte);
  const escala = numero(query.heroEscala);
  const espacamento = numero(query.heroEspacamento);
  const bruto = texto(query.heroAlinhamento);
  const alinhamento = (ALINHAMENTOS as readonly string[]).includes(bruto ?? "")
    ? (bruto as Alinhamento)
    : undefined;
  const heroTitulo = {
    ...(fonte && { fonte }),
    ...(escala !== undefined && { escala }),
    ...(espacamento !== undefined && { espacamento }),
    ...(alinhamento && { alinhamento }),
  };
  return Object.keys(heroTitulo).length > 0 ? { heroTitulo } : {};
}

function numero(valor: string | string[] | undefined): number | undefined {
  const bruto = texto(valor);
  if (bruto === undefined) return undefined;
  const n = Number(bruto);
  return Number.isFinite(n) ? n : undefined;
}

function texto(valor: string | string[] | undefined): string | undefined {
  return typeof valor === "string" && valor !== "" ? valor : undefined;
}

function intensidadeDaQuery(valor: string | undefined): EfeitoIntensidade | undefined {
  if (valor === undefined) return undefined;
  const n = Number(valor);
  return n === 0 || n === 1 || n === 2 || n === 3 ? n : undefined;
}

function ledDaQuery(valor: string | undefined): LedPreset | undefined {
  return valor === "desligado" || valor === "sutil" || valor === "marcante" ? valor : undefined;
}

/** modo + lista de cores da query → o mesmo valor que o editor persiste. */
function coresModoDaQuery(
  modo: string | undefined,
  cores: string | undefined,
): CoresModoValor | undefined {
  if (!modoValido(modo)) return undefined;
  return { modo, cores: cores?.split(",").map((c) => c.trim()).filter(Boolean) };
}

export default async function DemoQaPage({ searchParams }: Props) {
  const query = await searchParams;

  const skin = getSkin(texto(query.skin) ?? "barbearia-editorial");
  if (!skin) notFound();

  // Mesma cadeia da rota pública: preset ← TemaPatch (aqui montado da
  // query em vez de vir do Firestore) → aplicarTema → resolverEfeitoFundo.
  const patch: TemaPatch = {
    fundoEfeito: texto(query.efeito),
    fundoEfeitoIntensidade: intensidadeDaQuery(texto(query.intensidade)),
    led: ledDaQuery(texto(query.led)),
    ledEstilo: texto(query.ledEstilo),
    efeitoCores: coresModoDaQuery(texto(query.corModo), texto(query.cores)),
    ledCores: coresModoDaQuery(texto(query.ledCorModo), texto(query.ledCores)),
    intro: texto(query.intro) === "0" ? false : undefined,
    // Fonte do título hero: mesmo caminho do editor (id da lista curada →
    // aplicarTema resolve pro valor CSS), pra o laço poder provar que o
    // seletor de fontes de título alcança o título de cada skin.
    // Fonte/escala/espaçamento/alinhamento do título: os quatro controles
    // do bloco "Título principal (hero)". Vão juntos num heroTitulo só —
    // declarar dois espalhados faria o segundo apagar o primeiro.
    ...heroTituloDaQuery(query),
    ...barraDaQuery(query),
    ...corSiteDaQuery(query),
  };
  // Seções com animação desligada (item "Animação por seção"): mesmo
  // caminho do editor — um patch em `dados.secoes.{id}.animacao`.
  const semAnim = (texto(query.semAnim) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  // imagensModo: mesma resolução da rota pública (montarDemoData) — foto de
  // produção ou SVG do exemplo, sem precisar de lead/upload nenhum.
  const imagensModo: ImagensModo = texto(query.imagens) === "grafico" ? "grafico" : "foto";
  // Título hero e vídeo-no-título pela query: os dois nascem de dado do
  // LEAD na rota pública (`dadosDoLead` quebra o nome em duas linhas;
  // `videos.titulo` vem de upload), então sem isso o harness não consegue
  // exercitar nome curto × nome longo × vídeo — exatamente a matriz em que
  // a camada de mídia do título pode divergir da caixa de texto.
  const tituloHero = texto(query.titulo)?.replace(/\\n/g, "\n");
  const videoTitulo = texto(query.video);
  // DEMO AVULSA (`avulsa=1`): a montagem passa pela camada de identidade
  // em branco, exatamente como /demo/avulsa/[id]. É o que permite o laço
  // visual (`qa-visual.mjs --so=avulsa`) julgar a coisa que só uma
  // captura julga — se a página se sustenta com telefone, endereço,
  // horário e Instagram AUSENTES, em vez de abrir buraco no rodapé ou
  // deixar um rótulo órfão. `identidade=cheia` é o outro lado da
  // comparação: a mesma skin com todos os campos preenchidos.
  const comoAvulsa = texto(query.avulsa) === "1";
  const identidadeCheia = texto(query.identidade) === "cheia";
  const identidadeAvulsa = comoAvulsa
    ? patchIdentidadeAvulsa({
        nome: texto(query.nome) ?? NOME_AVULSA_PADRAO,
        ...(identidadeCheia && IDENTIDADE_DE_EXEMPLO),
        ...(texto(query.identidade) === "minima" && { telefone: IDENTIDADE_DE_EXEMPLO.telefone }),
      })
    : undefined;
  const patchDados = {
      imagensModo,
      ...(videoTitulo && { videos: { titulo: videoTitulo } }),
      ...((semAnim.length > 0 || tituloHero !== undefined) && {
        secoes: {
          ...Object.fromEntries(semAnim.map((id) => [id, { animacao: false }])),
          ...(tituloHero !== undefined && {
            hero: {
              ...(semAnim.includes("hero") && { animacao: false }),
              titulo: tituloHero,
            },
          }),
        },
      }),
      ...identidadeAvulsa,
      ...dadosDificeis(
        exemploDaSkin(skin, texto(query.preset)),
        { servicos: texto(query.servicos), semPreco: texto(query.semPreco), fotos: texto(query.fotos), depoimentos: texto(query.depoimentos) },
        `http://${(await headers()).get("host")}`,
      ),
      // O título hero da query (se houver) vence a quebra automática do
      // nome — é o parâmetro que existe pra exercitar nome curto × longo.
      ...(tituloHero !== undefined && {
        secoes: {
          ...Object.fromEntries(semAnim.map((id) => [id, { animacao: false }])),
          hero: {
            ...(semAnim.includes("hero") && { animacao: false }),
            titulo: tituloHero,
          },
        },
      }),
  };
  const montarCom = (base: DemoData) =>
    comoAvulsa
      ? montarDemoDataAvulsa(base, patchDados, skin.id)
      : montarDemoData(base, undefined, patchDados, skin.id);
  const agendaPor = modoAgendaValido(query.agenda) ? query.agenda : undefined;
  const { theme, exemplo, composicao, fontesExtras } = resolverVisual(skin, {
    // `preset` no harness é o id da VARIANTE quando a skin tem o eixo.
    themeId: texto(query.preset),
    tema: patch,
    agendaPor,
    composicao: composicaoDoHarness(
      skin,
      texto(query.preset),
      texto(query.comp),
      texto(query.direcao),
      () => montarCom(exemploDaSkin(skin, texto(query.preset))),
    ),
  });
  const montados = montarCom(exemplo);
  const dados = texto(query.contato) === "telefone" ? { ...montados, whatsapp: "" } : montados;
  const marcas = contatoDaPagina(dados)
    ? agendaParaSkin(skin, texto(query.preset), modoNaPublica(agendaPor))
    : undefined;
  const idioma = skin.localeFixo?.idioma ?? texto(query.idioma) ?? "pt-BR";
  const [abre, fecha] = (texto(query.horas) ?? "09:00-19:00").split("-");
  const semVista = agendaDaPagina(skin, marcas, {
    demo: {
      themeId: texto(query.preset),
      ...(fecha && {
        simulacao: { funcionamento: { dias: [...(texto(query.dias) ?? "23456")].map(Number), abre, fecha } },
      }),
    },
    data: dados,
    theme,
    idioma,
    moeda: skin.localeFixo?.moeda ?? texto(query.moeda) ?? "BRL",
    nome: dados.nome,
  });
  // `agora=`: um relógio parado, para a captura e a altura saírem sempre iguais.
  const parado = Date.parse(texto(query.agora) ?? "");
  const { agenda, publica } = comAgendaAVista(skin, marcas, semVista, Number.isNaN(parado) ? undefined : parado);

  const efeitoFundo = resolverEfeitoFundo(
    theme.fundoEfeito,
    patch.fundoEfeitoIntensidade,
    skin.nicho,
  );
  const camada = resolverCamadaEfeito({
    paleta: theme.paleta,
    efeitoId: efeitoFundo?.efeito.id,
    efeitoCores: theme.efeitoCores,
    auraCores: undefined,
    modosReprovados: varianteEfetiva(skin, texto(query.preset))?.modosDeCorReprovados,
  });

  // Mesma cadeia da rota pública (fontesEscolhidas): sem isso, uma fonte
  // curada que não é default de preset nenhum (carregada sob demanda — ver
  // fonts/registry) não teria a var --font-demo-* definida aqui, e o laço
  // mediria a falta da fonte como se fosse defeito da skin.
  const extraFontClassName = await resolveExtraFontClassNames(fontesEscolhidas(patch));

  // Mesma cadeia da rota pública (fontesVariante): a fonte DEFAULT da
  // variante pedida na query, sem o que o laço mediria fallback do sistema
  // como se fosse a fonte da variante.
  const varianteFontClassName = await fontesDaDemo(skin, texto(query.preset), fontesExtras);

  // `await` antes de montar o elemento — mesmo motivo de resolverDemo em
  // app/demo/comum.tsx (ver o comentário de SkinDefinition.componente).
  const Skin = await skin.componente();
  return (
    <div
      className={`${demoCoreFontsClassName} ${extraFontClassName} ${varianteFontClassName}`}
      data-qa-comp={composicao && skin.composicao && codigoDaComposicao(skin.composicao, composicao)}
    >
      {/* Mesma cadeia da rota pública — ver lib/demos/barra/plano.ts. */}
      <style>{cssPlanoDaPagina(corDaBarra(theme))}</style>
      <FocoDasFotos data={dados} />
      {agenda?.modo === "site" && <style>{CSS_SEM_ZAP}</style>}
      <Skin data={dados} theme={theme} agenda={agenda} {...(query.idioma && { idioma })} {...(texto(query.moeda) && { moeda: texto(query.moeda) })} />
      <BotaoWhatsapp skinId={skin.id} theme={theme} whatsapp={dados.whatsapp} agenda={agenda} />
      {barraModoEfetivo(theme) === "automatico" && (
        <BarraNavegador corInicial={corDaBarra(theme)} />
      )}
      {efeitoFundo && (
        // Sibling da skin e resolvido por EfeitoCamada — exatamente como
        // /demo/[leadId] faz (ver o comentário lá sobre nunca chamar
        // getEfeitoComponenteDinamico direto de um Server Component).
        <EfeitoCamada
          id={efeitoFundo.efeito.id}
          intensidade={efeitoFundo.intensidade}
          cores={camada.cores}
          coresCss={camada.coresCss}
          coresAnimacao={camada.coresAnimacao}
        />
      )}
      {publica && <AgendaDaPagina dados={publica} classeDeFontes="" />}
    </div>
  );
}
