"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";
import { falasDe } from "@/lib/simulacao/falas";
import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";
import { assinaturaDaPagina, cookieDoSite, MAX_COOKIE } from "@/lib/simulacao/site";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import { DURACAO_SESSAO_MS } from "@/lib/simulacao/tipos";

import { useCanal } from "../comum";
import { ATRIBUTO_CAMADA } from "../interceptacao";

/** As mudanças do dono aparecendo na página do cliente. */
export function SiteNaPagina({ canal, dados }: { canal: CanalSimulacao; dados: DadosDaApresentacao }) {
  const { config, modulos } = useCanal(canal).estado;
  usePaginaEmDia(assinaturaDaPagina(modulos.site), dados);

  const vendidos = (config.site?.itens ?? []).flatMap(({ origem }, i) => {
    const item = config.agendamento?.itens[i];
    return item?.vendido ? [{ nomes: [item.nome, config.site!.itens[i].nome], origem: origem ?? "" }] : [];
  });
  useEtiquetas(vendidos);
  if (vendidos.length === 0) return null;
  return <style>{estiloDaEtiqueta(dados.aparencia, falasDe(config.site!.idioma).prop.vendido)}</style>;
}

/**
 * A página é montada no servidor. Quando o que o dono escreveu não é o que
 * está nela, pede a mesma página de novo: o React troca só o texto que mudou,
 * no lugar, com a rolagem onde estava.
 *
 * Só com rede comprovada: sem ela, o Next recarregaria a página inteira e o
 * site sumiria na frente do cliente. Fica para quando a rede voltar.
 */
function usePaginaEmDia(quer: string, { sitePintado, segredo, um }: DadosDaApresentacao): void {
  const router = useRouter();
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
      } catch {
        return;
      }
      if (!vale) return;
      // Um celular só: o servidor não guarda a sessão, e a mudança vai junto.
      if (um) gravarCookie(segredo, quer);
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
const CARTAO = "[data-car],[data-card],article,li";

/** O cartão de cada vendido: pelo slot do editor, ou pelo nome escrito nele. */
function cartoesDe(vendidos: readonly { nomes: string[]; origem: string }[]): Set<Element> {
  const achados = new Set<Element>();
  const junta = (el: Element) => {
    const cartao = el.closest(CARTAO);
    if (cartao && !el.closest(`[${ATRIBUTO_CAMADA}]`)) achados.add(cartao);
  };
  for (const { origem } of vendidos) {
    document.querySelectorAll(`[data-demo-slot="${CSS.escape(origem)}.nome"]`).forEach(junta);
  }
  const nomes = new Set(vendidos.flatMap((v) => v.nomes));
  document.querySelectorAll("h2,h3,h4").forEach((el) => {
    if (nomes.has(el.textContent?.trim() ?? "")) junta(el);
  });
  return achados;
}

/** Marca os cartões por fora da skin, e de novo se ela os redesenhar. */
function useEtiquetas(vendidos: readonly { nomes: string[]; origem: string }[]): void {
  const chave = JSON.stringify(vendidos);
  useEffect(() => {
    const lista = JSON.parse(chave) as { nomes: string[]; origem: string }[];
    const marcar = () => {
      const certos = cartoesDe(lista);
      document.querySelectorAll(`[${ATRIBUTO_VENDIDO}]`).forEach((el) => {
        if (!certos.has(el)) el.removeAttribute(ATRIBUTO_VENDIDO);
      });
      certos.forEach((el) => el.setAttribute(ATRIBUTO_VENDIDO, ""));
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

/** Carimbo sobre a foto. Só desenho: o cartão não muda de tamanho nem de lugar. */
function estiloDaEtiqueta({ cores, fontes, pesoTitulo }: AparenciaSimulacao, texto: string): string {
  const a = `[${ATRIBUTO_VENDIDO}]`;
  return `
${a}:not(.absolute,.fixed){position:relative}
${a} img{filter:grayscale(1) brightness(.72)}
${a}::after{content:${JSON.stringify(texto)};position:absolute;z-index:3;left:50%;top:min(34%,132px);transform:translate(-50%,-50%) rotate(-7deg);padding:7px 18px;background:${cores.destaque};color:${cores.tinta};border:2px solid ${cores.contorno};font-family:${fontes.titulo};font-weight:${pesoTitulo};font-size:26px;line-height:1.15;white-space:nowrap;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.3)}
`;
}
