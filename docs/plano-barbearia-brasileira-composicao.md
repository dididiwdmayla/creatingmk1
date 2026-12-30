# Plano: composição da `barbearia-brasileira`

Ponto de retomada. Partiu de `claude/radar-architecture-setup-49czui` em da0b6e2.

| Item | Estado |
|---|---|
| 1. Consertos nas três barbearias | feito |
| 2. Formatos, acabamento e ligação | em andamento |
| 3. Medir, olhar, aceite e prova da rua | a fazer |
| Fechamento: ARCHITECTURE, manual, receita, PR | a fazer |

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

## Rodadas do aceite
