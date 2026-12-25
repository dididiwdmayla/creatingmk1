# Plano: refazer `petshop-focinho-feliz`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/epic-wright-v1lixk`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit f65d3b3).

## Andamento

- [x] Item 1: base nova, `escolha` e `olhar`
- [ ] Item 2: `visita`, `tabela` e a prova de olhar
- [ ] Item 3: textos, demos salvas, listas, testes
- [ ] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

| | `escolha` | `olhar` | `visita` | `tabela` |
|---|---|---|---|---|
| Ideia, como estrutura | A página é uma escolha: as fotos são os botões, e o que vem embaixo responde. | A página é uma pilha de fatias de foto, de borda a borda, cada uma com o olhar de um bicho, e cada olhar abre um serviço. | A página anda na ordem da visita: o bicho que chega em cima, o que sai embaixo, e a casa é o que acontece no meio. | A página é a tabela de preços da casa em letra enorme, e o bicho recortado atravessa as linhas dela. |
| O nome na primeira tela | no alto, em letra gorda, acima de duas fotos tocáveis | no alto, em azul, com três fatias de olhar empilhadas até o pé da tela | num bloco verde preso entre a foto da chegada e a da saída | na largura toda, com o cachorro saindo por baixo da linha |
| Fundo | amarelo-gema (claro) | azul-cobalto (escuro) | branco e verde-folha (claro) | rosa-forte (claro) |
| Outras cores | marrom-chocolate, branco | branco, pêssego | verde-escuro | vinho, branco |
| Título | Gabarito 900 | Young Serif | Hepta Slab 800 | Sofia Sans Extra Condensed 900 |
| Corpo | Hanken Grotesk | Instrument Sans | Source Sans | Archivo |
| Jeito de usar a foto | retângulo que é botão, com o rótulo embaixo | fatia baixa e larga, só olhos e focinho | foto inteira, de trabalho, em sequência | recorte sem fundo, passando na frente das linhas |
| Serviços | caixas de marcar em linhas grandes, sob o título que repete a escolha | uma fatia de olhar por serviço, com nome, preço e botão embaixo | lista limpa com foto do serviço nas quatro primeiras | linhas de tabela que viram cor cheia quando marcadas |
| Pedido de horário | três fotos em altura crescente são o porte | faixa de botões grandes, um embaixo do outro | ficha de recepção em três passos | mais três linhas da mesma tabela |
| Galeria | fotos em duas alturas, sem legenda | o bicho inteiro, em grade encostada | uma foto grande e uma tira que passa para o lado | bichos recortados em pé na mesma linha |
| Equipe | quatro fotos numa fileira que passa para o lado | texto ao lado de fatias verticais | lista, foto pequena quadrada e função | função em letra enorme, foto na ponta da linha |
| Contato | bloco marrom | olhar do gato e dados embaixo | bloco verde com linhas | últimas linhas da tabela |
| Movimento só dela | a foto escolhida cresce e a outra recua | a fatia desliza de leve com a rolagem, como quem segue com os olhos | uma foto da visita cobre a anterior | o cachorro sobe de trás da linha uma vez |

Ordem das seções:

- `escolha`: hero, servicos, pedido, faixa, comoFunciona, equipe, galeria, diferenciais, numeros, depoimentos, ctaFinal, contato
- `olhar`: hero, servicos, faixa, pedido, galeria, numeros, comoFunciona, equipe, depoimentos, diferenciais, ctaFinal, contato
- `visita`: hero, comoFunciona, servicos, pedido, equipe, faixa, galeria, depoimentos, numeros, diferenciais, ctaFinal, contato
- `tabela`: hero, servicos, pedido, galeria, diferenciais, comoFunciona, equipe, numeros, depoimentos, faixa, ctaFinal, contato

Ids antigos, por luminância: `pastel` → `escolha`, `menta` → `visita`,
`blush` → `tabela` (as três claras) e `meia-noite` → `olhar` (a escura).

## Decisões

- **A imobiliária ainda não está na padrão** (nenhum PR aberto nem mesclado em
  24/12/2026). O trabalho segue assim mesmo; no fechamento a padrão volta para
  cá, e as duas migrações só se cruzam nas listas.
- **O contrato cresce em uma seção**: `pedido` (Pedido de horário), logo depois
  de `servicos`. É sempre o pedido completo (bicho, porte, serviços, mensagem),
  porque o operador pode ocultar qualquer outra. Abertura e serviços só são
  atalhos da mesma escolha.
- **A escolha é uma só na página inteira** (`interactive/Pedido.tsx`): todo link de
  WhatsApp da skin leva o que já foi marcado. Nada nasce marcado.
- **As palavras do pedido** (cachorro, porte médio, a frase da mensagem) são cromo,
  nas sete línguas, em `frases.ts`. Nunca há conta de preço por porte.
- **Fotos trocadas de slot**, para cada uma dizer o que o texto diz: `servico-4` é a pata
  na mão (era `equipe-3`), `equipe-1` o cachorro no carro, chegando (era
  `servico-4`), `equipe-2` um recorte de perto do banho e `equipe-3` a tosa na
  tesoura (era `equipe-2`). A antiga `equipe-1`, escura, saiu.
- **Recorte de foto** (`public/demos/petshop/recorte/`): a mesma foto padrão sem
  fundo, só na `tabela`. O slot continua guardando o arquivo de sempre, e a
  foto que o lead envia entra num retângulo, no mesmo lugar.
- O `h1` é sempre o nome; `secoes.hero.titulo` editado vira a linha de apoio.
- Seis serviços, na escada 99/199, com "a partir de". "Banho e tosa" (199) nunca
  sai mais caro que a soma.
- `numeros` nasce com a lista vazia e `depoimentos` também: âncora sem altura.
- Os SVG de reserva por slot tinham bicho desenhado; viram superfície neutra.
