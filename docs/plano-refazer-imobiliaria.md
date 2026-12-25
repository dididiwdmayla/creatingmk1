# Plano: refazer `imobiliaria-curada`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/awesome-feynman-398ub8`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit f65d3b3).

## Andamento

- [x] Item 1: base nova, `busca` e `catalogo`
- [x] Item 2: `preco`, `lados` e a prova de olhar
- [x] Item 3: textos, fotos, demos salvas, listas, testes
- [x] Fechamento: padrão na branch (sem commits novos), suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

O território é a imobiliária de cidade média, com porta na rua, e o corretor
autônomo: vende e aluga, casa comum, preço na tela, conversa no WhatsApp.
Nenhuma casa, chave, placa, planta ou mapa é desenhado. A ideia de cada uma é a
ESTRUTURA da página.

| | `busca` | `catalogo` | `preco` | `lados` |
|---|---|---|---|---|
| Ideia, como estrutura | A pergunta abre a página: comprar ou alugar, tipo e quartos em botões grandes, e a lista responde logo abaixo. | Cada imóvel é uma tela inteira: a foto fica parada de ponta a ponta e a ficha sobe por cima dela. | A página é uma tabela do mais barato ao mais caro: o valor ocupa a largura e a foto é uma célula da grade. | A página é partida ao meio de cima a baixo: de um lado compra, do outro aluguel. |
| O nome na primeira tela | no alto, em uma ou duas linhas, como quem faz a pergunta | grande, na primeira ficha, embaixo da foto que toma metade da tela | condensado, de borda a borda, uma linha por palavra ou par | centrado na divisa: a letra troca de cor no meio da tela |
| Fundo | azul-céu (claro) | vinho (escuro) | amarelo (claro) | verde numa metade, branco-verde na outra (claro) |
| Outras cores | branco, vermelho-tomate, tinta azulada | pêssego claro, rosa-pálido | tinta preta, branco | verde-folha, branco |
| Título | Schibsted Grotesk 800 | Young Serif | Sofia Sans Extra Condensed 900 | Besley 800 |
| Corpo | Hanken Grotesk | Instrument Sans | Archivo | Source Sans 3 |
| Abertura | nome, foto larga, e a folha branca com os botões da busca | foto até a metade da tela, ficha com nome e botão | nome, a faixa com o menor aluguel e o menor preço de compra, e só depois a foto | nome na divisa, duas fotos lado a lado, uma porta para cada lado, e uma faixa branca com o que vale para os dois |
| Imóveis | linhas deitadas, foto encostada na borda e dados ao lado, filtradas pela pergunta | um por tela, com três números grandes e "2 de 5" | linhas de tabela por preço, separadas em alugar e comprar, com cabeça que fica parada | duas colunas que descem juntas, uma por negócio, com cada par começando na mesma altura |
| Bairros | sugestões da busca: linha tocável com foto pequena | folhas altas que passam para o lado | linha com o nome condensado e a foto como célula | meia foto e meio texto, trocando de lado |
| Contato | folha branca com linhas tocáveis | nome grande e uma coluna de texto | a mesma tabela: rótulo de um lado, valor do outro | onde fica numa metade, por onde se fala na outra |
| Movimento só dela | os imóveis que ficam se arrumam na lista quando a escolha muda | a ficha cobre a foto parada com a rolagem | a régua de cada linha corre até o fim quando chega na tela | as duas metades da abertura chegam uma de cima e outra de baixo |

Ordem das seções:

- `busca`: hero, imoveis, bairros, como, anunciar, depoimento, contato
- `catalogo`: hero, imoveis, anunciar, bairros, como, depoimento, contato
- `preco`: hero, imoveis, como, anunciar, bairros, depoimento, contato
- `lados`: hero, imoveis, anunciar, como, bairros, depoimento, contato

Ids antigos, por luminância: `noturno` abre na `catalogo` (escura); `argila`
(creme-azulado) na `busca`, `terracota` (quente) na `preco` e `salvia` (verde) na
`lados`, as três claras.

## Decisões

- **O contrato cresce em uma seção e um slot**: `anunciar`, para quem tem imóvel
  para vender ou alugar. A foto padrão dela é a das chaves, já no repositório.
- **Venda ou aluguel mora no selo da descrição**: "Casa para alugar • 3 quartos
  · 2 vagas · 120 m² · perto da praça" (o último item é o lugar, para trocar pelo
  bairro de verdade). O texto antigo ("Casa • 4 suítes · 420 m² · piscina")
  continua lido certo: sem a palavra, o imóvel não diz se é venda ou aluguel, e
  a página não inventa. Na `lados`, demo sem essa informação enche as duas
  colunas alternando, sem os títulos dos lados.
- **O botão de cada imóvel** usa `secoes.imoveis.ctaSecundaria`, que já existia, e
  `secoes.imoveis.cta` fecha a lista ("não achei o que procuro").
- **`secoes.contato.ctaSecundaria` continua sendo a frase do rodapé**, como nas
  demos salvas. O mapa abre pelo próprio endereço.
- O `h1` é sempre o nome; `secoes.hero.titulo` editado vira a linha de apoio. Os
  rótulos de seção viram os links do menu, não etiqueta acima do título.
- Nenhum texto fica por cima de foto: tudo tem fundo próprio.
- **Preço sem centavos**, e com "/mês" quando é aluguel.
- **Rede**: `api.openverse.org`, Pexels e Unsplash foram recusados pela política do
  ambiente. As fotos trocadas são recortes das boas que já estavam aqui.

## Prova de olhar

Subagente sem acesso ao código, só com as capturas de 390 px das quatro
(A = `lados`, B = `catalogo`, C = `busca`, D = `preco`).

### Rodada 1

1. **Quantos sites?** Quatro. Mais parecidos: `busca` e `preco` (nome no topo,
   foto larga da mesma casa, imóvel com foto à esquerda, lugares em lista).
2. **Desenho, modelo pronto ou brincadeira?** Nenhuma parece desenho. `lados`
   parece exercício de designer, porque a divisa continua onde não há dois lados;
   `busca` é a mais comum; `preco` lembra encarte; `catalogo`, vinícola.
3. **No ar amanhã?** `busca` sim, `preco` como segunda opção, `catalogo` só depois
   de corrigir a foto, `lados` não.
4. **Segundo imóvel:** R$ 1.999/mês, 2 quartos, nas quatro. Muito fácil na `busca` e
   na `preco`; na `catalogo` a foto enganava; na `lados`, fácil de ler, ambíguo saber
   qual é "o segundo".

Corrigido: na `catalogo` a foto saía DEPOIS da ficha no celular e parecia ser do
imóvel seguinte; na `lados`, pares alinhados, fim da coluna curta ocupado, contato
dividido entre os dois lados e uma faixa sem divisa para o que é comum; na `preco`,
preço todo no mesmo corpo, foto maior e do outro lado, menores preços antes da
foto; na `busca`, comprar/alugar pesa mais que tipo e quartos. Em todas: o lugar de
cada imóvel no fim da ficha e títulos que dizem que ali estão os imóveis.

### Rodada 2

1. **Quantos sites?** Quatro, "cor, letra e forma de listar mudam de verdade". Mais
   parecidos: ainda `busca` e `preco`.
2. **Desenho, modelo ou brincadeira?** Nenhum desenho. `lados` chega mais perto de
   truque (o corte se repetia nos lugares e no contato); `catalogo`, de modelo
   "elegante escuro"; `preco` "combina com o ramo, mas grita"; `busca` "parece site
   de imobiliária de verdade".
3. **No ar amanhã?** `busca` sim; `preco` sim, para quem trabalha preço e giro;
   `catalogo` com poucos imóveis e boas fotos; `lados` não: duas colunas apertadas e
   buraco quando um lado tem mais imóveis.
4. **Segundo imóvel:** R$ 1.999/mês, 2 quartos nas quatro; muito fácil na `busca` e na
   `preco`, fácil na `catalogo`, ambíguo na `lados`.

Corrigido: as portas da `lados` dizem quantos imóveis há, e não o menor preço, que
parecia ser o da casa fotografada; o corte ficou só no nome e no título dos
imóveis; as fichas do par alinham; o fim da coluna curta tem o tamanho de uma foto;
na `preco` a abertura segue a ordem da lista (alugar, comprar).

Fica como está: o corte no nome (é a ideia da `lados`), a coluna que acaba antes e o
menor preço em cima da foto da abertura na `preco`.
