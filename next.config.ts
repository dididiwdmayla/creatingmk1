import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * A linha "No ar: versão de …" (src/lib/versao.ts). O `??=` faz todo
   * processo do build herdar a mesma hora.
   */
  env: {
    VERSAO_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA ?? "",
    VERSAO_EM: (process.env.VERSAO_EM ??= new Date().toISOString()),
  },
  images: {
    // Imagens de demo sobem para o Firebase Storage e são servidas públicas
    // (ver src/lib/firebase/storage.ts). As skins usam <Image unoptimized>,
    // mas o pattern fica declarado para o caso de alguma skin otimizar.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
      },
    ],
  },
  /**
   * As imagens do motor da lancheria-2 têm caminho e hash fixados no pacote
   * (`vendor/lancheria-rx`). O original de 2000–2400 px fica no repositório
   * como referência; quem o navegador recebe, no mesmo endereço, é a versão
   * leve gerada por `scripts/variantes-foto.mjs` — `beforeFiles` porque o
   * arquivo original existe em `public/` e venceria uma regra comum.
   */
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:pasta(fixos|camadas|macro|chapa)/:arquivo([a-z0-9-]+\\.webp)",
          destination: "/leves/:pasta/:arquivo",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  /**
   * `public/` sai com `max-age=0, must-revalidate`: reabrir a demo na frente
   * do cliente revalidava foto por foto. Um dia de cache e um mês servindo a
   * cópia enquanto confere — o nome do arquivo não leva hash, então trocar
   * uma foto de exemplo demora até um dia para aparecer em quem já abriu.
   */
  async headers() {
    return [
      {
        source: "/:pasta(demos|fixos|camadas|macro|chapa|fichas|fontes)/:arquivo*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" },
        ],
      },
    ];
  },
};

export default nextConfig;
