# Plano: `barbearia-editorial`, terceira versão

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/gracious-clarke-k0dsq7`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, 6419b8a) com a
`claude/vistoria-templates` trazida por merge, porque ela já mexeu nesta skin.

## Andamento

- [x] Plano
- [x] Item 1: `cadeira` sem o desenho
- [x] Item 2: `fachada` (escura) e `tabela` (clara)
- [x] Item 3: prova de olhar
- [x] Item 4: demos salvas, listas, regra no repositório, medição de `<svg>`
- [x] Verificação completa
- [x] Fechamento: padrão na branch (não tinha andado), suíte, ARCHITECTURE, PR sem merge

## A regra

Nenhum objeto desenhado em tamanho grande, em SVG, CSS ou canvas. Objeto do
ramo aparece em foto. A ideia de cada variante mora na estrutura da página, na
letra, na cor e no jeito de usar a foto. A `rolo` é a exceção aprovada e não
muda um pixel (capturas de antes em 390 e 1440, comparadas byte a byte).

## As quatro

| | `cadeira` | `rolo` | `fachada` (nova) | `tabela` (nova) |
|---|---|---|---|---|
| Ideia, em estrutura | foto da loja no alto e o nome entre trilhos de metal na borda dela | não muda | cada seção é uma foto de ponta a ponta com um bloco liso de texto encaixado na borda | a página é a tabela de preços da casa: uma grade de régua grossa em que a foto ocupa casas da grade |
| O nome | letra de níquel esticada entre os trilhos | estêncil | letra larga, sólida, presa na parede da própria foto da loja, que ocupa a primeira tela inteira | primeira linha da tabela, preto, na maior letra que couber, com três preços já na primeira tela |
| Cor | vinho e níquel | mostarda e jeans | verde-garrafa, branco e luz de lâmpada | branco, preto e azul-claro |
| Título | Alfa Slab One | Stardos Stencil | Special Gothic Expanded One | Schibsted Grotesk 900 |
| Corpo | Hanken Grotesk | Barlow | Instrument Sans | Schibsted Grotesk |
| Serviços | gomos de couro | ferramentas | linhas largas sobre um bloco que entra na foto, com botão em cada uma | linhas da tabela: nome e descrição, preço enorme, botão na própria linha |
| Equipe | arco grande e dois menores | bolsos | xadrez sem vão, foto e texto trocando de lado | índice: foto quadrada à esquerda, texto à direita, régua entre eles |
| Como funciona | cada passo entre dois trilhos, número grande à direita | correia com ilhoses | três blocos que recuam um degrau por passo | três casas com o número do tamanho da casa |
| Contato | chapa rebitada | jeans | foto alta com o endereço na letra da fachada | tabela de duas colunas: rótulo e dado |
| Movimento | o nome bascula | ferramentas sobem | a foto clareia uma vez, como luz acendendo | as réguas correm da esquerda para a direita |

Ordem das seções:

- `cadeira`: hero, servicos, filosofia, equipe, ritual, agendamentoRapido, depoimentos, agendamento, contato
- `rolo`: hero, servicos, agendamento, equipe, agendamentoRapido, filosofia, depoimentos, ritual, contato
- `fachada`: hero, agendamentoRapido, servicos, ritual, equipe, agendamento, filosofia, depoimentos, contato
- `tabela`: hero, servicos, equipe, agendamentoRapido, agendamento, ritual, filosofia, depoimentos, contato

## Decisões

- **Por que verde-garrafa e azul-claro**: vinho, mostarda e jeans já são das
  outras duas; na `barbearia-brasileira` há rosa, verde-água, azul-royal e
  preto com pele. Verde escuro e azul-claro sobre branco ficam longe de todas.
- **Os slots de foto continuam nas próprias seções**, porque o contrato
  compara a lista de slots das quatro variantes. Foto repetida como apoio (sem
  `data-demo-slot`) é permitida e segue a foto enviada pelo lead.
- **Agendar a partir do serviço**: nas duas novas cada serviço tem o próprio
  botão, com o nome do serviço na mensagem do WhatsApp. Sem canal, some.

## Prova de olhar

Dois subagentes diferentes, um por rodada, só com as imagens (390 px, "Barbearia
Central": abertura, serviços e página inteira das oito variantes, com letras
embaralhadas no lugar dos nomes).

**Rodada 1**

1. Desenho ou brincadeira: `rolo` ("clip-art chapado ao lado de uma foto
   real"), `pente` e `couro` em parte, `folhinha` um pouco. Nenhuma das três
   mexidas.
2. Acreditaria: `fachada` ("a mais crível"), `tabela`, `folhinha`, `degrade`.
   `cadeira` com ressalva: "metal e botões inchados lembram site de 2008".
   Não acreditaria: `rolo`, `pente`, `couro`.
3. Vazia: `degrade`, `pente`, `couro`; na `fachada`, só o bloco "O que você
   pode esperar".
4. Mais parecidas: `couro` e `rolo` (costura e tira de couro com furos). Em
   segundo, `tabela` e `fachada`.

Corrigido: botões da `cadeira` lisos, folga entre o nome e os trilhos, foto do
contato mais alta; na `tabela`, todos os preços no mesmo corpo; na `fachada`,
o recorte ao lado do bloco ficou largo de propósito, preço e botão a uma
distância fixa e foto grande em "O que você pode esperar".

**Rodada 2**

1. `rolo` "é o pior caso"; `pente` em parte; `folhinha` e `couro` pouco.
   Nenhuma das três mexidas.
2. Acreditaria: `fachada` ("o mais convincente"), `tabela` ("direto, preço na
   cara"), `cadeira` ("retrô meio brega, mas barbearia é assim") e `degrade`.
   `folhinha` com ressalva. Não acreditaria: `rolo`, `couro`, `pente`.
3. Nenhuma vazia no todo. "`tabela` é a mais seca, mas parece escolha."
4. Mais parecidas: `fachada` e `cadeira`, pela abertura (mesma foto, quase o
   mesmo recorte, dois botões lado a lado).

Corrigido depois da rodada 2, sem terceira rodada: a `fachada` abre com uma
cadeira só, de perto, e os botões ocupam a largura toda; os preços da `tabela`
alinham à esquerda; o couro da `cadeira` perdeu o brilho e a frase do capitonê
ficou menos torta e sobre fundo mais escuro.

## Ids antigos

| Antigo | Novo |
|---|---|
| `espelho`, `meia-noite` | `fachada` |
| `espuma`, `creme` | `tabela` |
| `norte`, `vinho`, `oliva` | `cadeira` |

Conferido no app de verdade (banco falso, fora do repositório): uma demo de
`espelho` e uma de `espuma`, com cor, fonte, ordem de seções, slogan e título
editados, mais as mesmas duas sem fonte editada. Rota pública, apresentação
(site e painel) e editor abrem com tudo; salvar no editor grava o id novo e
mantém as edições.

## Verificação (24/12/2026)

| O quê | Resultado |
|---|---|
| `rolo`, 8 capturas de página inteira em 390 e 1440 | idênticas byte a byte às de antes |
| `vitest`, tsc, lint, build | verdes |
| `qa-barbearia.mjs`: 4 variantes × 4 larguras × nome curto e longo × com e sem JavaScript | 64 casos verdes; 5.522 a 7.065 px em 390 |
| Contraste do que foi pintado, em 390 e 1440, com a foto padrão e com uma foto quase branca | 2.308 textos, nenhum abaixo de 4,5:1 |
| Passa da borda; WhatsApp sobre botão ou preço em 390 × 844 | nenhum |
| CLS | até 0,018 |
| `qa-visual.mjs --so=desenho,colapso` | verde |
| fps com CPU 4× | 60 nas 20 combinações de variante e modo de cor |
| `qa-apresentacao.mjs`, todos os roteiros | 1.255 conferências, tudo passou |

O que a verificação achou e foi corrigido: na `tabela`, o slogan entrava atrás
da foto entre 900 e 1200 px e o preço de três dígitos encostava na borda; na
`fachada`, o nome longo entrava atrás do bloco de texto no desktop, o terceiro
número dos passos tinha 4,38:1 e a frase sobre foto clara, 3,22:1.

Fora desta skin: a `imobiliaria-curada` noturna, na apresentação, oscila em
torno do corte de 45 quadros também no código de antes (medida intercalada,
14 cargas: mediana de 56,3 antes e 57,6 depois, com quedas pontuais a 39 a 44).

## Desenho grande nas outras skins (só lista, nada foi mexido)

Pela medição (`<svg>` sem `<text>` acima de 96 px, em 390):

- `tatuagem-editorial`: `botica` (frasco na abertura e um por serviço),
  `vitral` (ogivas, janelas e rosácea), `decalque` (serpente), `xilogravura`
  (raios entalhados, é textura e não objeto).
- `lancheria-2`: hambúrguer com rosto na abertura da `lancheria-diner` e da
  `lancheria-meia-noite`, e no rodapé da `diner`.
- `tatuagem-pigmento-vivo`: `aquarela`, `boreal` e `terra`, só linhas soltas.

A olho, porque são CSS, arquivo de imagem ou SVG com texto, que a medição não
alcança:

- `advocacia-acervo`, nas quatro: estátua da Justiça, coluna e pena, em gravura.
- `automotiva-reflexo`: `faixa` (carro de cima), `farol` (carro de frente) e
  `prancha` (carro de perfil, camadas e rodas). A `gota` é imagem de superfície.
- `barbearia-brasileira`: `couro` (tira), `folhinha` (calendário) e `pente`.
- `estetica-estudio-nove`, nas quatro: leque de amostras, toalha e utensílios.
- `multimarcas-vortice`: `campo` e `garagem` (carro em contorno e velocímetro).

Sem desenho grande: `petshop-focinho-feliz`, `imobiliaria-curada`,
`barbearia2-sul`, `lancheria-chapa-burger`, `tatuagem-pigmento-vivo` (`meia-noite`).
