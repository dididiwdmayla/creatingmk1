# Plano: refazer `petshop-focinho-feliz`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/epic-wright-v1lixk`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit f65d3b3).

## Andamento

- [x] Item 1: base nova, `escolha` e `olhar`
- [x] Item 2: `visita`, `tabela` e a prova de olhar
- [x] Item 3: textos, demos salvas, listas, testes
- [ ] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

| | `escolha` | `olhar` | `visita` | `tabela` |
|---|---|---|---|---|
| Ideia, como estrutura | A página é uma escolha: as fotos são os botões, e o que vem embaixo responde. | A página é uma pilha de fatias de foto, de borda a borda, cada uma com o olhar de um bicho, e cada olhar abre um serviço. | A página anda na ordem da visita: o banho em cima, a tosa embaixo, a casa no meio, e cada etapa cobre a anterior. | A página é a tabela de preços da casa em letra enorme, e o bicho recortado atravessa as linhas dela. |
| O nome na primeira tela | no alto, em letra gorda, acima de duas fotos tocáveis | no alto, em azul, com três fatias de olhar empilhadas até o pé da tela | num bloco verde preso entre a foto do banho e a da tosa | na largura toda, com o cachorro saindo por baixo da linha |
| Fundo | amarelo-gema (claro) | azul-cobalto (escuro) | branco e verde-folha (claro) | rosa-forte (claro) |
| Outras cores | marrom-chocolate, branco | branco, pêssego | verde-escuro | vinho, branco |
| Título | Gabarito 900 | Young Serif | Hepta Slab 800 | Sofia Sans Extra Condensed 900 |
| Corpo | Hanken Grotesk | Instrument Sans | Source Sans | Archivo |
| Jeito de usar a foto | retângulo que é botão, com o rótulo embaixo | fatia baixa e larga, só olhos e focinho | foto inteira, de trabalho, em sequência | dois recortes sem fundo apoiados nas linhas, e o resto em células |
| Serviços | caixas de marcar em linhas grandes, sob o título que repete a escolha | uma fatia de olhar por serviço, com nome, preço e botão embaixo | duas fotos de trabalho e lista só de texto, com botão | linhas de tabela que viram cor cheia quando marcadas |
| Pedido de horário | três fotos em altura crescente são o porte | células grandes que invertem de cor | ficha de recepção com quadradinhos de marcar | mais três linhas da mesma tabela |
| Galeria | fotos em duas alturas, sem legenda | o bicho inteiro, em grade encostada | uma foto grande e uma tira que passa para o lado | seis células entre linhas grossas |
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
  `servico-4`), `equipe-2` um recorte de perto do banho, `equipe-3` a tosa na
  tesoura (era `equipe-2`) e `servico-3` um recorte dela (eram dois cães na grama). A antiga `equipe-1`, escura, saiu.
- **Recorte de foto** (`public/demos/petshop/recorte/`): a mesma foto padrão sem
  fundo, só na `tabela`. O slot continua guardando o arquivo de sempre, e a
  foto que o lead envia entra num retângulo, no mesmo lugar.
- O `h1` é sempre o nome; `secoes.hero.titulo` editado vira a linha de apoio.
- Seis serviços, na escada 99/199, com "a partir de". A tosa avulsa é a higiênica
  (99) e a completa só vem com o banho (199): com "Tosa" a 199 o banho saía de graça.
- `numeros` nasce com a lista vazia e `depoimentos` também: âncora sem altura.
- Os SVG de reserva por slot tinham bicho desenhado; viram superfície neutra.
- `servicos.cta` leva à seção `pedido`, e não direto ao WhatsApp: a mensagem
  completa (porte incluído) sai de um lugar só. O "Agendar" de cada serviço
  (`olhar`, `visita`) abre o WhatsApp já com aquele serviço.

## Prova de olhar

Subagente sem acesso ao código, só com as 16 capturas em 390 px ("Pet Shop
Central"). Duas rodadas, avaliadores diferentes, letras embaralhadas.

| Pergunta | 1ª rodada | 2ª rodada |
|---|---|---|
| Quantos sites? Mais parecidos? | Quatro visuais sobre o mesmo molde. `escolha` e `visita` (serviços com miniatura, pedido em botões redondos). | Quatro caras diferentes sobre o mesmo esqueleto de seções. `escolha` e `tabela` (abertura empilhada, lista com quadradinho). |
| Desenho, infantil ou modelo pronto? | Nenhuma é desenho nem infantil. `visita` do meio para baixo parece modelo. | Nenhuma é desenho nem infantil. `escolha` lembra aplicativo de entrega; os recortes da `tabela` pareciam colagem amadora. |
| Qual poria no ar? Qual não? | `escolha` amanhã; não a `visita` ("chega/sai" com cães diferentes soa falso). | `escolha` amanhã, `visita` em seguida; não a `tabela`, pelos recortes. |
| Como marcaria um banho? | Conseguiu nas quatro. Tropeço: linhas da `tabela` sem sinal de toque; `escolha` parecia perguntar duas vezes. | Conseguiu nas quatro. Tropeço: "Marcar no WhatsApp" antes do porte; preços da abertura da `tabela` sem sinal de toque. |

**Corrigido depois da 1ª:** legendas de antes e depois fora; `visita` sem
miniatura nos serviços e com ficha de quadradinhos; verde mais escuro que o do
botão de WhatsApp; fotos de serviço que mostram o serviço, inclusive nas fatias
da `olhar`; quadradinho nas linhas da `tabela`; títulos de equipe que não
prometem retrato; "Tosa" vira "Tosa higiênica"; textos de `faixa` diferentes.

**Corrigido depois da 2ª:** só dois recortes na `tabela` (cachorro da abertura e
spitz), galeria em foto inteira; preço da abertura marca o serviço; um caminho só
até a mensagem; "Q" longe da linha de baixo; cão azulado (`galeria-2`) em cor natural.

**Fica como está:** o esqueleto comum (mesmas seções e campos) é do contrato, e
as fotos são as mesmas quinze nas quatro.

## Achados do teste com demo antiga

Com destaque amarelo, título em Playfair e outra ordem de seções: a `visita`
escrevia texto na cor de destaque (amarelo sobre branco) e agora só a usa como
fundo; a `tabela`, medida para letra estreita, estourava com fonte larga e agora
encolhe os títulos (`--letra`); a `escolha` tirava o respiro da galeria contando
com a vizinha.
