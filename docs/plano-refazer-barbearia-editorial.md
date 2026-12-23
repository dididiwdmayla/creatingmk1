# Plano: refazer a `barbearia-editorial`

Ponto de retomada: o que está marcado aqui já foi commitado. O PR volta para a
principal deste repositório, `claude/radar-architecture-setup-49czui`.

## Andamento

- [x] Plano
- [x] Item 1: contrato, `couro` e `vapor`
- [ ] Item 2: `pente`, `frasco` e prova de identidade
- [ ] Item 3: textos, demos salvas, listas, testes e miniaturas
- [ ] Verificação visual e portões
- [ ] Fechamento: principal na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

| | `couro` | `vapor` | `pente` | `frasco` |
|---|---|---|---|---|
| Ideia | A tira de couro em que se assenta a navalha: o trabalho é ir e voltar sem pressa. | O espelho embaçado pela toalha quente: o que se vê é o que o dedo limpou. | O pente de osso, dentes largos de um lado e finos do outro. | O frasco de loção na prateleira, contra a luz, com o rótulo da casa. |
| O nome | Marcado a fogo na tira, de baixo para cima, ocupando a altura da tela. | Escrito com o dedo no vapor; dentro das letras aparece a barbearia. | Gravado na espinha de um pente que sai da tela; os dentes descem dela. | Impresso no rótulo do frasco, que ocupa a tela inteira. |
| Fundo | vermelho-café (escuro) | névoa fria (claro) | azul de esterilizador (escuro) | verde de loção (claro) |
| Título | Suez One | Mansalva | Smooch Sans 900 | Elsie Swash Caps 900 |
| Corpo | Bitter | Karla | Archivo | Instrument Sans |
| Serviços | sobre o couro, num trilho que vai e volta | escritos no vapor, preço dentro de uma digital | cada serviço é um dente do pente | seis frascos de formas diferentes em prateleiras |
| Equipe | faixas largas | espelhos de mão | três dentes de foto lado a lado | retratos vistos através do frasco |
| Fecho | a ponta da tira, com os furos | o espelho limpo | o pente virado, com os dados na espinha | o fundo do frasco, com a linha do líquido |
| Ordem | hero, filosofia, serviços, equipe, rápido, ritual, passos, contato | hero, rápido, serviços, ritual, equipe, filosofia, passos, contato | hero, serviços, rápido, equipe, passos, filosofia, ritual, contato | hero, serviços, filosofia, equipe, ritual, passos, rápido, contato |
| Movimento | um brilho sobe e desce a tira | gotas escorrem das letras | os dentes descem, da esquerda para a direita | o líquido balança e assenta |

`depoimentos` fica sempre depois da equipe ou dos passos, e só aparece com
depoimento cadastrado.

## Demos salvas

| Id antigo | Vai para | Por quê |
|---|---|---|
| `norte` | `couro` | escuro, madeira e couro |
| `vinho`, `oliva` | `couro` | escuro e avermelhado |
| `meia-noite` | `pente` | escuro e azul |
| `creme` | `vapor` | claro |

`couro` é o default: id desconhecido sempre caiu no `norte`, que era escuro.

## Decisões

- **A `barbearia2-sul` refeita não está no repositório** (nem na principal, nem
  em PR, nem em branch). O que existe é a de quatro presets: uma composição só,
  em Fraunces. Sigo contra ela. Na prova de identidade a resposta certa passa a
  ser cinco (quatro daqui e uma de lá), não oito. Quando a nova entrar, a prova
  entre as duas precisa ser refeita.
- **O aviso de "print desatualizado" também não existe** na árvore: só anotado.
- Um HTML e quatro folhas (`desenhos/`), como na estética. As peças que só uma
  identidade tem são decorativas e saem com `aria-hidden`.
- O `h1` passa a ser o `nome`. `secoes.hero.titulo` editado vira a linha de
  apoio (`linhaDeApoio`), então nenhuma edição se perde.
- Cor de destaque só pinta superfície, com a tinta calculada por contraste, e
  nunca vira cor de texto: uma demo antiga com destaque trocado continua legível.
- `typewriter` continua aceito em `animacaoEntrada`: há demo salva com ele.
- Saem intro, cursor de tesoura, partículas e cabeçalho que troca no scroll.
- `depoimentos` sai do trio padrão de capturas (nasce vazia); entra `equipe`.
