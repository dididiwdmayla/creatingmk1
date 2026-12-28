import { caminhoDemo } from "@/lib/demos/envio";

import { AP_QUERY_PARAM, CARA_QUERY_PARAM, UM_CELULAR_QUERY_PARAM, VER_QUERY_PARAM } from "./tipos";

/** A página de pagamento de demonstração: `<id da apresentação><id da cobrança>`. */
export const CAMINHO_PAGAR = "/demo/pagar/";

/** Os três endereços de uma apresentação aberta. */
export function enderecosDaApresentacao(
  origem: string,
  demo: { demoId: string; avulsa: boolean },
  segredos: { segredoCliente: string; segredoPainel: string },
): { site: string; umCelular: string; painel: string } {
  const site = `${origem}${caminhoDemo(demo.demoId, demo.avulsa)}?${AP_QUERY_PARAM}=${segredos.segredoCliente}`;
  return {
    site,
    umCelular: `${site}&${UM_CELULAR_QUERY_PARAM}=1`,
    painel: `${origem}/demo/painel/${segredos.segredoPainel}`,
  };
}

/** O site aberto de dentro do painel: o segredo é o do próprio painel, e ali nada se marca. */
export function caminhoParaVer(demo: { demoId: string; avulsa: boolean }, segredoPainel: string): string {
  return `${caminhoDemo(demo.demoId, demo.avulsa)}?${AP_QUERY_PARAM}=${segredoPainel}&${VER_QUERY_PARAM}=1`;
}

/** Falta o número da versão no fim. Serve com qualquer dos dois segredos: é só para olhar. */
export function caminhoDaCara(
  demo: { demoId: string; avulsa: boolean },
  segredo: string,
  { ver, um }: { ver?: boolean; um?: boolean },
): string {
  const modo = ver ? `&${VER_QUERY_PARAM}=1` : um ? `&${UM_CELULAR_QUERY_PARAM}=1` : "";
  return `${caminhoDemo(demo.demoId, demo.avulsa)}?${AP_QUERY_PARAM}=${segredo}${modo}&${CARA_QUERY_PARAM}=`;
}
