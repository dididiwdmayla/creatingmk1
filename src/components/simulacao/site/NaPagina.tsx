"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef } from "react";

import { lerAncora, voltarAncora, type Ancora } from "@/lib/demos/ancora";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";
import { falasDe } from "@/lib/simulacao/falas";
import { itensDoSite, novosNoSite, type ConfigSite, type EstadoSite } from "@/lib/simulacao/modulos/site";
import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";
import {
  assinaturaDaPagina,
  caraDe,
  cookieDoSite,
  fotosNaPagina,
  lerAssinatura,
  MAX_COOKIE,
  origemNaPagina,
} from "@/lib/simulacao/site";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import { DURACAO_SESSAO_MS, type ConfigSessao } from "@/lib/simulacao/tipos";

import { useCanal } from "../comum";
import { ATRIBUTO_CAMADA } from "../interceptacao";
import { useFotosDaPagina } from "./fotosDaPagina";

/** As mudanças do dono aparecendo na página do cliente. */
export function SiteNaPagina({
  canal,
  dados,
  coberta = false,
}: {
  canal: CanalSimulacao;
  dados: DadosDaApresentacao;
  /** Há uma folha ou o painel na frente: o destaque da foto nova espera. */
  coberta?: boolean;
}) {
  const { config, modulos } = useCanal(canal).estado;
  const site = config.site;
  const estado = modulos.site;
  const { sitePintado, aparencia } = dados;
  // O que a página tem escrito AGORA: até ela se refazer, os espaços são estes.
  const pintado = useMemo(() => lerAssinatura(sitePintado, site), [sitePintado, site]);
  const esperam = novosNoSite(estado ?? {}).flatMap(({ novo }) => novo.foto ?? []);

  usePaginaEmDia(assinaturaDaPagina(estado), dados, async () => {
    // O item novo entra já com a foto: a página espera por ela, sem travar.
    const fotos = Promise.all(esperam.map((id) => canal.arquivos.abrir(id)));
    await Promise.race([fotos, new Promise((r) => setTimeout(r, ESPERA_DA_FOTO_MS))]);
  });
  useFotosDaPagina(site && estado ? fotosNaPagina(site, estado, pintado) : [], {
    arquivos: canal.arquivos,
    adiantar: esperam,
    pintado: sitePintado,
    coberta,
    cor: aparencia.cores.destaque,
  });

  const marcados = site ? itensMarcados(config, estado, pintado) : [];
  useEtiquetas(marcados);
  return marcados.length > 0 && <style>{estiloDasEtiquetas(aparencia)}</style>;
}

const ESPERA_DA_FOTO_MS = 4_000;

/** Um item com algo a dizer no cartão dele. */
interface Marcado {
  nomes: string[];
  origens: string[];
  /** Vai por cima da foto; em cartão sem foto, vira selo. */
  carimbo?: string;
  selo?: string;
  /** Não se escolhe hoje: os botões do cartão param. */
  parado?: true;
  /** Preço de agora e o de antes, que aparece riscado. */
  oferta?: { preco: string; antes: string };
}

function itensMarcados(
  { site, agendamento }: ConfigSessao,
  estado: EstadoSite | undefined,
  pintado: Pick<EstadoSite, "novos">,
): Marcado[] {
  if (!site || !agendamento || !estado) return [];
  const f = falasDe(site.idioma).gestor;
  const oferta = site.ramo?.oferta;
  return itensDoSite(site, estado).flatMap((item, i): Marcado[] => {
    const novo = estado.novos?.[i - site.itens.length];
    if (novo?.fora) return [];
    // O criado só para a página não existe na agenda, mas o cartão dele existe.
    const { nome, vendido, marca, valorCent, antesCent } = novo ?? { ...item, antesCent: undefined };
    const antes = item.precoAntes ?? (novo && antesCent && valorCent ? precoEscrito(site, antesCent) : undefined);
    const preco = item.preco ?? (novo && valorCent ? precoEscrito(site, valorCent) : undefined);
    const marcado: Marcado = {
      nomes: [nome, ...(site.itens[i] ? [site.itens[i].nome] : [])],
      origens: origemNaPagina(site, pintado, i),
      ...(vendido
        ? { carimbo: f.marcas[marca ?? "vendido"], ...(marca && marca !== "alugado" && { parado: true as const }) }
        : antes && oferta
          ? { selo: f.ofertas[oferta] }
          : novo?.disponivel
            ? { selo: f.disponivel }
            : {}),
      ...(antes && preco && { oferta: { preco, antes } }),
    };
    return marcado.carimbo || marcado.selo || marcado.oferta ? [marcado] : [];
  });
}

const precoEscrito = ({ idioma, moeda }: ConfigSite, cent: number) =>
  formatarPrecoServico({ preco: "", precoValor: cent / 100 }, idioma, moeda);

/**
 * A página é montada no servidor. Quando o que o dono escreveu não é o que
 * está nela, pede a mesma página de novo: o React troca só o texto que mudou,
 * no lugar, com a rolagem onde estava. Quando é a cara do site que troca, a
 * altura de tudo muda, e o que fica no lugar é a seção que estava à vista.
 *
 * Só com rede comprovada: sem ela, o Next recarregaria a página inteira e o
 * site sumiria na frente do cliente. Fica para quando a rede voltar.
 */
function usePaginaEmDia(quer: string, { sitePintado, segredo, um }: DadosDaApresentacao, preparar: () => Promise<void>): void {
  const router = useRouter();
  const aprontar = useEffectEvent(preparar);
  const ancora = useRef<Ancora | undefined>(undefined);
  const pararDeOlhar = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    pararDeOlhar.current?.();
    pararDeOlhar.current = undefined;
    voltarAncora(ancora.current);
    ancora.current = undefined;
  }, [sitePintado]);
  useEffect(() => {
    if (quer === sitePintado) return;
    let vale = true;
    async function atualizar() {
      if (navigator.onLine === false) return;
      try {
        await fetch("/api/demo-apresentacao", {
          headers: { "x-apresentacao": segredo },
          cache: "no-store",
          signal: AbortSignal.timeout(4_000),
        });
        await aprontar();
      } catch {
        return;
      }
      if (!vale) return;
      // Um celular só: o servidor não guarda a sessão, e a mudança vai junto.
      if (um) gravarCookie(segredo, quer);
      if (caraDe(quer) !== caraDe(sitePintado)) {
        // Entre pedir e a página nova chegar, a pessoa ainda pode rolar.
        const olhar = () => {
          ancora.current = lerAncora();
        };
        olhar();
        window.addEventListener("scroll", olhar, { passive: true });
        pararDeOlhar.current = () => window.removeEventListener("scroll", olhar);
      }
      router.refresh();
    }
    void atualizar();
    const voltou = () => void atualizar();
    window.addEventListener("online", voltou);
    return () => {
      vale = false;
      window.removeEventListener("online", voltou);
    };
  }, [quer, sitePintado, segredo, um, router]);
  useEffect(() => () => pararDeOlhar.current?.(), []);
}

function gravarCookie(segredo: string, assinatura: string): void {
  const valor = encodeURIComponent(assinatura);
  const cabe = valor.length <= MAX_COOKIE;
  document.cookie = [
    `${cookieDoSite(segredo)}=${cabe ? valor : ""}`,
    `path=${location.pathname}`,
    `max-age=${cabe && valor ? DURACAO_SESSAO_MS / 1000 : 0}`,
    "samesite=strict",
    ...(location.protocol === "https:" ? ["secure"] : []),
  ].join(";");
}

const ATRIBUTO_VENDIDO = "data-ap-vendido";
const ATRIBUTO_SELO = "data-ap-selo";
const ATRIBUTO_PARADO = "data-ap-parado";
const ATRIBUTO_ANTES = "data-ap-antes";
/** Selo por dentro, no cartão que corta o que passa da borda. */
const ATRIBUTO_DENTRO = "data-ap-dentro";
const ATRIBUTOS = [ATRIBUTO_VENDIDO, ATRIBUTO_SELO, ATRIBUTO_PARADO, ATRIBUTO_ANTES, ATRIBUTO_DENTRO];
const CARTAO = "[data-car],[data-card],article,li";
/** Foto menor que isto não segura um carimbo. */
const FOTO_MINIMA = 96;

const NOME_DE_ITEM = '[data-demo-slot$=".nome"],[data-demo-slot$=".titulo"]';

/** Skin sem marcação de cartão: o maior bloco em volta do nome que ainda é só deste item. */
function blocoDoItem(el: Element): Element | null {
  const qual = el.getAttribute("data-demo-slot");
  if (!qual) return null;
  let bloco: Element | null = null;
  for (let pai = el.parentElement; pai && !pai.matches("section,main,body"); pai = pai.parentElement) {
    const outros = [...pai.querySelectorAll(NOME_DE_ITEM)].some((x) => x.getAttribute("data-demo-slot") !== qual);
    if (outros) return bloco;
    bloco = pai;
  }
  // Subiu até a seção sem achar vizinho: não é uma lista, e marcar tudo seria errado.
  return null;
}

const corta = (el: Element | null) => {
  if (!el) return false;
  const { overflowY, clipPath } = getComputedStyle(el);
  return overflowY !== "visible" || clipPath !== "none";
};

/** Os cartões de um item: pelo slot do editor, ou pelo nome escrito neles. */
function cartoesDe({ nomes, origens }: Marcado): Set<Element> {
  const achados = new Set<Element>();
  const junta = (el: Element) => {
    const cartao = el.closest(CARTAO) ?? blocoDoItem(el);
    if (cartao && !el.closest(`[${ATRIBUTO_CAMADA}]`)) achados.add(cartao);
  };
  for (const origem of origens) {
    document
      .querySelectorAll(["nome", "titulo"].map((campo) => `[data-demo-slot="${CSS.escape(origem)}.${campo}"]`).join())
      .forEach(junta);
  }
  document.querySelectorAll("h2,h3,h4").forEach((el) => {
    if (nomes.includes(el.textContent?.trim() ?? "")) junta(el);
  });
  return achados;
}

/** Tira os centavos zerados: há skin que escreve "R$ 450.000". */
const semCentavos = (preco: string) => preco.replace(/[.,]00(?!\d)/, "");

/** Onde o preço está escrito no cartão (o menor elemento que o contém), e como escrever o de antes ali. */
function precosDe(cartao: Element, { preco, antes }: { preco: string; antes: string }): [Element, string][] {
  const achar = (escrito: string, em: Element[]) => {
    const numero = /\d(?:[\d.,'’\s]*\d)?/.exec(escrito)?.[0].replace(/\s/g, "");
    const contem = (el: Element) => !!numero && (el.textContent ?? "").replace(/\s/g, "").includes(numero);
    return em.filter((el) => contem(el) && ![...el.children].some(contem));
  };
  const comTudo = achar(preco, [...cartao.querySelectorAll("*")]);
  if (comTudo.length > 0) return comTudo.map((el) => [el, antes]);
  // Sem os centavos o número fica curto e pode estar em outro texto: só vale no lugar do preço.
  const doPreco = [...cartao.querySelectorAll('[data-demo-slot$=".preco"]')].flatMap((el) => [el, ...el.querySelectorAll("*")]);
  return achar(semCentavos(preco), doPreco).map((el) => [el, semCentavos(antes)]);
}

/** Marca os cartões por fora da skin, e de novo se ela os redesenhar. */
function useEtiquetas(marcados: readonly Marcado[]): void {
  const chave = JSON.stringify(marcados);
  useEffect(() => {
    const lista = JSON.parse(chave) as Marcado[];
    const marcar = () => {
      const certos = new Map<Element, Record<string, string>>();
      const por = (el: Element, atributo: string, valor: string) => certos.set(el, { ...certos.get(el), [atributo]: valor });
      for (const item of lista) {
        cartoesDe(item).forEach((cartao) => {
          const temFoto = [...cartao.querySelectorAll("img")].some((img) => img.offsetWidth >= FOTO_MINIMA);
          if (item.carimbo) por(cartao, temFoto ? ATRIBUTO_VENDIDO : ATRIBUTO_SELO, item.carimbo);
          if (item.selo) por(cartao, ATRIBUTO_SELO, item.selo);
          if (corta(cartao) || corta(cartao.parentElement)) por(cartao, ATRIBUTO_DENTRO, "");
          if (item.parado) por(cartao, ATRIBUTO_PARADO, "");
          if (item.oferta) precosDe(cartao, item.oferta).forEach(([el, antes]) => por(el, ATRIBUTO_ANTES, antes));
        });
      }
      for (const atributo of ATRIBUTOS) {
        document.querySelectorAll(`[${atributo}]`).forEach((el) => {
          if (certos.get(el)?.[atributo] === undefined) el.removeAttribute(atributo);
        });
      }
      certos.forEach((atributos, el) =>
        Object.entries(atributos).forEach(([atributo, valor]) => {
          if (el.getAttribute(atributo) !== valor) el.setAttribute(atributo, valor);
        }),
      );
    };
    marcar();
    if (lista.length === 0) return;
    let quadro = 0;
    const olho = new MutationObserver(() => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(marcar);
    });
    olho.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => {
      olho.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [chave]);
}

/** Carimbo e selo por cima do cartão. Só desenho: ele não muda de tamanho nem de lugar. */
function estiloDasEtiquetas({ cores, fontes, pesoTitulo }: AparenciaSimulacao): string {
  const vendido = `[${ATRIBUTO_VENDIDO}]`;
  const selo = `[${ATRIBUTO_SELO}]`;
  const parado = `[${ATRIBUTO_PARADO}]`;
  const chapa = `background:${cores.destaque};color:${cores.tinta};font-family:${fontes.titulo};font-weight:${pesoTitulo};white-space:nowrap;pointer-events:none`;
  return `
:is(${vendido},${selo}):not(.absolute,.fixed){position:relative}
${vendido} img{filter:grayscale(1) brightness(.72)}
${vendido}::after{content:attr(${ATRIBUTO_VENDIDO});position:absolute;z-index:3;left:50%;top:min(34%,132px);transform:translate(-50%,-50%) rotate(-7deg);padding:7px 18px;${chapa};border:2px solid ${cores.contorno};font-size:26px;line-height:1.15;box-shadow:0 6px 20px rgba(0,0,0,.3)}
${selo}::after{content:attr(${ATRIBUTO_SELO});position:absolute;z-index:3;top:0;right:0;left:auto;bottom:auto;width:auto;height:auto;transform:translateY(-50%);padding:3px 9px;${chapa};font-size:12px;line-height:1.3;letter-spacing:0;text-transform:none}
${selo}[${ATRIBUTO_DENTRO}]::after{top:8px;right:10px;transform:none}
${parado}:not(${vendido})>*{filter:opacity(.5)}
${parado} :is(a,button,label,input){pointer-events:none}
[${ATRIBUTO_ANTES}]::before{content:attr(${ATRIBUTO_ANTES});margin-right:.5em;font-size:.66em;font-weight:400;opacity:.7;text-decoration:line-through;white-space:nowrap}
`;
}
