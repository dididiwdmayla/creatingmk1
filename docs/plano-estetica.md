# Plano: `estetica-estudio-nove`

Skin nova do nicho `estetica`, a partir de `dididiwdmayla/clinicabeleza`
(clone fora da árvore). Ponto de retomada: se a sessão cair, o que está
marcado aqui já foi commitado.

A principal deste repositório é `claude/radar-architecture-setup-49czui`
(não existe branch `main`): a branch `claude/estetica-estudio-nove` saiu dela
e o PR volta para ela. `advocacia-acervo` conferida na árvore.

## Andamento

- [x] Plano
- [x] Item 1: pacote e variante `dia`
- [x] Item 2: `leque`, `azulejo`, `toalha` e prova de identidade
- [x] Item 3: listas, testes, miniaturas, conferência visual e portões
- [x] Fechamento: principal na branch, suíte, lint, build, ARCHITECTURE, PR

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

## Altura no celular (variante `dia`, 390 px)

23.743 px no original, 11.896 px aqui, com a identidade completa e nome de 43
letras. O que encurtou:

- cada serviço aparece uma vez (o original repetia as unhas em `servicos`,
  `unhas` e `precos`) e perdeu o botão próprio: há um por seção;
- `precos` virou resumo por família;
- galeria com seis itens em duas colunas (eram oito em uma; saíram duas fotos
  quase iguais da cera);
- dúvidas fechadas, com a primeira aberta;
- depoimentos, números do hero e mapa ilustrado saíram; endereço e rodapé
  entraram em `contato`;
- respiro entre seções reduzido no celular (o do desktop é o original).

Nenhuma seção nasce oculta.

## Prova de identidade (item 2)

Oito recortes em cinza (hero e serviços das quatro, 390 px, mesmo nome), fora
de ordem, lidos por um agente que não viu o código. Resposta na 1ª rodada:
**quatro sites, com os quatro pares certos**, nenhum "mesmo site com outra cor".
Ressalva dele: as aberturas de `dia` e `azulejo` eram as mais próximas (mesma
foto no mesmo lugar, botões iguais). Ajuste feito: no celular, a foto do
`azulejo` virou peça da parede, antes do texto, e os botões ocupam a largura.

## Verificação (item 3)

- 390, 540, 1024, 1100 e 1440 px, com "Lia" e nome de 43 letras: sem rolagem
  lateral e nome inteiro em todas. Celular: 11.896 px (`dia`), 9.009
  (`leque`), 11.183 (`azulejo`) e 11.060 (`toalha`).
- fps com CPU 4×: 60 nas quatro, em todos os modos de cor. Colapso de imagem:
  48 slots, nenhum colapsado. Deslocamento: 0,00 a 0,02 (piso 0,1).
- O portão de deslocamento reprova `barbearia-editorial` (`norte`, `creme`) e
  `multimarcas-vortice` (`campo`). Medido também na principal, sem esta
  branch: mesmas três, mesma ordem de valor. Não foi mexido.
- Contraste medido no navegador, em todo texto das quatro: pior caso 4,70:1.
- A entrada das peças do `azulejo` durava 2,4 s com nome longo e podia sair
  pela metade num print. Agora fecha em menos de 1 s.
- `RADAR_FAKE_DB` não foi usado.
