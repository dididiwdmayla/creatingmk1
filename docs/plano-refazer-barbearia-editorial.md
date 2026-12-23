# Plano: refazer `barbearia-editorial`

Ponto de retomada: o que está marcado aqui já foi commitado. Branch de
trabalho: `claude/nice-ritchie-ium2uv`, a partir da padrão
(`claude/radar-architecture-setup-49czui`, commit 2799936).

## Andamento

- [x] Plano
- [x] Item 1: base nova, `cadeira` e `espelho`
- [x] Item 2: `espuma`, `rolo` e prova de identidade
- [x] Item 3: textos, demos antigas, listas, testes e conferência visual
- [x] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

## As quatro identidades

| | `cadeira` | `espelho` | `espuma` | `rolo` |
|---|---|---|---|---|
| Ideia | A cadeira de ferro e couro: o nome da casa fundido no apoio de pé, onde o fabricante assinava. | O espelho embaçado pela toalha quente: o nome escrito com o dedo no vapor. | A passada da navalha: a página nasce coberta de espuma e cada passada abre uma faixa limpa. | O rolo de ferramentas aberto na bancada: uma ferramenta em cada bolso de lona. |
| O nome | letras de metal presas entre trilhos, uma linha por trilho, esticadas até as pontas | recortado no vapor, com a loja nítida por dentro da letra e a gota escorrendo | dentro das faixas raspadas, uma linha por passada, com a navalha parada no fim | marcado a estêncil na frente do bolso, com as ferramentas saindo por cima |
| Fundo | couro sangue de boi (escuro) | parede azul-petróleo, espelho claro (escuro) | espuma branca e verde mentolado (claro) | lona mostarda e jeans (médio, declarado claro) |
| Título | Alfa Slab One | Covered By Your Grace | Syne 800 | Stardos Stencil |
| Corpo | Hanken Grotesk | Figtree | Instrument Sans | Barlow |
| Serviços | gomos do estofado, de borda a borda | frascos com rótulo em prateleiras | uma passada por serviço, alternando o lado | a ferramenta de cada serviço deitada, presa por um elástico |
| Fecho | chapa de metal rebitada no piso | espelho redondo, já desembaçado | página toda limpa; a espuma acaba no rodapé | rolo fechado e amarrado |
| Movimento | o apoio de pé bascula e trava | a gota escorre do nome | a navalha corre até o fim da faixa | as ferramentas sobem do bolso |

Ordem das seções:

- `cadeira`: hero, servicos, filosofia, equipe, ritual, agendamentoRapido, depoimentos, agendamento, contato
- `espelho`: hero, agendamentoRapido, servicos, equipe, ritual, filosofia, agendamento, depoimentos, contato
- `espuma`: hero, ritual, servicos, agendamento, equipe, filosofia, agendamentoRapido, depoimentos, contato
- `rolo`: hero, servicos, agendamento, equipe, agendamentoRapido, filosofia, depoimentos, ritual, contato

## Decisões

- **A `barbearia2-sul` ainda NÃO foi refeita**: não há commit dela na padrão
  nem em outra branch. A comparação usa a Sul de hoje, cujos quatro temas
  são a mesma página em quatro cores; "oito de oito" não é alcançável sem
  mudar a Sul, que está fora do escopo.
- **Versão visual / "print desatualizado"**: o mecanismo não existe na
  árvore. Só anotado.
- Um caminho de render e um desenho por identidade (`theme.barbearia.desenho`),
  como na estética. Os knobs antigos saem inteiros.
- O `h1` é sempre o nome. `secoes.hero.titulo` editado aparece logo abaixo
  (`linhaDeApoio`), então nenhuma edição antiga se perde.
- Os rótulos de seção viram os links do menu, em vez de etiqueta em
  caixa-alta acima do título.
- `depoimentos` emite a âncora e nenhum conteúdo enquanto a lista está vazia.
  A âncora padrão de captura troca `depoimentos` por `equipe`.
- `destaque` editado pelo operador só vira cor de TEXTO quando passa 4,5:1
  sobre o fundo; senão a letra usa a cor de texto do tema.
- Espelho não usa `backdrop-filter` nem cartão translúcido ("vidro fosco"
  está fora): o vapor é a foto borrada uma vez, parada, sob uma camada opaca.

## Ids antigos

| Antigo | Novo | Por quê |
|---|---|---|
| `norte` | `cadeira` | escuro e quente |
| `meia-noite` | `espelho` | escuro e azul |
| `creme` | `espuma` | claro |
| `vinho`, `oliva` | `cadeira` | escuro, bordô |

## Prova de identidade (23/12/2026)

Oito telas em 390 px, em cinza, com o nome "Barbearia Central": abertura,
serviços e equipe. O avaliador só recebeu as imagens.

- Resposta: **5 sites entre os 8**, igual nas três folhas. As quatro daqui são
  quatro sites; os quatro temas da `barbearia2-sul` são um só, em quatro
  acabamentos. Não houve confusão entre as duas skins (nota 1 de 10).
- Par mais parecido entre as novas: `cadeira` e `rolo`, 4 de 10, pela ordem do
  texto na abertura. O `rolo` ganhou menu de jeans, botão de ponta a ponta e
  segundo botão como link.
- Corrigido a partir do que ele apontou: recorte da segunda foto da equipe,
  ponta do cordão de espuma e faixa vazia no pé da abertura da `espuma`.
- Sem segunda rodada: o que se confundiu é a Sul, e mexer nela está fora deste
  trabalho.

## Verificação do Item 3 (23/12/2026)

- **Demos antigas no servidor e no editor**: os cinco ids, puros e com cor,
  fonte, ordem, preços, equipe, depoimento e textos editados. Nada se perdeu.
  Achado e corrigido: a fonte era buscada pelo id cru, então `creme` abria na
  `espuma` com a letra da `cadeira`.
- **Editor**: o grupo de depoimentos sumia em skin sem exemplo; agora fica
  quando a seção está no contrato, senão não haveria onde cadastrar o primeiro.
- **Contraste**: medido em pixel nas quatro, em 390 e 1440, contra o que está
  atrás de cada texto. Tudo acima de 4,5:1.
- **Hero de desktop**: refeito para nome longo caber no primeiro quadro; na
  `espuma` a faixa não encobre mais a frase, e no `espelho` a frase subiu na
  prateleira.
- **Fora daqui**: `multimarcas-vortice` / `campo` reprova no portão de CLS
  (1,05, a grade de carros se move sozinha). Skin não tocada neste trabalho.
