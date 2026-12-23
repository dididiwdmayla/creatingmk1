# Plano: refazer a `barbearia-editorial`

Ponto de retomada: o que está marcado aqui já foi commitado. O PR volta para a
principal deste repositório, `claude/radar-architecture-setup-49czui`.

## Andamento

- [x] Plano
- [x] Item 1: contrato, `couro` e `vapor`
- [x] Item 2: `pente`, `frasco` e prova de identidade
- [x] Item 3: textos, demos salvas, listas, testes e miniaturas
- [x] Verificação visual e portões
- [ ] Fechamento (parado: o PR #139 já refez esta skin na branch padrão): principal na branch, suíte, lint, build, ARCHITECTURE, PR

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

## Prova de identidade (rodada 1, aprovada)

Capturas a 390 px, em cinza, com o mesmo nome: abertura, serviços e equipe. Um avaliador que não viu o código recebeu só as imagens.

- Resposta: **5 sites em cada grupo, 5 é a resposta certa** (as quatro daqui e a `barbearia2-sul`).
- A `barbearia2-sul` refeita não está na árvore: a que existe tem uma composição só, com quatro presets de cor, e em cinza conta como um site. A prova de oito precisa ser refeita quando a nova entrar.
- Pares mais parecidos: frasco e pente na abertura e na equipe, vapor e pente nos serviços (nota 4 de 10 cada).
- Defeitos apontados e corrigidos: buraco ao lado da terceira peça da equipe do frasco; dentes do pente fechados demais sobre a foto; gotas do vapor com cara de palito; contraste do texto sobre couro; foto da navalha escura demais.

## Decisões tomadas no caminho

- **Depoimentos no editor.** O editor escondia "Adicionar depoimento" quando o exemplo nascia vazio, e aí ninguém cadastraria o primeiro. Agora o grupo aparece se a skin tem a seção no contrato.
- **Modo gráfico.** Os sete SVGs antigos traziam poste listrado e tesouras cruzadas. Foram redesenhados, nos mesmos caminhos.
- **Versão visual.** O mecanismo de "print desatualizado" não existe na árvore. Nada a subir; anotado no relatório.
