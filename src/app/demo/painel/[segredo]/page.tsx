import type { Metadata, Viewport } from "next";
import { cache } from "react";

import { Ambiente } from "@/components/simulacao/Ambiente";
import { PainelSobDemanda } from "@/components/simulacao/CamadaSobDemanda";
import { cssPlanoDaPagina } from "@/lib/demos/barra/plano";
import { getDb } from "@/lib/firebase/admin";
import { IDIOMA_PADRAO } from "@/lib/idioma";
import { acessar, encerrada } from "@/lib/simulacao/servidor/repo";
import { carregarDemo } from "@/lib/simulacao/servidor/sessao";

import { dadosDaCamada, rotulosSemErro } from "../../apresentacao";
import { classeDeFontes, resolverDemo } from "../../comum";
import { DemoIndisponivel, metadataIndisponivel, viewportIndisponivel } from "../../Indisponivel";

/**
 * O PAINEL DO DONO no modo Apresentação. Pública e sem login de propósito: o
 * segundo celular pode ser o do próprio cliente do Radar. Quem abre é o
 * segredo do painel, e só ele.
 *
 * Vencido, encerrado, errado, o segredo do CLIENTE ou a demo apagada dão
 * todos a mesma página neutra, sem dizer qual foi o caso.
 */

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ segredo: string }> };

/** Uma vez por requisição: metadata, viewport e página usam o mesmo resultado. */
const abrir = cache(async (segredo: string) => {
  const db = getDb();
  const agora = Date.now();
  const acesso = await acessar(db, segredo);
  if (!acesso || acesso.papel !== "painel" || encerrada(acesso.apresentacao, agora)) return undefined;

  const { demoId, avulsa } = acesso.apresentacao;
  const fonte = await carregarDemo(db, demoId, avulsa);
  const resolvida = fonte && (await resolverDemo(fonte));
  if (!resolvida) return undefined;
  const { theme, data } = resolvida;
  return {
    resolvida,
    dados: dadosDaCamada(
      acesso,
      segredo,
      { idioma: resolvida.fonte.idioma, data, theme, rotulos: await rotulosSemErro(db) },
      agora,
    ),
  };
});

const abrirSemErro = (segredo: string) => abrir(segredo).catch(() => undefined);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const aberto = await abrirSemErro((await params).segredo);
  return {
    ...(aberto ? { title: aberto.dados.negocio } : metadataIndisponivel(IDIOMA_PADRAO)),
    robots: { index: false, follow: false },
    // O endereço É o segredo: nenhum clique para fora pode levá-lo junto.
    referrer: "no-referrer",
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const aberto = await abrirSemErro((await params).segredo);
  if (!aberto) return viewportIndisponivel();
  // A barra do navegador continua o topo do painel.
  const { cores, topo } = aberto.dados.aparencia;
  return { themeColor: topo === "bloco" ? cores.destaque : cores.fundo };
}

export default async function PainelPage({ params }: Props) {
  const aberto = await abrir((await params).segredo);
  if (!aberto) return <DemoIndisponivel idioma={IDIOMA_PADRAO} />;

  const { dados, resolvida } = aberto;
  const { lancheria } = resolvida.theme;
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.lang=${JSON.stringify(dados.idioma)}`,
        }}
      />
      <style>{cssPlanoDaPagina(dados.aparencia.cores.fundo)}</style>
      {/* Tema calibrado traz a própria folha de fontes; na página dele quem a
          carrega é o componente da skin, que aqui não existe. */}
      {lancheria && (
        <link rel="stylesheet" href={lancheria.folhaFontes} precedence="lancheria-fontes" />
      )}
      <Ambiente aparencia={dados.aparencia} classeDeFontes={classeDeFontes(resolvida)}>
        <PainelSobDemanda dados={dados} />
      </Ambiente>
    </>
  );
}
