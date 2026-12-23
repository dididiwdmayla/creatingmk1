import { caminhoDemo } from "@/lib/demos/envio";

import { AP_QUERY_PARAM, UM_CELULAR_QUERY_PARAM } from "./tipos";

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
