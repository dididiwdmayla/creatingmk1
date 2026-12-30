# Receita: dar composição a uma skin

Escrita depois do piloto na `barbearia2-sul`. O contrato e as regras do motor
estão em ARCHITECTURE.md, "Composição das demos". Aqui está o COMO, o que
custou e o que recomendo para as outras. A segunda skin feita por ela foi a
`barbearia-brasileira`.

## Dois tipos de skin

- **Desenhos que se misturam** (`advocacia-acervo`, `tatuagem-pigmento-vivo`,
  `automotiva-reflexo`). Todas as personalidades usam o mesmo HTML, e cada
  seção já tinha um desenho por personalidade. Composição é declarar os
  desenhos, consertar os que quebram fora de casa e escrever o acabamento.
- **Uma folha por personalidade** (`barbearia2-sul`, `barbearia-brasileira` e
  as que faltam). Uma
  ideia manda em tudo: a parede de peças encostadas, o corte em ângulo, a foto
  na lateral, o pedido. Misturar folhas mata as quatro. Todo formato é a mesma
  ideia rearrumada: a foto troca de lado, a lista abre em blocos, a galeria
  vira tira, os dados viram peças.

Skin nova: escolha o primeiro tipo sempre que a linguagem deixar. Sai mais
barato e varia mais.

## Passo a passo

1. **Escreva a ideia de cada personalidade em uma frase.** Tudo que vier
   depois responde a ela. Na `lateral`: "a tira de fotos fica à direita, e o
   botão do WhatsApp cai em cima dela".
2. **Liste de dois a três gestos por seção antes de escrever CSS.** Os que
   renderam: trocar o que vem primeiro, trocar o lado, lista vira grade, um
   item grande e o resto pequeno, fundo cheio, texto gigante. Os que não
   renderam: mudar só espaçamento, só tamanho de letra ou só borda.
3. **Declare em `formatos.ts`**: id, nome de gente, tipo, peso, fundo, eixo, o
   que pede. O id é o do GESTO (`espelho`, `tira`, `pares`); `de` diz em quais
   personalidades ele existe. O gesto é comum, a execução é de cada folha.
4. **Uma folha de formatos por personalidade**, em
   `desenhos/formatos/<personalidade>.ts`. Cada regra fica presa ao atributo da
   seção (`.bs-servicos[data-bs-f="tabela"]`), que só existe com composição. É
   o que garante que a demo publicada não muda.
5. **Acabamento por último**, com seletor mais forte que qualquer formato. Ele
   tem de vencer da abertura ao rodapé.
6. **`--so=folhas --cinza`.** Em cinza, com 120 px, dois formatos parecidos são
   o mesmo formato: tire um.
7. **`--so=celulas`, depois `acabamento`, `aberturas` e `sorteio`.** Nessa
   ordem: o primeiro leva minutos e acha quase tudo.
8. **`--so=alturas`** grava `alturas.json`, de onde o motor tira a altura.
9. Olhe as folhas. O medidor não vê feiura.
10. **`node scripts/aceite-composicao.mjs --skin=<id>`**: doze comércios da
    mesma personalidade lado a lado. Dois parecem irmãos? Falta abertura.

## O que quebrou, para não repetir

- **Fundo que não é o declarado.** Um formato dizia "fundo da página" e pintava
  de escuro. A faixa alternada trocou o fundo e deixou a letra clara: texto
  invisível. Quem muda o fundo muda a tinta na mesma regra, e o `fundo` da
  declaração tem de ser o que se vê.
- **Botão "só a borda"** herda a cor de quem está em volta. Em peça solta sobre
  fundo preto, sumiu. Peça solta precisa de fundo próprio no acabamento.
- **Entre 720 e 999 px** quase ninguém olha, e é onde nome e preço brigam pela
  mesma linha. Meça em 768.
- **Primeira tela em 360×740.** Nome de 40 letras empurra o botão para baixo
  do WhatsApp. Texto que cabe em qualquer lugar vai DEPOIS do botão.
- **Foto que sobe no nome.** A sobreposição que fica bonita com nome de duas
  linhas cobre nome de uma linha comprida.
- **Falta de ponto alto.** Com uma só seção de peso 3 possível, o motor devolve
  sempre a mesma. Cada personalidade precisa de três seções que possam ser o
  ponto alto.
- **Lado do botão do WhatsApp.** Na `lateral`, espelhar a tira de fotos põe o
  botão em cima de texto. Os formatos espelhados reservam o canto de baixo à
  direita.
- **Acabamento também se olha no computador.** O portão passava e, em 1280 px, a
  `risca` com o texto à direita encostava o nome na borda ou o punha em cima da
  foto, e a tatuagem com canto suave jogava o nome para fora da primeira tela.
  Medida em `vw` que funciona em 390 px vira meia página em 1280: abra toda
  abertura em toda silhueta nos dois tamanhos.
- **Desconfie do portão que passa de primeira.** O de acabamento descartava a
  página inteira quando um valor era reprovado na personalidade, e três das
  quatro da barbearia passavam sem ser medidas.
- **Quatro aberturas são poucas.** Com doze demos lado a lado, a mesma abertura
  volta três ou quatro vezes, e é ela que se vê na mesa. Conte de seis a oito
  por personalidade e faça o canto (ou a divisória) mudar a SILHUETA delas:
  quadro, azulejo ou círculo, texto à esquerda ou à direita. Só trocar o raio
  da borda não se percebe.
- **Foto em pé e foto deitada precisam de abertura as duas.** Se só uma abertura
  aceita foto em pé, todo comércio que mandar foto de celular sai com ela. Conte
  as aberturas por orientação: no mínimo quatro para cada.
- **O medidor também erra.** O sorteio pedia a cor do site com o nome de
  parâmetro errado e nunca testou site amarelo. Abra a captura do caso difícil
  antes de confiar no zero.

### O que a segunda skin ensinou

- **Meia medida em variável.** `--foto-r`, `--foto-m` e uma medida da matéria
  (`--ponta`, `--papel-r`, `--osso-r`) declaradas na raiz, usadas por todo
  formato. O canto muda três números e a silhueta das oito aberturas acompanha.
- **Um molde de abertura para as quatro folhas** (`formato.ts`): botões em
  coluna, texto corrido depois deles, canto do WhatsApp reservado. Resultado:
  zero achado de primeira tela em 512 capturas, na primeira medição.
- **Foto na grade vai com `position: absolute` na `img`.** Senão a altura
  natural do arquivo manda na linha, e no computador a abertura passa de 1.600 px.
- **`gap` herdado do original vira buraco** quando a grade nova tem sete linhas.
  Zere o vão na regra comum.
- **O acabamento perde para o formato por um seletor.** Quando o formato mexe em
  `.bb-acoes .bb-botao`, o botão do acabamento precisa de mais força que isso.
- **Fio de moldura é `::after` da foto**: sem `isolation: isolate` no quadro, ele
  risca o que estiver por cima da foto. O portão não vê; o aceite vê.
- **`min-width` vence `max-width`.** Um botão com largura mínima ignora o limite
  que o tira de baixo do WhatsApp. Conserto do aceite também passa pelos portões:
  este veio de um.
- **Teste serviço sem descrição e sem preço.** O comércio de verdade manda assim,
  o exemplo da skin não.
- **Mostre os depoimentos** (`depoimentos=3` no harness): a seção nasce vazia.

## Quanto custou

Piloto: 4 personalidades × 8 seções = 32 seções, com 101 células (32 originais
e 69 formatos novos), mais 4 acabamentos. O aceite pediu depois mais dez
aberturas, e custou cerca de 25 min: conte com elas desde o começo.

| Etapa | Relógio | Média por seção |
|---|---|---|
| Ler a skin e listar gestos | 8 min | 15 s |
| Escrever os 69 formatos e a declaração | 8 min | 15 s |
| Acabamento e ligação na skin | 3 min | 6 s |
| Olhar as folhas e consertar | 5 min | 9 s |
| Consertar o que o portão achou (três voltas) | 16 min | 30 s |
| **Trabalho** | **40 min** | **1 min 15 s** |
| Portão rodando sozinho | cerca de 1 h | |

É o tempo da máquina escrevendo, numa skin que já estava em pé, e média: não
marquei seção por seção. Pelos consertos dá para ver onde pesa: a abertura
levou metade deles, serviços e contato dividiram quase todo o resto, e recado,
passos e equipe saíram de primeira ou quase. O que não encolhe é a parte de
gente: olhar as folhas e dizer o que não presta.

### A segunda: `barbearia-brasileira`

153 células (36 originais e 117 novas), com 32 aberturas desde o começo.
Relógio lido na sessão, sem contar a pausa entre turnos.

| Etapa | Relógio |
|---|---|
| Consertos nas três barbearias (fora da receita) | 41 min |
| Escrever, ligar, olhar e passar nos portões de célula e acabamento | 32 min |
| Primeira volta de abertura e sorteio | 15 min |
| Aceite: quatro rodadas e consertos | 15 min |
| Fila completa de portões, duas voltas (4 processos em 4 núcleos) | 54 e 40 min |
| Últimos consertos, documentos e PR | cerca de 15 min |

Duas voltas porque os consertos do aceite mexeram em peça comum (o botão). Deixe
a fila completa para depois da última rodada.

O aceite pediu zero abertura nova: começar com oito por personalidade, metade
delas da foto, poupou a volta que o piloto precisou dar.

## As que faltam

Pela leitura do código, sem ter testado:

| Skin | Recomendo | Por quê |
|---|---|---|
| `estetica-estudio-nove` | sim, primeiro | Mesma construção do piloto, menos ramos no HTML. É o caminho mais curto |
| `petshop-focinho-feliz` | sim | Mesma construção. Foto de bicho pede atenção no recorte |
| `imobiliaria-curada` | sim, por último entre as três | Mesma construção, mas a ficha do imóvel tem dado demais: mais formatos vão ser reprovados |
| `barbearia-editorial` | com menos formatos | Cada desenho gira em torno de uma peça só (tabela, cadeira, rolo). Rende abertura, galeria e contato, pouco em serviços |
| `tatuagem-editorial` | só se vender | Cada personalidade é um componente inteiro. O mesmo formato se escreve quatro vezes, em HTML e em CSS: conte o dobro |
| `lancheria-2` | não | A página vem pronta de um pacote. Dá para variar ordem e acabamento, não o desenho das seções |

A conta que decide é quantas demos do MESMO ramo e da MESMA cidade você manda.
Com uma ou duas por ramo, trocar de personalidade já resolve. A partir da
quinta, a composição passa a valer o trabalho.
