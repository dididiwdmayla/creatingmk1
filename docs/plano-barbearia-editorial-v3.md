# Plano: `barbearia-editorial`, terceira versão

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/gracious-clarke-k0dsq7`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, 6419b8a) com a
`claude/vistoria-templates` trazida por merge, porque ela já mexeu nesta skin.

## Andamento

- [x] Plano
- [ ] Item 1: `cadeira` sem o desenho
- [ ] Item 2: `fachada` (escura) e `tabela` (clara)
- [ ] Item 3: prova de olhar
- [ ] Item 4: demos salvas, listas, regra no repositório, medição de `<svg>`
- [ ] Verificação completa
- [ ] Fechamento: padrão na branch, suíte, ARCHITECTURE, PR

## A regra

Nenhum objeto desenhado em tamanho grande, em SVG, CSS ou canvas. Objeto do
ramo aparece em foto. A ideia de cada variante mora na estrutura da página, na
letra, na cor e no jeito de usar a foto. A `rolo` é a exceção aprovada e não
muda um pixel (capturas de antes em 390 e 1440, comparadas byte a byte).

## As quatro

| | `cadeira` | `rolo` | `fachada` (nova) | `tabela` (nova) |
|---|---|---|---|---|
| Ideia, em estrutura | foto da loja no alto e o nome entre trilhos de metal na borda dela | não muda | cada seção é uma foto de ponta a ponta com um bloco liso de texto encaixado na borda | a página é a tabela de preços da casa: uma grade de régua grossa em que a foto ocupa casas da grade |
| O nome | letra de níquel esticada entre os trilhos | estêncil | letra larga, sólida, presa na parede da própria foto da loja, que ocupa a primeira tela inteira | primeira linha da tabela, preto, na maior letra que couber, com três preços já na primeira tela |
| Cor | vinho e níquel | mostarda e jeans | verde-garrafa, branco e luz de lâmpada | branco, preto e azul-claro |
| Título | Alfa Slab One | Stardos Stencil | Special Gothic Expanded One | Schibsted Grotesk 900 |
| Corpo | Hanken Grotesk | Barlow | Instrument Sans | Schibsted Grotesk |
| Serviços | gomos de couro | ferramentas | linhas largas sobre um bloco que entra na foto, com botão em cada uma | linhas da tabela: nome e descrição, preço enorme, botão na própria linha |
| Equipe | arco grande e dois menores | bolsos | xadrez sem vão, foto e texto trocando de lado | índice: foto quadrada à esquerda, texto à direita, régua entre eles |
| Como funciona | cada passo entre dois trilhos, número grande à direita | correia com ilhoses | três blocos que recuam um degrau por passo | três casas com o número do tamanho da casa |
| Contato | chapa rebitada | jeans | foto alta com o endereço na letra da fachada | tabela de duas colunas: rótulo e dado |
| Movimento | o nome bascula | ferramentas sobem | a foto clareia uma vez, como luz acendendo | as réguas correm da esquerda para a direita |

Ordem das seções:

- `cadeira`: hero, servicos, filosofia, equipe, ritual, agendamentoRapido, depoimentos, agendamento, contato
- `rolo`: hero, servicos, agendamento, equipe, agendamentoRapido, filosofia, depoimentos, ritual, contato
- `fachada`: hero, agendamentoRapido, servicos, ritual, equipe, agendamento, filosofia, depoimentos, contato
- `tabela`: hero, servicos, equipe, agendamentoRapido, agendamento, ritual, filosofia, depoimentos, contato

## Decisões

- **Por que verde-garrafa e azul-claro**: vinho, mostarda e jeans já são das
  outras duas; na `barbearia-brasileira` há rosa, verde-água, azul-royal e
  preto com pele. Verde escuro e azul-claro sobre branco ficam longe de todas.
- **Os slots de foto continuam nas próprias seções**, porque o contrato
  compara a lista de slots das quatro variantes. Foto repetida como apoio (sem
  `data-demo-slot`) é permitida e segue a foto enviada pelo lead.
- **Agendar a partir do serviço**: nas duas novas cada serviço tem o próprio
  botão, com o nome do serviço na mensagem do WhatsApp. Sem canal, some.

## Ids antigos

| Antigo | Novo |
|---|---|
| `espelho`, `meia-noite` | `fachada` |
| `espuma`, `creme` | `tabela` |
| `norte`, `vinho`, `oliva` | `cadeira` |
