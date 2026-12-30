# Plano: composição da `barbearia-brasileira`

Ponto de retomada. Partiu de `claude/radar-architecture-setup-49czui` em da0b6e2.

| Item | Estado |
|---|---|
| 1. Consertos nas três barbearias | feito |
| 2. Formatos, acabamento e ligação | feito |
| 3. Medir, olhar, aceite e prova da rua | feito |
| Fechamento: ARCHITECTURE, manual, receita, PR | feito |

## Item 1: consertos

Os cinco da lista foram reproduzidos na branch padrão antes de corrigir. O
portão `qa-composicao.mjs --so=aberturas` agora mede toda skin, com ou sem
composição: nome cortado ou partido, botão principal fora da tela, principal e
segundo embaixo do WhatsApp. Reprova nas três barbearias; nas outras, só lista.

| Onde | O que mudou |
|---|---|
| Brasileira, Degradê | Régua pela largura real de cada letra (`letras.json`, gerado por `scripts/medir-letras.mjs`), 2% de folga; o nome cresce até onde a altura deixa; botões um embaixo do outro |
| Brasileira, Couro | A coluna do texto termina antes do WhatsApp; quem cede é a foto |
| Brasileira, Pente | O mesmo; quem cede é o comprimento dos dentes |
| Brasileira, Folhinha | **Não estava na lista.** O botão principal ficava uns 300 px abaixo da dobra, em todo nome. Virou a tarja impressa entre a estampa e o nome |
| Editorial, Rolo, Tabela e Cadeira | Botões empilhados, texto corrido depois deles em tela baixa, e a mesma régua no nome |
| Sul, Lateral | Botões no alto do andar deles |

- Sul, Lateral com a tira à esquerda (só em demo com combinação): o segundo
  botão caía embaixo do WhatsApp em 360 px. Achado pela medição nova; o andar
  dos botões subiu.
- Com o agendamento "Pelo site" não há botão flutuante: a abertura não reserva
  o canto (`data-bb-sem-zap`).
- 30 nomes × 3 telas × 11 personalidades: zero achado.
- `qa-identica.mjs` ganhou `--completa` (demo com nome e telefone): a vitrine
  que ele fotografava não tem botão de agendar e não via a mudança. Ganhou
  também `--porta=`, para rodar em duas partes.

## Item 2: decisões

1. Uma folha por personalidade; nenhum formato passa de uma para outra. O id é
   do gesto, a execução é de cada folha (`desenhos/formatos/<personalidade>.ts`).
2. Oito aberturas por personalidade. Das sete novas, quatro são da foto.
3. Na `folhinha`, o calendário existe em toda abertura, com os dias tocáveis.
   Quando a foto manda, ele desce para a segunda dobra.
4. Na `degrade`, o nome aparado, a foto aparada ou o peso da letra mostram a
   ordem do cheio ao fino em toda abertura; o número do pente da máquina fica
   em toda seção.
5. O canto muda a silhueta: ponta da tira no `couro`, papel na `folhinha`,
   espinha no `pente`, foto na `degrade`.
6. Na `folhinha`, a foto em meia tela saiu antes de ir ao aceite: o papel
   ficava estreito demais para o nome. Virou a `estampa`, a foto em pé
   pendurada com o nome na margem.
7. Na `degrade`, a divisória com fio, traço ou faixa está reprovada: a cor já
   desce de seção em seção, e a franja já separa.
8. O harness ganhou `depoimentos=N`. A seção nasce vazia e nenhuma folha a
   mostrava, nem nas skins que já tinham composição.

São 153 células (36 originais e 117 novas) e 5 acabamentos.

## Rodadas do aceite

Doze barbearias por personalidade, nas quatro, criadas pelo caminho de verdade.
Sete das doze mandam foto, em pé e deitada. As deitadas são recortes 3:2 que o
próprio script serve. Folhas em `docs/qa/composicao/barbearia-brasileira-*.webp`.

**Rodada 1.** Nenhum par irmão na abertura. Reprovado por acabamento:

| O que se via | Conserto |
|---|---|
| Botão sublinhado quebrava em duas linhas e entortava o traço (`couro`, `folhinha`, `pente`) | Uma linha só; em coluna estreita, sem a seta |
| Marca do título em zigue-zague no "Qual hora é boa?" (`couro`) | A peça herdava posição e borda da cinta original |
| Título da equipe embaixo do número da máquina (`degrade`) | O título reserva o lugar do número |
| Serviço sem descrição cortado na curva do papel, ou no alto de um cartão vazio (`folhinha`) | Respiro embaixo; nome no meio |
| Fio da moldura por cima dos botões na foto inteira (`folhinha`) e borda dobrada no `cheio` (`couro`) | Moldura fora dessas duas |

**Rodada 2.** Sobrou a marca do `couro`, a moldura grossa demais nas fotos
pequenas da `folhinha`, o canto redondo encostando no preço (`couro`) e o botão
colado na grade (`degrade`). Os quatro corrigidos.

**Rodada 3.** O pesponto da moldura riscava o nome da ferramenta nas etiquetas
do `couro`. O portão não viu: a linha é um `::after` da foto, por baixo na conta
e por cima na tela. Agora o fio nunca sai de dentro da foto.

**Rodada 4.** Os portões, refeitos depois da rodada 3, pegaram o que o conserto
da rodada 1 criou: a largura mínima do botão sublinhado vencia o limite da
coluna, e a 360 px o traço entrava embaixo do WhatsApp (`degrade`, abertura
original; `folhinha`, foto inteira). E, no olho, o botão encostava nos dentes da
foto em pé (`pente`) e quebrava em duas linhas (`couro`): a foto cedeu cinco e
quatro pontos de largura. Refeita e aprovada.

**O que continua parecido, e por quê.** São oito aberturas para doze comércios,
então algumas voltam, com outro canto, outro botão e outra seção embaixo. O par
mais próximo é o 3 e o 10, que no `pente`, na `degrade` e no `couro` repetiram a
abertura com a mesma foto de teste. Na `folhinha` o mês aparece nas doze,
porque é ele que marca o horário. O que muda é se ele vem primeiro ou na
segunda dobra. A cor é a mesma nas doze: é da personalidade, e a Cor do site
resolve quando duas forem para a mesma rua.

**A prova da rua** (`node scripts/aceite-composicao.mjs --rua`): seis portas
seguidas, três da Sul e três da Brasileira, alternadas. Aprovada nas quatro
rodadas. Folha em `docs/qa/composicao/rua-barbearias.webp`.
