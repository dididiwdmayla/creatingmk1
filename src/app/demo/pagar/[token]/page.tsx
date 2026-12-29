import type { Metadata, Viewport } from "next";
import { cache } from "react";

import { Ambiente } from "@/components/simulacao/Ambiente";
import { PaginaPagar, type DadosDaPagina } from "@/components/simulacao/pagamento/Pagina";
import { cssPlanoDaPagina } from "@/lib/demos/barra/plano";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { formatarValorMoeda } from "@/lib/demos/precos";
import { getDb } from "@/lib/firebase/admin";
import { IDIOMA_PADRAO } from "@/lib/idioma";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { falasDe } from "@/lib/simulacao/falas";
import { alvoDaCobranca } from "@/lib/simulacao/modulos/pagamento";
import { comSite } from "@/lib/simulacao/modulos/site";
import { agoraDaSessao } from "@/lib/simulacao/relogio";
import { acharCobranca } from "@/lib/simulacao/servidor/pagamento";
import { carregarDemo } from "@/lib/simulacao/servidor/sessao";
import { preencher } from "@/lib/simulacao/texto";

import { classeDeFontes, resolverDemo } from "../../comum";
import { DemoIndisponivel, metadataIndisponivel, viewportIndisponivel } from "../../Indisponivel";

/**
 * PAGAMENTO DE DEMONSTRAÇÃO, no celular que apontou a câmera para o QR.
 * Pública e sem login: quem abre é o endereço da cobrança. Nenhum dinheiro se
 * move, nenhum campo se preenche, e a página some junto com a sessão.
 */

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

const abrir = cache(async (token: string) => {
  const db = getDb();
  const agora = Date.now();
  const achada = await acharCobranca(db, token, agora);
  if (!achada) return undefined;
  const { apresentacao, cobranca, situacao } = achada;
  const estado = comSite(apresentacao.estado);
  const { pagamento } = estado.config;
  const fonte = await carregarDemo(db, apresentacao.demoId, apresentacao.avulsa);
  const resolvida = fonte && (await resolverDemo(fonte));
  // Baixa dada no balcão não tem página para abrir.
  if (!resolvida || !pagamento || cobranca.metodo === "local") return undefined;
  const alvo = alvoDaCobranca(estado, cobranca.agendamento);
  const { idioma, moeda, negocio, percentual } = pagamento;
  const dados: DadosDaPagina = {
    token,
    idioma,
    negocio,
    valor: formatarValorMoeda(cobranca.valorCent / 100, idioma, moeda),
    rotulo:
      cobranca.tipo === "sinal"
        ? preencher(falasDe(idioma).pag.sinalDe, { pct: String(percentual) })
        : alvo?.nome ?? "",
    metodo: cobranca.metodo,
    situacao,
    restaMs: Math.max(0, cobranca.venceEm - agoraDaSessao(estado, agora)),
    demonstracao: microcopiaSimulacao(idioma).demonstracao,
  };
  return { dados, resolvida, aparencia: aparenciaDoTema(resolvida.theme) };
});

const abrirSemErro = (token: string) => abrir(token).catch(() => undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const aberto = await abrirSemErro((await params).token);
  return {
    ...(aberto ? { title: falasDe(aberto.dados.idioma).pag.aviso } : metadataIndisponivel(IDIOMA_PADRAO)),
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const aberto = await abrirSemErro((await params).token);
  if (!aberto) return viewportIndisponivel();
  const { cores, topo } = aberto.aparencia;
  return { themeColor: topo === "bloco" ? cores.destaque : cores.fundo };
}

export default async function PagarPage({ params }: Props) {
  const aberto = await abrir((await params).token);
  if (!aberto) return <DemoIndisponivel idioma={IDIOMA_PADRAO} />;
  const { dados, resolvida, aparencia } = aberto;
  const { lancheria } = resolvida.theme;
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(dados.idioma)}`,
        }}
      />
      <style>{cssPlanoDaPagina(aparencia.cores.fundo)}</style>
      {lancheria && (
        <link rel="stylesheet" href={lancheria.folhaFontes} precedence="lancheria-fontes" />
      )}
      <Ambiente aparencia={aparencia} classeDeFontes={classeDeFontes(resolvida)}>
        <PaginaPagar dados={dados} />
      </Ambiente>
    </>
  );
}
