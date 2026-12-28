import Link from "next/link";

/**
 * O texto da mensagem com os links DO RADAR clicáveis. Nada é interpretado
 * como HTML: o texto é cortado nos endereços, e o que não é endereço do Radar
 * continua texto. Link de outro site também: na conversa da equipe, um clique
 * só leva a uma tela daqui.
 */

/** Primeiro pedaço dos caminhos que existem: "/leads/abc" é link, "e/ou" não. */
const TELAS =
  "hoje|mundo|leads|buscas|demos|demos-avulsas|demo|mensagens|manual|config";

const ENDERECO = new RegExp(
  `https?://[^\\s<>"']+|(?<=^|[\\s(])/(?:${TELAS})(?=[/?#\\s.,;:!)]|$)[^\\s<>"']*`,
  "g",
);

/** A pontuação da frase não faz parte do link. */
const PONTUACAO_FINAL = /[.,;:!?)\]]+$/;

function caminhoNoRadar(endereco: string, origem: string): string | undefined {
  if (endereco.startsWith("/")) return endereco;
  try {
    const url = new URL(endereco);
    return url.origin === origem ? `${url.pathname}${url.search}${url.hash}` : undefined;
  } catch {
    return undefined;
  }
}

export function TextoComLinks({ texto, origem }: { texto: string; origem: string }) {
  const partes: React.ReactNode[] = [];
  let fim = 0;
  for (const achado of texto.matchAll(ENDERECO)) {
    const endereco = achado[0].replace(PONTUACAO_FINAL, "");
    const caminho = caminhoNoRadar(endereco, origem);
    if (!caminho) continue;
    partes.push(
      texto.slice(fim, achado.index),
      <Link key={achado.index} href={caminho} className="break-all font-semibold underline">
        {endereco}
      </Link>,
    );
    fim = achado.index + endereco.length;
  }
  return (
    <>
      {partes}
      {texto.slice(fim)}
    </>
  );
}
