# Barbearia Sul: validação

Data: 24/12/2026. Plano e prova de olhar em [docs/plano-refazer-barbearia-sul.md](../../docs/plano-refazer-barbearia-sul.md).

| Portão | Resultado |
|---|---|
| Contrato no navegador (4 variantes × 360/390/540/1440 × nome curto e longo × com e sem JS) | 64 de 64 |
| Altura em 390 px | 5.292 a 6.857 px (alvo 8.500) |
| Fps (variante × modo de cor, CPU 4×) | 60 nas 20 células |
| Deslocamento de layout | 0,009 a 0,013 (limite 0,1) |
| Colapso de imagem | 45 fotos, nenhuma colapsada |
| Barra do navegador | sem divergência |
| Contraste medido no pixel, texto por texto (com foto, só telefone, sem foto; 360/390/540/1440) | 4,5:1 ou mais |
| Botão fixo do WhatsApp na primeira tela | não cobre botão nem preço nas mesmas telas |
| Apresentação (`skins,cls,agenda,site,pagamento,dono`) | tudo passou, em `parede` e `lateral` |
| Testes | 4.810 verdes; tipos, lint e build ok |
| Demo antiga (cor, duas fontes, ordem, textos e serviços) nos quatro ids | igual no servidor e no editor; salvar não perde edição; `marfim` e `musgo` também na apresentação |

No portão de deslocamento, `multimarcas-vortice:campo` reprova (1,02). Já reprovava antes desta skin.

```sh
npm run build
node scripts/qa-barbearia.mjs --skin=barbearia2-sul --sem-build
node scripts/qa-visual.mjs --so=colapso,barra --skin=barbearia2-sul --sem-build
node scripts/qa-visual.mjs --so=fps --skin=barbearia2-sul --sem-build   # sozinho
```
