# Plano: refazer `barbearia2-sul`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/gallant-shannon-nwhnw7`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit 6419b8a).

## Andamento

- [x] Item 1: base nova, `parede` e `risca`
- [ ] Item 2: `lateral`, `pedido` e a prova de olhar
- [ ] Item 3: textos, demos salvas, listas, testes
- [ ] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

O território é a barbearia jovem e urbana: corte da semana, degradê, risca,
pressa para marcar, galeria forte. Nenhum objeto do ramo é desenhado: ele
aparece em foto. A ideia de cada uma é a ESTRUTURA da página.

| | `parede` | `risca` | `lateral` | `pedido` |
|---|---|---|---|---|
| Ideia, como estrutura | A página é uma parede de fotos encostadas, sem margem, e cada foto abre um serviço com preço. | Um corte na diagonal, sempre no mesmo ângulo, separa foto de informação da abertura ao rodapé. | A foto fica parada numa coluna na borda da tela e o texto passa ao lado dela. | A página é um pedido de horário aberto: tocar num serviço soma no total, e o total acompanha até o fim. |
| O nome na primeira tela | dentro de um bloco vermelho encaixado entre as fotos, como mais uma peça da parede | gigante e inclinado, com duas riscas finas atravessando as letras | em linhas empilhadas na coluna larga, na altura da tela | grande, logo abaixo da foto e acima dos serviços que já dá para tocar |
| Fundo | cinza de concreto (claro) | laranja (claro) | verde-garrafa (escuro) | lilás claro (claro) |
| Outras cores | tinta quase preta, vermelho, branco | preto, branco | amarelo-manteiga, branco quente | branco, ameixa quase preta |
| Título | Anton | Kanit 900 itálica | Gloock | Onest 900 |
| Corpo | Archivo | Hanken Grotesk | Instrument Sans | Onest |
| Abertura | mosaico: foto, nome, foto, botão como peça | nome em cima, foto sangrada cortada na diagonal embaixo | coluna de texto e coluna de foto, de cima a baixo | foto no alto, nome, quatro serviços tocáveis, botão largo |
| Serviços | parede de blocos de cor, dois por linha, preço grande | faixas com o preço num paralelogramo | nome, preço embaixo e foto parada ao lado | lista marcável numa folha branca, com total |
| Galeria | mosaico de borda a borda, com serviço e preço sob a foto | cinco faixas na diagonal que se encaixam | a coluna larga vira foto e o título fica parado na estreita | fotos altas que passam para o lado, com "quero este" |
| Equipe | duas fotos encostadas e um bloco de texto sob cada | uma foto cortada em duas metades na diagonal | foto na coluna, texto ao lado, um embaixo do outro | dois cartões deitados, foto redonda de canto |
| Contato | bloco de tinta e foto da casa encostados | endereço enorme no laranja, foto cortada | dados na coluna larga, casa na coluna parada | folha branca com linhas tocáveis |
| Movimento só dela | as peças da abertura assentam, uma de cada vez | as duas riscas correm pelo nome uma vez | a foto da coluna desliza de leve dentro da moldura com a rolagem | a barra do pedido sobe quando o primeiro serviço é tocado |

Ordem das seções:

- `parede`: hero, galeria, servicos, manifesto, barbeiros, ritual, agendamento, contato
- `risca`: hero, servicos, galeria, ritual, barbeiros, manifesto, agendamento, contato
- `lateral`: hero, manifesto, servicos, barbeiros, galeria, ritual, agendamento, contato
- `pedido`: hero, servicos, ritual, galeria, agendamento, barbeiros, manifesto, contato

Ids antigos, por luminância: `musgo`, `ardosia` e `ouro-da-meia-noite` abrem
na `lateral` (escuras); `marfim` abre na `parede` (clara).

## Decisões

- **O plano `docs/plano-barbearia-editorial-v3.md` não existe** na padrão nem
  em outra branch, e a `barbearia-editorial` de hoje é a das quatro peças
  (`cadeira`, `espelho`, `espuma`, `rolo`). O trabalho segue com ela como está;
  a comparação das doze usa essas quatro.
- **O contrato cresce em dois slots** (`hero` e `casa`) e em nenhuma seção. O
  "corte da semana" é o primeiro item da galeria, com destaque: não precisa de
  seção própria nem de foto repetida. `hero` usa a foto do degradê com a
  máquina e `casa` a do salão, as duas já no repositório.
- **Foto e serviço se ligam pelo nome**: o `subtitulo` de cada item da galeria é
  o nome de um serviço; achou no catálogo, a foto mostra o preço dele. Não
  achou (serviços editados), a foto continua sem preço, nunca com o errado.
- **O botão de agendar existe sempre**: WhatsApp, senão telefone, senão o
  WhatsApp com a mensagem pronta para a pessoa escolher o contato (o mesmo que
  o botão fixo já faz).
- O `h1` é sempre o nome; `secoes.hero.titulo` editado vira a linha de apoio.
  Os rótulos de seção viram os links do menu, e não etiqueta acima do título.
- Nenhum texto fica por cima de foto: legenda tem bloco próprio.
- Serviços: oito, na escada 99/199/499/999.
