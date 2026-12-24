"use client";

import dynamic from "next/dynamic";

/**
 * O motor da lancheria-2 num pedaço de JavaScript só dele. As skins são
 * escolhidas no servidor, e o Next junta TODO componente de cliente
 * alcançável pela rota num pacote único (ver a nota em "Lazy Loading" da
 * documentação: importar dinamicamente a partir do servidor não divide): sem
 * esta fronteira, os ~37 KB comprimidos do raio-x do hambúrguer iam junto na
 * demo de uma barbearia ou de um escritório de advocacia.
 *
 * Continua renderizado no servidor (`ssr` ligado, sem `loading`), então o
 * HTML sai inteiro e o Next emite o `preload` do pedaço.
 */
export const Lancheria = dynamic(() =>
  import("@radar/lancheria-rx/client").then((m) => m.Lancheria),
);
