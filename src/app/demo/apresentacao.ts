import { headers } from "next/headers";

import { CAPTURA_HEADER } from "@/lib/demos/capturas/seguranca.mjs";
import { microcopiaSimulacao } from "@/lib/demos/microcopy";
import type { Theme } from "@/lib/demos/types";
import type { AppDb } from "@/lib/firestore-like";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { iniciarEstado } from "@/lib/simulacao/nucleo";
import type { DadosDaApresentacao, DadosDaCamada } from "@/lib/simulacao/pagina";
import { acessar, encerrada, PRESENCA_VALE_MS, type AcessoApresentacao } from "@/lib/simulacao/servidor/repo";
import { AP_QUERY_PARAM, UM_CELULAR_QUERY_PARAM } from "@/lib/simulacao/tipos";

import { introSuprimidaPelaCaptura, type DemoResolvida } from "./comum";

type Parametros = { [key: string]: string | string[] | undefined };

/** O que a página da apresentação e o painel têm em comum. */
export function dadosDaCamada(
  { apresentacao, papel }: AcessoApresentacao,
  segredo: string,
  { idioma, negocio, theme }: { idioma: string; negocio: string; theme: Theme },
  agora: number,
): DadosDaCamada {
  const visto = papel === "cliente" ? apresentacao.vistoPainel : apresentacao.vistoCliente;
  return {
    segredo,
    // A lista de eventos já vistos só interessa a quem os aplica de verdade.
    estado: { ...apresentacao.estado, vistos: [] },
    outro: visto !== undefined && agora - visto < PRESENCA_VALE_MS,
    textos: microcopiaSimulacao(idioma),
    idioma,
    negocio,
    aparencia: aparenciaDoTema(theme),
  };
}

/**
 * A demo pública aberta como APRESENTAÇÃO (`?ap=<segredo do cliente>`).
 *
 * `undefined` = abra a demo comum, sem erro: sem o parâmetro, com segredo
 * vencido, de outra demo ou do painel, e SEMPRE que quem pede é o motor de
 * captura. Falha do banco também cai aqui — o site abre de qualquer jeito.
 */
export async function abrirComoApresentacao(
  db: AppDb,
  resolvida: DemoResolvida,
  parametros: Parametros,
  agora: number = Date.now(),
): Promise<{ resolvida: DemoResolvida; apresentacao: DadosDaApresentacao } | undefined> {
  const segredo = parametros[AP_QUERY_PARAM];
  if (typeof segredo !== "string") return undefined;
  if (introSuprimidaPelaCaptura((await headers()).get(CAPTURA_HEADER), process.env.CAPTURA_SECRET)) {
    return undefined;
  }

  const { fonte, data, theme } = resolvida;
  const acesso = await acessar(db, segredo).catch((error) => {
    console.error("[radar] falha ao abrir a apresentação:", error);
    return undefined;
  });
  if (
    !acesso ||
    acesso.papel !== "cliente" ||
    acesso.apresentacao.demoId !== fonte.id ||
    acesso.apresentacao.avulsa !== fonte.avulsa ||
    encerrada(acesso.apresentacao, agora)
  ) {
    return undefined;
  }

  const camada = dadosDaCamada(acesso, segredo, { idioma: fonte.idioma, negocio: data.nome, theme }, agora);
  const um = parametros[UM_CELULAR_QUERY_PARAM] === "1";
  return {
    apresentacao: {
      ...camada,
      um,
      // Um celular só tem agenda própria: começa limpa, e nada do que acontece
      // nele aparece para quem está com o painel de verdade.
      ...(um && {
        estado: iniciarEstado(camada.estado.config, {
          agora,
          expiraEm: camada.estado.expiraEm,
          semente: segredo,
        }),
      }),
    },
    // Sem WhatsApp os botões da skin somem ou caem para #contato. A frase tem
    // um dígito só, o bastante para o link existir (a camada o desvia) e
    // nenhum número inventado aparecer. Nada disto é gravado.
    resolvida: /\d/.test(data.whatsapp ?? "")
      ? resolvida
      : { ...resolvida, data: { ...data, whatsapp: camada.textos.semWhatsapp } },
  };
}
