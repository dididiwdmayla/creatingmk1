# Plano: `estetica-estudio-nove`

Skin nova do nicho `estetica`, a partir de `dididiwdmayla/clinicabeleza`
(clone fora da árvore). Ponto de retomada: se a sessão cair, o que está
marcado aqui já foi commitado.

A principal deste repositório é `claude/radar-architecture-setup-49czui`
(não existe branch `main`): a branch `claude/estetica-estudio-nove` saiu dela
e o PR volta para ela. `advocacia-acervo` conferida na árvore.

## Andamento

- [x] Plano
- [ ] Item 1: pacote e variante `dia`
- [ ] Item 2: `leque`, `azulejo`, `toalha` e prova de identidade
- [ ] Item 3: listas, testes, miniaturas, conferência visual e portões
- [ ] Fechamento: principal na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

| | `dia` | `leque` | `azulejo` | `toalha` |
|---|---|---|---|---|
| Ideia | A bancada técnica em papel pautado: matéria e instrumento medidos em luz natural. | O mostruário de cores que se abre em leque sobre a mesa, uma ponta para cada serviço. | A parede da sala molhada: o nome assentado peça por peça, com rejunte à vista. | A toalha pendurada ao lado da maca, com o nome bordado, e a pilha dobrada embaixo. |
| Fundo | creme (claro) | rosa de esmalte (claro) | verde-piscina (médio) | azul-profundo (escuro) |
| Título | Bricolage Grotesque | Shrikhand | Rubik Mono One | Federo |
| Corpo | Instrument Sans | Figtree | Karla | Hanken Grotesk |
| Hero | nome sobre a pauta, produto na coluna ao lado | nome em cima, leque aberto subindo da base | nome em peças de azulejo, uma letra por peça | toalha pendurada no eixo, nome e barra tecida |
| Serviços | fichas em grade de fios | pontas pintadas numa cartela que corre para o lado | xadrez: peça de cor com o nome, peça clara com o texto | pilha de toalhas dobradas |
| Ordem | a do original | serviços, galeria, unhas, preços… | protocolo, serviços, credenciais… | equipe, serviços, protocolo… |
| Movimento | pauta que deriva no canvas (30 fps) | o leque abre | as peças são assentadas uma a uma | a toalha desenrola e balança |

## Decisões

- **`servicos` é a lista completa** (nove, por família, com preço). `precos`
  fica resumida: uma linha por família com o menor preço, calculada dos
  próprios serviços (não tem como divergir), e o que muda o valor. `unhas`
  fala de material e construção, sem repetir serviço nem preço.
- **Contraindicação e pós-procedimento moram na `descricao` de cada serviço**,
  em linhas próprias. Numa lista paralela, reordenar ou apagar um serviço
  deixaria a contraindicação errada ao lado do serviço errado.
- `semPreco` não se aplica: estética mostra preço. `registroProfissional`
  entra em `camposIdentidade` (há conselho para parte do nicho) e some vazio.
- O nome do negócio é o `h1`. A frase que era título vira `slogan`.
- Números do original (anos, atendimentos, nota) e a política de
  cancelamento saem: seriam afirmação falsa sobre o lead.
- `equipe` por função, ilustrada pela ferramenta de cada especialidade: os
  retratos do original são silhuetas cinza.
