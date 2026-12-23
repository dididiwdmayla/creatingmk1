# `tatuagem-editorial`: validação das quatro identidades (2026-12-23)

Refazimento completo da skin (`vitral`, `decalque`, `botica`,
`xilogravura`). Decisões em
[docs/plano-refazer-tatuagem-sombria.md](../../docs/plano-refazer-tatuagem-sombria.md).

## Fps

`node scripts/qa-visual.mjs --so=fps --skin=tatuagem-editorial`. Celular
390×844 (dpr 2), CPU 4×, efeito `grao` em 3, mediana de 5 cargas, piso 45.
**20/20 aprovadas**, menor mediana 59,7. Tabela em [FPS.md](FPS.md). O contador
de repintura não devolveu eventos: os zeros não provam ausência de repintura.

## Nome dentro do fundo

`node scripts/qa-titulo.mjs --so-contraste`: 5º percentil do contraste entre o
miolo das letras e o fundo, o pior entre os nomes curto e longo e as duas telas.
Com vídeo valem quatro quadros, e conta o pior.

| variante | sem vídeo | vídeo quase preto | vídeo quase branco |
|---|---|---|---|
| `vitral` | 12,24 | 5,03 | 15,83 |
| `decalque` | 10,00 | 4,88 | 4,88 |
| `botica` | 12,85 | 17,06 | 5,56 |
| `xilogravura` | 13,75 | 5,33 | 18,19 |

O laço completo (uma caixa de texto por caso, máscara alinhada, vídeo
aparecendo, fonte trocada no editor) passou nas quatro.

## Contraste e borda, todos os textos

Sem JavaScript, menu fechado, 360/390/540/1440 px, nomes "Ossa" e "Estúdio de
Tatuagem Nascimento e Albuquerque". Menor contraste: vitral 5,3, decalque 8,2,
botica 5,1, xilogravura 9,4. A página nunca passa da largura da tela. O nome
longo é cortado com reticências na barra do topo; no hero sai inteiro.

## Contrato e drasticidade

`node scripts/qa-tatuagem.mjs`, sem JavaScript, 390 e 1100 px: um `<h1>`, dez
seções sem duplicata, dez slots com caixa, nome em até 3 linhas, portfólio até
2.000 px no celular. Diferença média em cinza entre pares: 94 a 114.
Dados em [contrato-browser.json](contrato-browser.json).

## Deslocamento de layout

`node scripts/qa-cls.mjs --so=skins`: vitral 0,0083, decalque 0,0036, botica
0,0782, xilogravura 0,0332 (limite 0,1).

## Colapso de imagem

`node scripts/qa-visual.mjs --so=colapso`: 10 slots com caixa em cada uma das
quatro.

## Vistos em outras skins, não tocados aqui

As duas rodadas acima passam por todas as skins e reprovaram duas que esta
entrega não altera: `lancheria-2` em `lancheria-diner` (`imagens.hero` sem
caixa) e `multimarcas-vortice` em `campo` (deslocamento 0,95).

## Demos antigas

`sangue`, `vesperal`, `cripta` e `marfim`, com destaque, fonte, ordem e textos
editados, abertas na rota pública e no editor e salvas de novo sobre um banco
falso local (patch revertido): nenhuma edição perdida, fonte e identidade
corretas.
