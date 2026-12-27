import { cookies, headers } from "next/headers";

import { CAPTURA_HEADER } from "@/lib/demos/capturas/seguranca.mjs";
import { microcopiaSimulacao } from "@/lib/demos/microcopy";
import type { DemoData, Theme } from "@/lib/demos/types";
import type { AppDb } from "@/lib/firestore-like";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { iniciarEstado } from "@/lib/simulacao/nucleo";
import type { DadosDaApresentacao, DadosDaCamada } from "@/lib/simulacao/pagina";
import { acessar, encerrada, PRESENCA_VALE_MS, type AcessoApresentacao } from "@/lib/simulacao/servidor/repo";
import { carregarRotulos } from "@/lib/simulacao/servidor/rotulos";
import { CAMINHO_PAGAR, caminhoParaVer } from "@/lib/simulacao/enderecos";
import { assinaturaDaPagina, cookieDoSite, dadosComEdicoes, lerAssinatura } from "@/lib/simulacao/site";
import {
  AP_QUERY_PARAM,
  UM_CELULAR_QUERY_PARAM,
  VER_QUERY_PARAM,
  type RotulosRecursos,
} from "@/lib/simulacao/tipos";

import { introSuprimidaPelaCaptura, type DemoResolvida } from "./comum";

type Parametros = { [key: string]: string | string[] | undefined };

/** O rosto do negócio na conversa: a foto de abertura do site, ou a primeira que houver. */
function fotoDoNegocio({ imagens }: DemoData): string | undefined {
  return imagens.hero || Object.values(imagens).find(Boolean);
}

/** Sem os rótulos, o resumo diz "a combinar": nunca é motivo para não abrir. */
export async function rotulosSemErro(db: AppDb): Promise<RotulosRecursos> {
  return carregarRotulos(db).catch(() => ({}));
}

/** O que a página da apresentação e o painel têm em comum. */
export function dadosDaCamada(
  { apresentacao, papel }: AcessoApresentacao,
  segredo: string,
  { idioma, data, theme, rotulos }: { idioma: string; data: DemoData; theme: Theme; rotulos: RotulosRecursos },
  agora: number,
): DadosDaCamada {
  const foto = fotoDoNegocio(data);
  const visto = papel === "cliente" ? apresentacao.vistoPainel : apresentacao.vistoCliente;
  return {
    segredo,
    // A lista de eventos já vistos só interessa a quem os aplica de verdade.
    estado: { ...apresentacao.estado, vistos: [] },
    outro: visto !== undefined && agora - visto < PRESENCA_VALE_MS,
    textos: microcopiaSimulacao(idioma),
    idioma,
    negocio: data.nome,
    ...(foto && { foto }),
    aparencia: aparenciaDoTema(theme),
    rotulos,
    paginaPagar: `${CAMINHO_PAGAR}${apresentacao.id}`,
    ...(papel === "painel" && { paginaVer: caminhoParaVer(apresentacao, segredo) }),
  };
}

/**
 * A demo pública aberta como APRESENTAÇÃO (`?ap=<segredo do cliente>`).
 *
 * O segredo do PAINEL só serve com `&ver=1`: é o dono olhando o site de dentro
 * do painel, e ali a camada mostra as mudanças sem deixar marcar nada.
 *
 * `undefined` = abra a demo comum, sem erro: sem o parâmetro, com segredo
 * vencido, de outra demo ou do papel errado, e SEMPRE que quem pede é o motor
 * de captura. Falha do banco também cai aqui — o site abre de qualquer jeito.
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

  const ver = parametros[VER_QUERY_PARAM] === "1";
  const { fonte, data, theme } = resolvida;
  const acesso = await acessar(db, segredo).catch((error) => {
    console.error("[radar] falha ao abrir a apresentação:", error);
    return undefined;
  });
  if (
    !acesso ||
    acesso.papel !== (ver ? "painel" : "cliente") ||
    acesso.apresentacao.demoId !== fonte.id ||
    acesso.apresentacao.avulsa !== fonte.avulsa ||
    encerrada(acesso.apresentacao, agora)
  ) {
    return undefined;
  }

  const um = !ver && parametros[UM_CELULAR_QUERY_PARAM] === "1";
  // Só quem tem o painel dentro do próprio site lê os rótulos por aqui.
  const rotulos = um ? await rotulosSemErro(db) : {};
  const camada = dadosDaCamada(acesso, segredo, { idioma: fonte.idioma, data, theme, rotulos }, agora);
  // "Meu site": o que o dono mudou entra por cima do que a demo diz, só nesta
  // resposta. Em um celular a sessão mora no aparelho, e quem conta é ele.
  const { site: configDoSite } = camada.estado.config;
  const mudancas = um
    ? lerAssinatura((await cookies()).get(cookieDoSite(segredo))?.value, configDoSite)
    : camada.estado.modulos.site;
  const editada = configDoSite && mudancas ? dadosComEdicoes(data, configDoSite, mudancas) : data;
  return {
    apresentacao: {
      ...camada,
      um,
      ...(ver && { ver: true as const }),
      sitePintado: assinaturaDaPagina(mudancas),
      // Um celular só tem agenda própria: começa limpa, e nada do que acontece
      // nele aparece para quem está com o painel de verdade.
      ...(um && {
        paginaPagar: undefined,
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
      ? editada === data
        ? resolvida
        : { ...resolvida, data: editada }
      : { ...resolvida, data: { ...editada, whatsapp: camada.textos.semWhatsapp } },
  };
}
