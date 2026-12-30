# Barbearia Brasileira: validação

Data: 23/12/2026. Plano em [docs/plano-barbearia-brasileira.md](../../docs/plano-barbearia-brasileira.md).

| Portão | Resultado |
|---|---|
| Contrato no navegador (4 variantes × 360/390/540/1440 × nome curto e longo × com e sem JS) | 64 de 64 |
| Altura em 390 px | 6.053 a 6.970 px (alvo 8.500) |
| Fps (variante × modo de cor, CPU 4×) | 60 nas 20 células |
| Deslocamento de layout | 0,000 a 0,019 (limite 0,1) |
| Colapso de imagem | 28 fotos, nenhuma colapsada |
| Barra do navegador | sem divergência |
| Contraste medido no pixel, texto por texto (360/390/1440) | 4,5:1 ou mais |
| Testes | 4.411 verdes; tipos, lint e build ok |

O fps, a barra e o deslocamento foram medidos antes dos últimos ajustes de CSS (altura da foto
na abertura do `degrade`, contato da `folhinha`, cinza dos dias passados) e não foram repetidos.
Contrato, colapso e contraste rodaram depois dos dois primeiros.

No mesmo portão de deslocamento, `multimarcas-vortice:campo` reprova (0,93). Já reprovava antes desta skin.

**Prova de identidade:** doze telas em cinza, mesmo nome de negócio, vistas por quem não leu o
código: as quatro daqui, as quatro da Editorial e as quatro da Sul. Resposta: nove desenhos. As quatro
daqui e as quatro da Editorial saíram todas distintas; as quatro da Sul contaram como uma só.
A prova apontou o contato da `folhinha` como genérico, e ele foi refeito.

**Limite conhecido:** sem WhatsApp cadastrado, os dias da `folhinha` não são links, e sem endereço o
título do contato continua aparecendo.

```sh
npm run build
node scripts/qa-barbearia.mjs --skin=barbearia-brasileira --sem-build
node scripts/qa-visual.mjs --so=colapso,barra --skin=barbearia-brasileira --sem-build
node scripts/qa-visual.mjs --so=fps --skin=barbearia-brasileira --sem-build   # sozinho
```

## Composição (30/12/2026)

Plano e rodadas em [docs/plano-barbearia-brasileira-composicao.md](../../docs/plano-barbearia-brasileira-composicao.md).

| Portão | Resultado |
|---|---|
| Células (153, em 360/390/768/1280; agenda no site, nos dois e no WhatsApp) | 0 achado |
| Cada acabamento que a personalidade aceita, 360 e 1280 | 0 achado |
| Aberturas (toda abertura em toda silhueta, nome de 40, 21 e 4 letras) | 0 achado |
| Sorteio (60 páginas por personalidade, dados difíceis) | 0 achado |
| Fps e deslocamento, composição mais pesada de cada uma | 60 fps, 0,000 |
| Contrato no navegador | 64 de 64 |
| Agenda: cada botão abre o que diz, nos três modos | sem falha |
| Ponto principal da foto | 112 recortes, todos com o ponto à vista |
| Colapso, desenho grande, Cor do site | ok |
| Demo sem composição, contra a branch padrão | só mudam os consertos da primeira tela, em 390 px |
