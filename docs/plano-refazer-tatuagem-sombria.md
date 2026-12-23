# Plano: refazer `tatuagem-editorial` (quatro identidades)

Ponto de retomada: o que está marcado já foi commitado e enviado.
A branch padrão é `claude/radar-architecture-setup-49czui` (não existe `main`).

## Andamento

- [x] Plano
- [x] Item 1: `vitral` e `xilogravura` (uma escura e uma clara), da abertura ao rodapé
- [x] Item 2: `decalque` e `botica`, e a prova de identidade (oito sites)
- [x] Item 3: textos, demos antigas, listas, testes e verificação visual
- [ ] Fechamento: padrão na branch, suíte, lint, build, ARCHITECTURE, PR

## O sombrio, em quatro objetos

| | `vitral` (padrão) | `decalque` | `botica` | `xilogravura` |
|---|---|---|---|---|
| Ideia | O nome aceso num vitral: chumbo preto, vidro vermelho e a luz passando por dentro das letras. | A folha de decalque sobre a pele, com o nome em roxo de carbono, e o canto sendo puxado. | Um frasco de veneno: tinta é questão de dose, e o nome é o rótulo. | O nome talhado na matriz e impresso em preto, com as goivadas abrindo raios em volta. |
| O nome no print | letra de vidro âmbar no painel central da janela em ogiva, com barras de chumbo entre as linhas | letra roxa numa folha clara que ocupa a tela, com miras de posição, sobre o antebraço da foto | rótulo colado num frasco que ocupa a tela inteira, da rolha ao fundo | letra de madeira enorme, vazada em osso num bloco preto de onde saem os raios |
| Fundo | vermelho de sangue na página inteira (escuro) | roxo de hectógrafo (escuro) | verde de veneno, tom médio (claro) | cinza de osso (claro) |
| Título | Grenze Gotisch | Berkshire Swash | Smokum | Londrina Solid |
| Corpo | Alegreya Sans | Instrument Sans | Old Standard TT | Zilla Slab |
| Serviços | seis janelas em lanceta, lado a lado, preço no peitoril | folhas soltas: o tamanho da folha acompanha o tamanho da tatuagem | frascos na prateleira: o nível do líquido acompanha o preço | cartaz de tipos móveis: nome e preço gigantes, em faixas impressas |
| Portfólio | uma janela só, panos de tamanhos diferentes presos no chumbo | mesa de luz: fotos soltas e sobrepostas, com etiqueta | espécimes em potes, em três prateleiras | provas impressas em preto, corte irregular, grandes e pequenas |
| Processo | panos que alternam de lado, com o algarismo no vidro | as quatro folhas do papel de decalque, uma por passo | proveta graduada: cada passo é uma marca | provas de estado: a hachura fecha a cada passo |
| Fecho | a rosácea, com o convite embaixo | a folha amarela do verso, preenchida | receituário | colofão: bloco preto com os raios subindo |
| Ordem | hero, portfolio, sobre, investimento, processo, statement, cuidados, marquee, contato | hero, investimento, processo, portfolio, marquee, sobre, cuidados, statement, contato | hero, statement, investimento, portfolio, sobre, marquee, processo, cuidados, contato | hero, marquee, portfolio, investimento, statement, sobre, processo, cuidados, contato |
| Movimento | a luz passa de pano em pano | o canto da folha levanta e assenta | o líquido balança no frasco | os raios são talhados, do nome para fora |
| Entrada do vídeo | acende | é esfregado, da esquerda para a direita | sobe como líquido | entra em tiras, como o rolo de tinta |

Troca de paleta não salva nenhuma: janela, folha, frasco e bloco de madeira
são objetos diferentes, e cada seção sai do objeto. Nenhuma se aproxima da
`tatuagem-pigmento-vivo` (manchas, quadros sobrepostos, faixas de néon sobre
preto, medalhão em papel bege).

## Decisões

- **Um componente por identidade** (`tatuagem/identidades/`), com marcação e
  folha próprias. `Skin.tsx` guarda só o que é contrato: ordem, `data-d-secao`,
  menu, dados do lead, canal de contato. `TatuagemComposicao` vira um campo só,
  `identidade`.
- **O contrato cresce em uma seção: `cuidados`** (depois da sessão). A bula do
  frasco pediu, e serve às quatro. Nenhum slot de imagem novo.
- **O título continua em `secoes.hero.titulo`**, como hoje: é onde as demos
  salvas guardam o título editado.
- **Nome sempre legível.** Sem vídeo, preenchimento sólido (sem foto dentro).
  Com vídeo, cada quadro passa por um piso (letra clara) ou teto (letra
  escura) de luz calculado para 4,5:1 contra o fundo do nome, e o
  preenchimento sólido continua por baixo. Assim, um vídeo todo preto ou todo
  branco não apaga o nome.
- **`depoimentos` nasce vazia** e só aparece com um depoimento cadastrado.
- **Nada nasce invisível**: a entrada por rolagem só é armada no cliente.
- **Demos antigas** (`themeAliases`): `sangue` → `vitral`, `vesperal` →
  `decalque`, `cripta` → `decalque`, `marfim` → `xilogravura`. As três escuras
  vão para as duas escuras, a clara para uma clara.
- A cor de destaque editada na demo pode ter qualquer luminância. Ela só entra
  em superfície com o próprio `destaqueInk`; nunca pinta texto sobre o fundo.
- **Prints antigos**: o aviso de "print desatualizado" não existe na árvore (a
  `barbearia2-sul` refeita ainda não foi mergeada). Anotar no relatório.
- Splash de abertura e cursor próprio saem: escondiam o conteúdo no primeiro
  quadro.

## Prova de identidade (rodada 1)

Oito capturas em cinza (as quatro daqui e as quatro da `tatuagem-pigmento-vivo`),
três tipos (hero, serviços, portfólio), letras embaralhadas, um avaliador que só
viu as imagens. Resposta: **sete** em cada tipo. As quatro daqui foram contadas
como quatro sites nos três tipos; o par juntado foi sempre da `pigmento-vivo`
(hero: aquarela e boreal; serviços: boreal e terra; portfólio: aquarela e
boreal), que esta sessão não pode mudar. Não houve segunda rodada porque
nenhuma identidade desta skin se confundiu.

## Item 3: demos antigas, provadas no servidor e no editor

Com banco falso local (aplicado e revertido na mesma sessão), as quatro demos
antigas com destaque, fonte, ordem e textos editados abriram na rota pública e
no editor, foram salvas de novo e nada se perdeu. A prova achou três defeitos
que os testes não viam, todos corrigidos:

1. a rota pública e o `/interno/demo-qa` pediam a fonte pelo id ANTIGO, e a
   demo abria na identidade certa com a letra do Vitral;
2. com fonte larga escolhida no editor, o nome partia no meio da palavra.
   `medidas.ts` tem agora o pior caso das 24 fontes curadas;
3. nome de serviço com palavra longa ("Micropigmentação") passava da coluna.
   O corpo agora sai da palavra mais larga, como no nome do negócio.

A seção nova (`cuidados`) entra antes de "Contato" em demo com ordem salva: é a
regra comum de `ordemEfetiva`.
