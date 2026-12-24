# Plano: refazer `imobiliaria-curada`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/awesome-feynman-398ub8`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit f65d3b3).

## Andamento

- [x] Item 1: base nova, `busca` e `catalogo`
- [ ] Item 2: `preco`, `lados` e a prova de olhar
- [ ] Item 3: textos, fotos, demos salvas, listas, testes
- [ ] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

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
| Abertura | nome, foto larga, e a folha branca com os botões da busca | foto até a metade da tela, ficha com nome e botão | nome, e uma grade: foto, menor preço de compra, menor preço de aluguel | nome na divisa, duas fotos lado a lado, uma porta para cada lado |
| Imóveis | linhas deitadas, foto encostada na borda e dados ao lado, filtradas pela pergunta | um por tela, com três números grandes e "2 de 5" | linhas de tabela por preço, separadas em alugar e comprar, com cabeça que fica parada | duas colunas que descem juntas, uma por negócio |
| Bairros | sugestões da busca: linha tocável com foto pequena | folhas altas que passam para o lado | linha com o nome condensado e a foto como célula | meia foto e meio texto, trocando de lado |
| Contato | folha branca com linhas tocáveis | nome grande e uma coluna de texto | a mesma tabela: rótulo de um lado, valor do outro | dados numa metade, conversa na outra |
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
  · 2 vagas · 120 m²". O texto antigo ("Casa • 4 suítes · 420 m² · piscina")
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
