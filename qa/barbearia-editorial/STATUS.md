# Barbearia Editorial: validação das quatro identidades

Data: 2026-12-23. Identidades: `couro`, `vapor`, `pente`, `frasco`.
Harness: `/interno/demo-qa?skin=barbearia-editorial&preset=<id>`.

| Verificação | Resultado |
|---|---|
| Prova às cegas, em cinza, 390 px | 5 sites vistos, 5 esperados (as quatro e a `barbearia2-sul` que está na árvore) |
| Fps, celular, CPU 4×, 4 variantes × 5 modos de cor | 20 de 20 acima do piso de 45; menor mediana 55,9 (`vapor`) |
| Deslocamento de layout | couro 0,0026; vapor 0,0062; pente 0,0190; frasco 0,0061; preview do editor 0,0023 (teto 0,1) |
| Colapso de imagem | 28 slots, nenhum colapsado |
| Barra do navegador | sem divergência nas quatro |
| Contrato no navegador, 360/390/540/1440, com e sem JavaScript | 32 de 32 |
| Altura no celular (390 px) | entre 5.700 e 6.250 px (alvo 8.500) |
| Nome com a fonte própria e com fontes largas do catálogo, em várias larguras | 104 de 104 dentro da peça |
| Demos antigas (`norte`, `meia-noite`, `creme`, `vinho`, `oliva`), puras e editadas | abrem na rota pública; `creme` e `oliva` salvas pelo editor sem perder edição |

## Contraste

Medido no pixel da letra contra o fundo sem texto. Mínimos: nome do `couro` e título
sobre a tira 5,07; nome do `vapor` sobre a foto 5,5; `pente` 10,9. Medição pela caixa
do texto acusa falso negativo no couro (costura e sombra dentro da caixa) e no
`pente` (dentes atrás da caixa): nesses casos vale a medida na letra.

## Limites

- O contador LayerTree não retornou eventos de pintura: os zeros de Mpx/s em
  [FPS.md](FPS.md) não provam ausência de repintura e não entram no portão.
- O fps e o preview do editor foram medidos antes do merge do Modo Apresentação; o código
  da skin não mudou depois.
- A prova de identidade precisa ser refeita, com oito, quando a `barbearia2-sul`
  nova entrar.
- O mecanismo de "print desatualizado" não existe na árvore: a versão visual não foi subida.

Dados: [FPS.md](FPS.md), [fps.json](fps.json), [contrato-browser.json](contrato-browser.json), [portoes.log](portoes.log).

## Reprodução

```sh
npm run build
node scripts/qa-barbearia.mjs --sem-build
node scripts/qa-visual.mjs --so=colapso,barra,avulsa,variante --skin=barbearia-editorial --sem-build
node scripts/qa-visual.mjs --so=fps --skin=barbearia-editorial --sem-build
node scripts/qa-cls.mjs --so=skins --sem-build
```
