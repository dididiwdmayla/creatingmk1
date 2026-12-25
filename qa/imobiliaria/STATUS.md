# Imobiliária Curada: validação

Data: 25/12/2026. Plano e prova de olhar em [docs/plano-refazer-imobiliaria.md](../../docs/plano-refazer-imobiliaria.md).

| Portão | Resultado |
|---|---|
| Contrato no navegador (4 variantes × 360/390/540/1440 × nome curto e longo × com e sem JS) | 64 de 64 |
| Altura em 390 px | `busca` 5.143, `lados` 5.230, `preco` 6.563, `catalogo` 8.634 px (alvo próprio de 9.500: cada imóvel é uma tela) |
| Fps (variante × modo de cor, CPU 4×) | 60 nas 20 células |
| Deslocamento de layout | 0,008 a 0,039 (limite 0,1) |
| Colapso de imagem | 49 fotos, nenhuma colapsada |
| Objeto desenhado em tamanho grande | nenhum; a skin saiu da lista das anteriores à regra |
| Barra do navegador | sem divergência |
| Contraste medido no pixel, texto por texto (com foto e completo, sem foto e só telefone; 360/390/540/1440) | 4,5:1 ou mais |
| Botão fixo do WhatsApp na primeira tela | não cobre botão nem preço |
| Nome e preço longos com cada uma das 24 fontes do editor | nada passa da borda |
| Dois imóveis só, um deles sem foto | nada quebra nem sobra |
| Apresentação (vendido, preço ao vivo, proposta, pagamento, painel) | tudo passou; site ao vivo e proposta nas quatro |
| Demo antiga (cor, duas fontes, ordem, textos e imóveis) nos quatro ids | igual no servidor, no editor e na apresentação; salvar não perde edição |

Dois achados destes laços, já corrigidos: com fonte trocada no editor, o preço e o nome
da `preco` passavam da borda; e mudar o preço ao vivo reordenava a tabela, com a linha
pulando de lugar. A ordem agora é a de quando a página abriu.

```sh
npm run build
node scripts/qa-barbearia.mjs --skin=imobiliaria-curada --sem-build
node scripts/qa-visual.mjs --so=colapso,barra,desenho --skin=imobiliaria-curada --sem-build
node scripts/qa-visual.mjs --so=fps --skin=imobiliaria-curada --sem-build   # sozinho
```
