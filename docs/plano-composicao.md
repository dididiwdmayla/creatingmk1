# Plano: composição das demos

Ponto de retomada. Cada demo nasce com um arranjo próprio: **formato de cada
seção**, **acabamento do site** e **ordem**. Partiu de
`claude/radar-architecture-setup-49czui` em d728c06.

## Situação

| Item | Estado |
|---|---|
| 1. Contrato, motor e testes | feito |
| 2. Encaixe em todos os caminhos | feito |
| 3. Advocacia, tatuagem, automotiva | feito |
| 4. Portão `qa-composicao.mjs` | feito |
| 5. Editor | feito |
| 6. Ponto principal da foto | feito |
| 7. Piloto `barbearia2-sul` | feito |
| 8. Na frente do dono | feito |
| 9. Regra da casa e manual | feito |

## Contrato

`src/lib/demos/composicao/`, puro: sem relógio, `Math.random` ou banco.

- **`ComposicaoDaSkin`** é a declaração, em `SkinDefinition.composicao`. Skin
  sem ela não muda em nada e a tela não mostra nada.
  - `secoes[id].formatos[]`: `id`, `nome`, `como` ("em lista"), `tipo`, `peso`
    1 a 3, `fundo`, `eixo`, `densa`, `pede`, `combina`, `semImagens`, `fonte`,
    `de` (só existe nestas personalidades), `reprovado` (personalidade →
    motivo), `direcoes`.
  - `original[personalidade][seção]`: o formato de hoje.
  - `acabamento[eixo][]`: valores aceitos, com `reprovado` e `direcoes`.
  - `ordens[]`: ordens permitidas, escolhidas por gente. Não é permutação livre.
  - `papeis`: qual seção é prova e qual é preço.
  - `codigos[]`: tamanho das listas em cada versão do código. As listas só
    crescem no fim; cresceu, entra uma versão nova, e código antigo continua
    valendo.
- **`Composicao`** é o que se grava em `LeadDemo.composicao`: `versao`,
  `semente`, `direcao`, `formatos`, `acabamento`, `ordem`, `travas`. Sempre o
  resultado resolvido.
  - Ausente: como hoje. `null`: "original do template" por escolha.
  - **No PUT, ausente numa demo que já tem composição mantém a que está
    gravada** (mesma skin). Assim quem monta o corpo campo a campo não a apaga.
- `Theme.composicao = { formatos, acabamento }` só existe com composição. As
  skins leem dali os atributos `data-cp-*`; sem ela o HTML não muda.

## Decisões

1. **Reprovado não muda site publicado.** Reprovar tira o formato do motor e da
   escolha nova. Quem já publicou com ele continua com ele. Só formato que
   SAIU do registro cai no original.
2. **A ordem é camada de exemplo**, junto do arranjo da variante, abaixo do
   lead e do patch. `montarPatch` só vê o que a pessoa mudou.
3. **As frases de "Por que ficou assim" são recalculadas**, não gravadas: saem
   da composição e dos dados do comércio.
4. **O motor roda no editor e no servidor.** O editor busca uma vez o histórico
   da skin e sorteia no aparelho, sem esperar rede. Ficha sem demo, lote,
   avulsa e automação compõem no servidor, em transação com o histórico.
5. **Altura** é estimada: `base + porItem × itens`, medida em 390 px por
   `qa-composicao.mjs --so=alturas` e gravada em `alturas.json`.
6. **Quando nenhuma candidata passa** (seções travadas que brigam entre si, ou
   dados extremos), sai a que fere menos. O que o formato pede e o que a
   medição reprovou nunca cedem, salvo se a pessoa travou.
7. **Peso 3 vale entre a abertura e o contato.** Os dois são moldura da página
   e não contam como ponto alto.

## Regras do motor

As oito do pedido, em `regras.ts`, uma função por regra. Nota: 50% encaixe com
o comércio, 25% ritmo, 25% novidade. Distância: abertura 3, ponto alto 2,
acabamento 2 (repartido entre os cinco eixos), cada outra seção 1.

Somado no aceite (ver "Registro das rodadas"): metade da novidade é a
distância e metade o **frescor do rosto**, que mede há quantas demos a abertura
e as duas seções seguintes não aparecem. E a abertura não só foge das duas
últimas: dá a volta em dois terços das que a personalidade tem antes de repetir,
e quando repete vem com outra cara (`mesmaCara`): outra seção embaixo, outra
silhueta, outro botão e a maior parte do acabamento trocada.

## Riscos

- `aplicarTema` tem dois `return` cedo: a composição entra depois, em função
  própria (`resolverTema`).
- Segundo salvamento da automação e POST da avulsa montam o corpo campo a
  campo.
- Advocacia: o knob da abertura também muda letra e tamanho de título da página
  inteira (`[data-ad-abertura="ficha"] :is(h1,h2,h3)`).
- Pigmento: regras presas a `data-pv-variante` supõem o par de formatos dela.
- Automotiva: `sizes` sai da `arte`, e a foto foi fundida no fundo da
  personalidade.

## Prova de que demo existente não muda

Build da branch padrão e desta, lado a lado, 13 skins, todas as personalidades,
390 e 1280 px: HTML fora do `<style>` e página inteira pixel a pixel.

Fechamento: 104 capturas, 99 idênticas. As cinco que mudam são os defeitos da
tabela que já estavam no ar na personalidade dona: Aquarela 390, Boreal 390 e
1280, Terra 390 e 1280.

Portões que já reprovavam na branch padrão e seguem iguais, fora do escopo:
`qa-visual --so=colapso` (foto da abertura da Diner) e `--so=barra` (para na
`lancheria-2`, que não tem `--d-bg` na raiz; as outras skins são medidas antes).

## Registro das rodadas

Doze comércios inventados por skin, na mesma personalidade, criados um atrás
do outro pelo POST da avulsa (`scripts/aceite-composicao.mjs`). Personalidades:
Acervo, Aquarela, Faixa e Risca; na rodada 6, também Parede, Lateral e Pedido.

**Rodada 1. Não passou em nenhuma das quatro.** Com quatro aberturas por skin,
de três a quatro das doze abriam igual, e a abertura é o que se vê lado a lado.
Na barbearia, a galeria em tira saiu em 9 de 12: a nota premiava o encaixe e o
resto não pesava.

**Rodada 2. O que mudou:** oito aberturas novas, duas por skin, desenhadas para
não se confundirem com as que havia (placa de cor e imagem de ponta a ponta na
advocacia; tela inteira de cor e discos de tinta na tatuagem; bloco de cor e
nome de pé na automotiva; nome no escuro e foto em tira na barbearia). A
novidade passou a olhar também há quantas demos aquele começo não aparece. No
caminho caíram defeitos: contraste entre 4,0 e 4,4 na automotiva com cor de
letreiro, botão de contorno que saía cheio sobre bloco de cor.
Resultado: automotiva e barbearia quase lá; advocacia abria com `gravura`,
`eixo` e `assinatura` três vezes cada, e nunca com a imagem de ponta a ponta.

**Rodada 3. O que mudou:** a abertura dá a volta em dois terços das que a
personalidade tem antes de repetir. As duas aberturas novas da advocacia
deixaram de depender de o comércio ter ou não foto. O nome de uma palavra na
tela de cor da tatuagem encostava na borda e ganhou folga.
Resultado: ainda havia irmãs na tatuagem. Duas abriam com a mesma tela de cor e
a mesma seção logo abaixo, e duas com o mesmo medalhão e o mesmo manifesto.

**Rodada 4. O que mudou:** a abertura sempre volta um dia, e agora não volta com
a mesma cara (`mesmaCara`): outra seção embaixo, outro canto e a maior parte do
acabamento trocada. Para isso valer, o canto passou a mudar a silhueta da
abertura: na tatuagem o medalhão vira quadro, azulejo ou círculo, e a tela de
cor vira tinta preta ou cartaz solto; na advocacia a placa vai de borda a borda,
fica só no filete ou se solta da página. Resultado: automotiva passou. Na
advocacia o motor cedeu uma vez e repetiu a placa; na barbearia, que não tem
canto a escolher, a foto em faixa saía três vezes igual.

**Rodada 5. O que mudou:** na `risca` quem muda a silhueta é a divisória: com o
traço, a abertura encosta à direita. Mancha e folhas da tatuagem sobem ou descem
com o canto. Quando nada é novo, o motor cede pela ordem: primeiro a abertura
que menos repete, depois a cara. A silhueta também foge da penúltima quando há
três valores. Resultado: passaram as quatro.

**Rodada 6. O que mudou:** tirei a mesma folha das outras três personalidades da
barbearia, e nenhuma passava. Na `pedido`, foto em pé só cabia em uma abertura,
e ela saía em oito das doze. Entraram oito aberturas: nome no escuro, foto em
tira e cartão por cima da foto na `pedido`; abertura na cor, nome de fora a fora
com a foto em tira e foto no pé na `lateral`; xadrez e nome num bloco grande na
`parede`. O canto (na `pedido`) e a divisória (na `lateral` e na `parede`)
passaram a mudar a silhueta: foto encostada, solta, em arco ou em cápsula;
coluna que troca de lado; nome que entra na foto.

**Rodada 7. O que mudou:** olhei as quatro folhas finais de novo. Na `risca`, a
foto cortada em ângulo voltava com o mesmo contorno, e em duas skins a abertura
que repetia trazia o mesmo botão. Com o fio na divisória, a foto da `risca` se
solta das bordas e vira uma peça cortada nos quatro lados. O botão entrou no que
precisa mudar quando a abertura volta, e a página deixa de lembrar também a
penúltima no conjunto do acabamento. Para isso não custar boas páginas, o motor
tenta até doze acabamentos na mesma página antes de aceitar um que repete.
Resultado: passaram as quatro. As folhas estão em `docs/qa/composicao/`.

Limite que fica: com cinco a sete aberturas por personalidade, a mesma abertura
volta a cada cinco demos, com outro rosto. Quem manda muitas demos do mesmo ramo
na mesma cidade deve variar também a personalidade.

## Encaixe (item 2)

- `src/lib/demos/visual.ts#resolverVisual` é a função única: tema mais
  composição, para página pública, prévias do link, editor, harness e
  apresentação. `exemploDaSkin(skin, themeId, composicao)` põe a ordem na base.
- `src/lib/demos/composicaoServidor.ts` é o lado de banco: `composicoesDemos/{skin}`
  guarda uma entrada por demo (as 40 últimas), em transação.
  `composicaoAoSalvar` gera na demo que nasce e registra a que o editor mandou.
- Quem salva sem o campo mantém o gravado (`composicaoNoSave`): é o que protege
  o segundo salvamento da automação e os textos por IA do lote.
- Harness: `?comp=<codigo>` ou `?comp=original`. `/interno/demo-qa/registro`
  devolve o registro em JSON para os portões.
- **Prova de que demo antiga não muda**: `scripts/qa-identica.mjs` compara com
  uma cópia da branch padrão. No item 2, 13 skins, 52 personalidades, 104
  capturas idênticas, HTML idêntico. Cinco skins têm ruído de quadro de
  animação de uma captura para outra do mesmo site; o script repete até 4 vezes
  e só acusa a diferença que se repete.

## Três skins (item 3)

- Cada uma tem `formatos.ts` (declaração e `compor<Skin>`), `acabamento.ts`
  (CSS que só entra com composição) e `alturas.json` (regravar com
  `--so=alturas` quando um formato mudar de tamanho).
- Conserto que não é da tabela fica sob `[data-cp]`: só vale em página com
  composição.
- **O que muda na demo que já existe** (defeito da tabela na personalidade
  dona do desenho): Aquarela e Boreal, 390: o traço da abertura desce para o
  rodapé dela em vez de riscar o texto. Boreal, 390: nome comprido no bento
  cabe. Boreal, 1280: na vitrine, legenda dentro da célula e última peça
  fechando a fileira. Terra, `mesa`: legenda deixa de ficar atrás da foto
  vizinha.
- `sizes` por formato: automotiva e tatuagem. Na advocacia não há o que
  acompanhar: a imagem padrão é gravura e a foto do lead não tem versão menor,
  então nenhuma sai com `srcSet`.
- `next dev` pode deixar uma página esperando fonte para sempre: o portão
  desiste em 90 s e abre de novo uma vez.

## Portão (item 4)

- `node scripts/qa-composicao.mjs` mede toda skin que declara composição, lida
  do registro. Partes em `--so=`: `celulas` (todo formato, 360/390/768/1280),
  `acabamento`, `sorteio` (60 páginas por personalidade com dados difíceis),
  `aberturas` (primeira tela em 360×740, nome de 40 letras, em toda silhueta;
  e o nome inteiro à vista em 1280×800), `movimento`,
  `folhas`, `alturas`.
- O fundo do texto é lido do pixel, com a letra apagada: foto, degradê e
  textura entram na conta do contraste.
- **O sorteio achou o que célula a célula não acha.** Exemplos: advocacia,
  moldura em arco com foto enviada larga empurrava o texto para fora da tela;
  tatuagem, a pastilha do número sobre a faixa de fundo caía a 4,2; automotiva,
  nome de 40 letras empurrava o botão para baixo do WhatsApp.
- **Furo do portão, achado no fechamento.** `acabamento` descartava a página
  inteira quando um dos valores era reprovado na personalidade: Parede, Risca e
  Lateral passavam sem ser medidas. Agora só entram valores aceitos, e os pares
  entre dois eixos mudam de página em página. O que apareceu e foi consertado:
  título sem contraste na tabela em cartaz da Parede; botão atrás da foto na
  foto inteira da Parede; nome em cima da foto ou colado na borda na Risca com
  o texto à direita, no computador; nome fora da primeira tela na tatuagem com
  canto suave, no computador; palavra vermelha apagada na Meia-noite com site
  vermelho; menu encostando em nome comprido no tablet.
- O nome do comércio entra na folha por medida (`--cp-palavra`, `--cp-letras`,
  `data-cp-nome="curto|medio|longo"`): a abertura encolhe a foto antes de
  encolher o botão.
- fps 60 e CLS 0 na composição mais pesada das 12 personalidades.

## Editor (item 5)

- `editar/PainelComposicao.tsx` (bloco e barra do sorteio), `CompararTres.tsx`,
  `composicaoEditor.ts` (trilha do que já apareceu, travas, ações).
- A prévia é o mesmo iframe: recebe a composição por mensagem
  (`src/lib/demos/mensagensPrevia.ts`) e não recarrega, então a rolagem fica.
- `composicaoEm` marca quando o arranjo mudou. Captura mais velha que isso
  mostra "Prints de antes da mudança" na ficha e em `/demos`.

## Ponto principal da foto (item 6)

- `dados.imagensFoco[slot]` guarda x e y em % e a largura e a altura do arquivo.
  `FocoDasFotos` escreve o `object-position` por fora da skin, em toda skin.
- A orientação para o motor sai dali (`fotos` em `fatosDoComercio`).
- Sem ponto marcado e com a foto padrão, nada muda: conferido por
  `scripts/qa-foco.mjs` nas 13 skins (2010 recortes).

## Piloto `barbearia2-sul` (item 7)

- Cada personalidade tem a sua folha de formatos, em
  `barbearia2/desenhos/formatos/`. 111 células: 32 originais e 79 novas
  (69 no piloto, 10 nas rodadas do aceite).
- Nenhum formato passa de uma personalidade para outra: o id é o do gesto
  (`espelho`, `tira`), a execução é de cada folha.
- Moldura não existe na `risca`: a foto já é recortada pelo corte.
- Na `lateral`, os formatos que espelham a tira de fotos reservam o canto do
  botão do WhatsApp.
- **O sorteio não testava cor do site**: mandava `cor=` e a página lê `site=`.
  Corrigido aqui, e as três skins do item 3 foram medidas de novo.
- Como fazer, quanto custou e a recomendação para as outras sete:
  `docs/receita-composicao.md`.

## Na frente do dono (item 8)

- `simulacao/versoes.ts` calcula as três versões quando a sessão abre e as
  congela. A primeira é a demo como está; as outras saem do motor com duas
  direções diferentes, longe dela e uma da outra.
- O toque segue o caminho da foto e do preço: evento no módulo `site`, só a
  diferença, `router.refresh()` do outro lado. Com um celular só, vai no cookie.
- As miniaturas são a página de verdade num `<iframe>` sem scripts. Foto que o
  dono trocou na sessão aparece nelas.
- A escolha fica no histórico da apresentação, por demo, e some com a demo. O
  editor oferece "Usar a versão do dono"; nada é gravado na demo sem isso.
- Medido em dois celulares, nas quatro skins, clara e escura
  (`qa-apresentacao.mjs --so=cara,caraUm`): 0,3 a 1,4 s de um ao outro, com a
  mesma seção à vista. Voltar à versão 1 devolve o site exatamente como era.
