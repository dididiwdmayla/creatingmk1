# Petshop Focinho Feliz: validação

Data: 25/12/2026. Plano e prova de olhar em [docs/plano-refazer-petshop.md](../../docs/plano-refazer-petshop.md).

| Portão | Resultado |
|---|---|
| Contrato no navegador (4 variantes × 360/390/540/1440 × "Tob" e "Pet Shop e Banho e Tosa Amigo Fiel" × com e sem JS) | 64 de 64 |
| Altura em 390 px | 6.297 a 7.297 px (alvo 7.500) |
| Fps (variante × modo de cor, CPU 4×) | 60 nas 20 células |
| Deslocamento de layout | 0,010 a 0,013 (limite 0,1) |
| Colapso de imagem e desenho grande | nenhum nas quatro |
| Barra do navegador | sem divergência |
| Contraste, texto por texto, antes e depois de marcar tudo (identidade cheia e só telefone; 360/390/1440) | 5,4:1 no pior caso |
| Botão fixo do WhatsApp na primeira tela | não cobre botão nem preço |
| Apresentação (`fluxo,sinal,um,skins,cls,agenda,site,pagamento,dono`, em `escolha` e `olhar`; `disputa,mensagens` sem filtro) | tudo passou |
| Demo antiga (cor, três fontes, ordem, textos, serviços, `numeros` e `depoimentos` preenchidos) nos quatro ids | igual no servidor, no editor e na apresentação; salvar grava o id novo sem perder edição |
| Testes | suíte inteira verde; tipos, lint e build ok |

`--so=disputa --filtro=petshop` reprova sozinho por causa do laço, não da skin: com
o filtro, a demo sorteada tem dois profissionais, e dois agendamentos no mesmo
horário são corretos. No portão de colapso, `lancheria-2:lancheria-diner` reprova
(`imagens.hero` sem caixa); esta skin não toca nela.

```sh
npm run build
node scripts/qa-barbearia.mjs --skin=petshop-focinho-feliz --sem-build
node scripts/qa-visual.mjs --so=colapso,desenho,barra --skin=petshop-focinho-feliz --sem-build
node scripts/qa-cls.mjs --so=skins --skin=petshop-focinho-feliz --sem-build
node scripts/qa-visual.mjs --so=fps --skin=petshop-focinho-feliz --sem-build   # sozinho
```
