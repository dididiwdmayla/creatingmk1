# Fontes das variantes da `tatuagem-editorial`

Subconjunto `latin`, WOFF2 dos pacotes `@fontsource/*` no npm, versionados aqui
para o build não depender de rede. Cada variante carrega só o próprio par, por
`import()` (ver `src/components/demos/tatuagem/fontes.ts`).

| Variante | Título | Corpo |
|---|---|---|
| `vitral` | Grenze Gotisch 800 (OFL) | Alegreya Sans 400/700 (OFL) |
| `decalque` | Berkshire Swash 400 (OFL) | Instrument Sans, de `core.ts` |
| `botica` | Smokum 400 (Apache 2.0) | Old Standard TT 400/700 (OFL) |
| `xilogravura` | Londrina Solid 900 (OFL) | Zilla Slab 500/700 (OFL) |

O texto da licença de cada família está em `files/<familia>-LICENSE.txt`.

Trocou a fonte de título? Atualize também a tabela de larguras em
`src/components/demos/tatuagem/medidas.ts`: é ela que dimensiona o nome.
