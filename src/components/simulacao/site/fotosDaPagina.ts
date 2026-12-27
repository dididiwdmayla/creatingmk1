"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ArquivosDoCanal } from "@/lib/simulacao/arquivos";

import { ATRIBUTO_CAMADA } from "../interceptacao";

/**
 * A FOTO DO DONO NA PÁGINA. O arquivo só se lê com o segredo, e um `<img>` não
 * sabe mandá-lo: quem busca é a camada, que troca a imagem por fora da skin.
 *
 * Nada pisca: a foto nova só entra depois de baixada e decodificada, e a caixa
 * dela fica travada na proporção que tinha. A skin que redesenhar o cartão
 * recebe a troca de novo antes de o quadro ser pintado.
 */
export interface Troca {
  /** Espaço da página, como está pintada agora. */
  slot: string;
  arquivo: string;
}

/** Este já foi: sai de baixo da cortina que o servidor põe ao recarregar (ver CamadaApresentacao). */
export const ATRIBUTO_FOTO = "data-ap-foto";
/** Na raiz: tudo o que havia para trocar ao abrir já foi trocado, e a cortina acabou. */
export const ATRIBUTO_EM_DIA = "data-ap-fotos";
const DESTAQUE_MS = 2_000;

/** O que havia no elemento antes de a camada mexer. */
interface Original {
  src: string;
  srcset: string | null;
  fixou: boolean;
}
type Aplicada = { nossa: string; original: Original };

const doSlot = (slot: string) => `[data-demo-slot="imagens.${CSS.escape(slot)}"]`;
const daCamada = (el: Element) => !!el.closest(`[${ATRIBUTO_CAMADA}]`);

export function useFotosDaPagina(
  trocas: readonly Troca[],
  {
    arquivos,
    adiantar,
    pintado,
    coberta,
    cor,
  }: {
    arquivos: ArquivosDoCanal;
    /** Fotos de itens que ainda não entraram na página: já vão baixando. */
    adiantar: readonly string[];
    /** Muda quando a página se refaz. */
    pintado: string;
    /** Há uma folha ou o painel na frente do site: o destaque espera. */
    coberta: boolean;
    cor: string;
  },
): void {
  const [prontas, setProntas] = useState<ReadonlyMap<string, string | null>>(() => new Map());
  const palco = useRef<Palco | undefined>(undefined);
  const chave = JSON.stringify(trocas);
  const pedidos = JSON.stringify([...new Set([...trocas.map((t) => t.arquivo), ...adiantar])]);

  useEffect(() => {
    let vale = true;
    let depois: ReturnType<typeof setTimeout> | undefined;
    async function buscar(ids: readonly string[], tentativa = 0) {
      const falhas: string[] = [];
      await Promise.all(
        ids.map(async (id) => {
          const url = await arquivos.abrir(id);
          if (url) await decodificar(url);
          else falhas.push(id);
          // Quem falhou também conta: a foto de antes volta a aparecer.
          if (vale) setProntas((atual) => (atual.get(id) === (url ?? null) ? atual : new Map(atual).set(id, url ?? null)));
        }),
      );
      if (vale && falhas.length > 0) depois = setTimeout(() => buscar(falhas, tentativa + 1), Math.min(8_000, 1_500 * (tentativa + 1)));
    }
    void buscar(JSON.parse(pedidos) as string[]);
    return () => {
      vale = false;
      clearTimeout(depois);
    };
  }, [arquivos, pedidos]);

  useLayoutEffect(() => {
    palco.current ??= new Palco();
    palco.current.mostrar(JSON.parse(chave) as Troca[], prontas, pintado);
  }, [chave, prontas, pintado]);

  useEffect(() => {
    if (!coberta) palco.current?.destacar(cor);
  }, [chave, prontas, pintado, coberta, cor]);

  useEffect(
    () => () => {
      palco.current?.desmontar();
      palco.current = undefined;
    },
    [],
  );
}

/** As `Image` ficam vivas: soltas, o navegador esquece a decodificação. */
const vivas = new Map<string, HTMLImageElement>();
async function decodificar(url: string): Promise<void> {
  if (vivas.has(url)) return;
  const imagem = new Image();
  imagem.src = url;
  vivas.set(url, imagem);
  // Não abriu: entra assim mesmo, e o navegador decide.
  await imagem.decode().catch(() => undefined);
}

class Palco {
  private readonly mexidos = new Map<Element, Aplicada>();
  private readonly olho = new MutationObserver(() => this.aplicar());
  /** Espaço → endereço local que deve estar nele. */
  private quer = new Map<string, string>();
  private pintado: string | undefined;
  /** Espaços que mudaram e ainda não foram destacados. */
  private novidades = new Set<string>();
  private primeira = true;
  private vigias = new Set<IntersectionObserver>();

  mostrar(trocas: readonly Troca[], prontas: ReadonlyMap<string, string | null>, pintado: string): void {
    const antes = this.quer;
    const mesmaPagina = this.pintado === pintado;
    this.pintado = pintado;
    this.quer = new Map();
    let faltam = 0;
    for (const { slot, arquivo } of trocas) {
      const pronta = prontas.get(arquivo);
      if (pronta === undefined) faltam += 1;
      // Enquanto a nova baixa, fica a que está; numa página refeita os
      // espaços já são outros, e a antiga não vale mais.
      const url = pronta ?? (mesmaPagina ? antes.get(slot) : undefined);
      if (url) this.quer.set(slot, url);
      if (pronta === null) document.querySelectorAll(doSlot(slot)).forEach((el) => el.setAttribute(ATRIBUTO_FOTO, ""));
    }
    const deAntes = new Set(antes.values());
    for (const [slot, url] of this.quer) {
      // A mesma foto que só andou uma casa não é novidade.
      if (!this.primeira && antes.get(slot) !== url && !deAntes.has(url)) this.novidades.add(slot);
    }
    // O que já estava trocado quando a página abriu não é novidade para ninguém.
    if (faltam === 0) {
      this.primeira = false;
      document.documentElement.setAttribute(ATRIBUTO_EM_DIA, "");
    }
    this.aplicar();
  }

  destacar(cor: string): void {
    const slots = [...this.novidades];
    this.novidades.clear();
    for (const slot of slots) {
      const els = [...document.querySelectorAll<HTMLElement>(doSlot(slot))].filter((el) => !daCamada(el));
      if (els.length === 0) continue;
      const vigia = new IntersectionObserver(
        (entradas) => {
          for (const { isIntersecting, target } of entradas) {
            if (!isIntersecting) continue;
            vigia.unobserve(target);
            contornar(target as HTMLElement, cor);
          }
        },
        { threshold: 0.35 },
      );
      els.forEach((el) => vigia.observe(el));
      this.vigias.add(vigia);
    }
  }

  desmontar(): void {
    this.olho.disconnect();
    this.vigias.forEach((v) => v.disconnect());
    this.vigias.clear();
    this.mexidos.forEach((a, el) => restaurar(el, a));
    this.mexidos.clear();
  }

  private aplicar(): void {
    this.olho.disconnect();
    const alvos = new Map<Element, string>();
    /** Endereço original → o nosso, para as cópias da mesma foto sem espaço próprio. */
    const copias = new Map<string, string>();
    for (const [slot, url] of this.quer) {
      document.querySelectorAll<HTMLImageElement>(`img${doSlot(slot)}`).forEach((img) => {
        if (daCamada(img)) return;
        alvos.set(img, url);
        copias.set(this.originalDe(img), url);
      });
    }
    if (copias.size > 0) {
      document.querySelectorAll<HTMLElement>("img:not([data-demo-slot]),[style*='url(']").forEach((el) => {
        if (daCamada(el) || alvos.has(el)) return;
        const url = el instanceof HTMLImageElement ? copias.get(this.originalDe(el)) : fundoTrocado(this.originalDe(el), copias);
        if (url) alvos.set(el, url);
      });
    }
    this.mexidos.forEach((a, el) => {
      if (alvos.has(el) && el.isConnected) return;
      restaurar(el, a);
      this.mexidos.delete(el);
    });
    alvos.forEach((url, el) => this.trocar(el, url));
    if (this.quer.size > 0) {
      this.olho.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["src", "srcset", "data-demo-slot"],
      });
    }
  }

  /** O que a skin quer ali; se ela mexeu depois de nós, vale o que ela pôs. */
  private originalDe(el: Element): string {
    const agora = el instanceof HTMLImageElement ? (el.getAttribute("src") ?? "") : (el.getAttribute("style") ?? "");
    const nosso = this.mexidos.get(el);
    return nosso && agora === nosso.nossa ? nosso.original.src : agora;
  }

  private trocar(el: Element, url: string): void {
    const antes = this.mexidos.get(el);
    if (!(el instanceof HTMLImageElement)) {
      if (el.getAttribute("style") === url) return;
      const src = this.originalDe(el);
      el.setAttribute("style", url);
      // O navegador pode reescrever o estilo ao guardar: vale o que ficou.
      this.mexidos.set(el, { nossa: el.getAttribute("style") ?? url, original: { src, srcset: null, fixou: false } });
      return;
    }
    const srcset = el.getAttribute("srcset");
    if (el.getAttribute("src") === url && srcset === null) return;
    const src = this.originalDe(el);
    const original: Original = {
      src,
      srcset: srcset ?? (src === antes?.original.src ? antes.original.srcset : null),
      fixou: (antes?.original.fixou ?? false) || fixarCaixa(el),
    };
    el.decoding = "sync";
    el.loading = "eager";
    el.removeAttribute("srcset");
    el.closest("picture")?.querySelectorAll("source[srcset]").forEach((fonte) => {
      fonte.setAttribute("data-ap-srcset", fonte.getAttribute("srcset")!);
      fonte.removeAttribute("srcset");
    });
    el.src = url;
    el.setAttribute(ATRIBUTO_FOTO, "");
    this.mexidos.set(el, { nossa: url, original });
  }
}

/** O estilo com a foto trocada, ou nada se ele não usa nenhuma das trocadas. */
function fundoTrocado(estilo: string, copias: ReadonlyMap<string, string>): string | undefined {
  let novo = estilo;
  copias.forEach((url, original) => {
    if (original) novo = novo.replaceAll(`url("${original}")`, `url("${url}")`).replaceAll(`url(${original})`, `url("${url}")`);
  });
  return novo === estilo ? undefined : novo;
}

/** A caixa não muda de tamanho com a foto nova, mesmo que a altura venha da imagem. */
function fixarCaixa(img: HTMLImageElement): boolean {
  const { aspectRatio, objectFit } = getComputedStyle(img);
  const { offsetWidth: l, offsetHeight: a } = img;
  if (img.style.aspectRatio || !aspectRatio.startsWith("auto") || !l || !a) return false;
  img.style.aspectRatio = `${l} / ${a}`;
  if (objectFit === "fill") img.style.objectFit = "cover";
  return true;
}

function restaurar(el: Element, { nossa, original }: Aplicada): void {
  if (!(el instanceof HTMLImageElement)) {
    if (el.getAttribute("style") === nossa) el.setAttribute("style", original.src);
    return;
  }
  el.removeAttribute(ATRIBUTO_FOTO);
  if (original.fixou) {
    el.style.aspectRatio = "";
    el.style.objectFit = "";
  }
  el.closest("picture")?.querySelectorAll("source[data-ap-srcset]").forEach((fonte) => {
    fonte.setAttribute("srcset", fonte.getAttribute("data-ap-srcset")!);
    fonte.removeAttribute("data-ap-srcset");
  });
  // A skin já pôs outra no lugar: não é nossa para devolver.
  if (el.getAttribute("src") !== nossa) return;
  if (original.srcset !== null) el.setAttribute("srcset", original.srcset);
  el.setAttribute("src", original.src);
}

/** O contorno que apaga em 2 s. Com movimento reduzido, fica parado e sai. */
function contornar(el: HTMLElement, cor: string): void {
  const cheio = { outline: `4px solid ${cor}`, outlineOffset: "-4px" };
  const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.animate(
    parado
      ? [cheio, cheio]
      : [cheio, { ...cheio, offset: 0.45 }, { outline: "4px solid transparent", outlineOffset: "-4px" }],
    { duration: DESTAQUE_MS, easing: "ease-out" },
  );
}
