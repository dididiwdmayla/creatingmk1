# Manifesto de Imagens — Forja de Demos

Levantamento e documentação de todos os slots de imagem das 8 skins registradas em `src/lib/demos/registry.ts`. Este documento **não altera nenhuma skin nem nenhum arquivo de produção** — é só o briefing para produzir/gerar as fotos que substituirão os placeholders SVG locais (`public/demos/<nicho>/*.svg`).

Cada slot listado é editável pelo usuário no editor da Forja (aba Imagens) — o nome de arquivo aqui é só o do **placeholder local de exemplo**, que a demo usa até o lead subir a própria foto.

## Regras gerais (valem para toda foto gerada/produzida a partir deste manifesto)

1. **Sem rosto identificável.** Nenhuma foto de pessoa (equipe, cliente, depoimento) pode mostrar um rosto reconhecível — use enquadramentos de costas, de perfil sem foco no rosto, close em mãos/ferramentas/ação, ou silhueta contra a luz.
2. **Sem fachada de estabelecimento real.** Nenhuma foto pode ser de um endereço, loja, casa ou fachada que exista de fato — tudo é ambientação genérica, criada ou fotografada sem vínculo com um negócio real.
3. **Sem logotipo ou marca visível.** Nenhuma placa, etiqueta, rótulo, embalagem ou tela com logotipo, nome de marca ou identidade visual de terceiros pode aparecer no quadro.
4. **Licença de uso comercial obrigatória.** Toda imagem usada (banco de imagens, geração por IA, foto própria) precisa ter licença que permita uso comercial irrestrito — a Forja gera demos comerciais para prospecção de clientes reais.

---

## Barbearia Editorial (`barbearia-editorial`)

**Quatro identidades, o mesmo arquivo por slot:** `cadeira` (couro vinho), `fachada` (verde-garrafa), `tabela` (claro, azul) e `rolo` (lona ocre). O recorte é da folha de cada uma (`src/components/demos/barbearia/desenhos/`), nunca do arquivo.

**Tratamento CSS:** quase nenhum. Só o hero muda: a `cadeira` põe um véu vinho parado por cima e a `fachada`, um véu verde atrás do nome. **Entregar a foto em cor normal, bem exposta**, com o assunto no terço central: os recortes vão de faixa larga a oval em pé.

Total: **7 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | vazio (decorativa) | metade de cima da tela (`cadeira`), tela inteira (`fachada`), retrato em pé (`tabela`, `rolo`) | Hero |
| `agendamento-rapido` | `agendamento-rapido.webp` | vazio (decorativa) | faixa, redondo ou 4:3 | Agendamento rápido |
| `servicos` | `servicos.webp` | vazio (decorativa) | faixa larga ou redondo pequeno | Serviços |
| `equipe-1` | `equipe-1.webp` | vazio (a legenda é a especialidade, ao lado) | faixa a oval em pé | Equipe |
| `equipe-2` | `equipe-2.webp` | vazio (a legenda é a especialidade, ao lado) | faixa a oval em pé | Equipe |
| `equipe-3` | `equipe-3.webp` | vazio (a legenda é a especialidade, ao lado) | faixa a oval em pé | Equipe |
| `mapa` | `mapa.webp` | vazio (decorativa) | faixa, redondo ou 4:3 | Contato/rodapé |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `hero.webp` | Interior de barbearia vazia, cadeiras de couro e espelhos, luz quente pontual, sem pessoas | Retrato, ~3:4 a 4:5 | 1600px | Escura/quente |
| `agendamento-rapido.webp` | Barbeiro cortando cabelo de cliente na cadeira, ângulo lateral, rosto do cliente fora de foco | Quadrada a 4:3 | 1200px | Escura/quente |
| `servicos.webp` | Navalha, tesoura e pente apoiados numa bancada de couro, close, luz lateral | Retrato 3:4 | 1200px | Escura |
| `equipe-1.webp` | Barbeiro de perfil, rosto fora de foco, avental de couro, luz de estúdio quente | Retrato 3:4 | 1000px | Escura/quente, tom médio |
| `equipe-2.webp` | Barbeiro visto de costas ajustando a máquina de corte, luz de estúdio quente | Retrato 3:4 | 1000px | Escura/quente, tom médio |
| `equipe-3.webp` | Mãos de barbeiro segurando pente e tesoura, close, sem rosto no quadro | Retrato 3:4 | 1000px | Escura/quente, tom médio |
| `mapa.webp` | Textura de mapa urbano estilizado, sem nomes de rua legíveis, tom sépia | Quadrada a 4:5 | 1000px | Escura, sépia |

---

## Barbearia Brasileira (`barbearia-brasileira`)

**Quatro identidades, o mesmo arquivo por slot**, em `public/demos/barbearia3/foto/`. Nenhuma folha recolore a foto. As fotos atuais vieram das que já existiam nas outras duas barbearias.

Total: **7 slots**.

| Slot (`imagens.*`) | Arquivo | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | Homem de perfil, com degradê e barba alinhada | faixa a retrato em pé | Hero |
| `agendamento-rapido` | `agendamento-rapido.webp` | Máquina acertando o degradê na nuca | faixa a retrato em pé | Escolha rápida |
| `servicos` | `servicos.webp` | Pente e máquina no cabelo, vistos de perto | faixa larga a retrato em pé | Serviços |
| `equipe-1` | `equipe-1.webp` | Tesouras e navalha sobre a bancada | faixa a oval em pé | Ferramentas |
| `equipe-2` | `equipe-2.webp` | Máquina de corte passando na lateral da cabeça | faixa a oval em pé | Ferramentas |
| `equipe-3` | `equipe-3.webp` | Navalha fazendo o contorno da barba | faixa a oval em pé | Ferramentas |
| `casa` | `casa.webp` | Interior da barbearia, com cadeiras e espelhos | redondo pequeno, faixa ou retrato | Contato |

**Vale trocar por foto própria:** `hero` (hoje a mesma cabeça aparece nas quatro; o ideal é um degradê de perfil com rosto fora do quadro, fundo liso, sobra em cima e à esquerda), `servicos` (pente e máquina em luz clara; a atual é escura) e `casa` (barbearia de bairro com luz do dia).

---

## Barbearia Sul (`barbearia2-sul`)

**Quatro identidades, o mesmo arquivo por slot**, em `public/demos/barbearia2/foto/`: `parede` (cinza e vermelho), `risca` (laranja), `lateral` (verde-garrafa) e `pedido` (verde-limão). O recorte é da folha de cada uma (`src/components/demos/barbearia2/desenhos/`), nunca do arquivo.

**Tratamento CSS:** nenhum. A foto aparece em cor, como foi entregue, e nenhum texto fica por cima dela.

Total: **9 slots**.

| Slot (`imagens.*`) | Arquivo | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | vazio (decorativa) | quadrada, faixa ou coluna em pé | Hero |
| `galeria-1` | `galeria-1.webp` | nome do corte | 1:1, 4:5, coluna ou diagonal | Galeria (corte da semana) |
| `galeria-2` | `galeria-2.webp` | nome do corte | 1:1, 4:5, coluna ou diagonal | Galeria |
| `galeria-3` | `galeria-3.webp` | nome do corte | 1:1, 4:5, coluna ou diagonal | Galeria |
| `galeria-4` | `galeria-4.webp` | nome do corte | 1:1, 4:5, coluna ou diagonal | Galeria |
| `galeria-5` | `galeria-5.webp` | nome do corte | 1:1, 4:5, coluna ou diagonal | Galeria |
| `equipe-1` | `equipe-1.webp` | especialidade | faixa a retrato em pé | Equipe |
| `equipe-2` | `equipe-2.webp` | especialidade | faixa a retrato em pé | Equipe |
| `casa` | `casa.webp` | nome do negócio | faixa a retrato em pé | Contato |

**Vale trocar por foto própria:** `galeria-2` (a atual é escura e mostra mais o pente que o corte), `galeria-3` (barba, também escura), `equipe-1` e `equipe-2` (hoje só mãos e tronco: a equipe é o ponto que mais denuncia um modelo pronto) e `hero` (a mesma cabeça abre as quatro).

---

## Tatuagem Editorial Sombria (`tatuagem-editorial`)

**Variante padrão:** `vitral` (escuro, vermelho). As outras: `decalque` (escuro, roxo), `botica` (claro, verde) e `xilogravura` (claro, cinza de osso).

**Tratamento CSS:** cada variante trata do seu jeito, com o mesmo arquivo. `vitral` e `decalque` mostram o portfólio em cor; `botica` tinge só o hero de verde; `xilogravura` converte tudo para preto e branco de alto contraste com hachura por cima. **Entregar em cor, com boa exposição**: foto muito escura vira mancha na xilogravura.

Total: **10 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | `imagensAlt.hero` | varia por variante; o assunto precisa estar no centro | Hero (a foto não entra mais nas letras do nome) |
| `sobre` | `sobre.webp` | `imagensAlt.sobre` | varia por variante (arco, retrato, oval) | Sobre |
| `portfolio-1` | `portfolio-1.webp` | `imagensAlt.portfolio-N` | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-2` | `portfolio-2.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-3` | `portfolio-3.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-4` | `portfolio-4.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-5` | `portfolio-5.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-6` | `portfolio-6.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-7` | `portfolio-7.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |
| `portfolio-8` | `portfolio-8.webp` | idem | de 4:5 a 16:10, conforme a variante; assunto no centro | Portfólio |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `hero.webp` | Estúdio de tatuagem em penumbra, maca profissional e luminária de trabalho, luz pontual dramática, sem pessoas | Paisagem ampla, preenche a tela | 2400px | Escura, com um ponto de luz claro |
| `sobre.webp` | Mãos de tatuador segurando a máquina sobre a pele, close, luz dramática lateral | Retrato 3:4 | 1200px | Boa faixa tonal, evitar estouro de luz (converte para P&B de alto contraste) |
| `portfolio-1.webp` | Tatuagem blackwork de antebraço, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-2.webp` | Tatuagem de realismo dark nas costelas, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-3.webp` | Tatuagem de iconografia na panturrilha, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-4.webp` | Fechamento blackwork de braço, ângulo lateral, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-5.webp` | Tatuagem dotwork nas costas, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-6.webp` | Tatuagem linework no peito, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-7.webp` | Fechamento de realismo dark na perna, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |
| `portfolio-8.webp` | Tatuagem blackwork pequena na mão, close na pele | Retrato 4:5 | 1200px | Boa faixa tonal, evitar estouro de luz |

---

## Tatuagem Pigmento Vivo (`tatuagem-pigmento-vivo`)

**Tema padrão:** `aquarela` — **claro**. `--d-bg: #FAF6F0` (creme) · `--d-accent: #D6336C` (rosa/magenta).

**Tratamento CSS:** **nenhum**. `Placeholder` é só `object-cover`, sem `filter`. A foto aparece exatamente como enviada — não há grayscale, contraste ou máscara. **A skin não trata: a foto precisa chegar já no tom/cor final.** Hero e cartões de "Estilos"/"Artistas" não têm slot de imagem (fiéis ao material bruto, que usa blobs de cor e SVG ali) — só o Portfólio tem fotos de verdade.

Total: **8 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `portfolio-1` | `portfolio-1.webp` | "{item.titulo} — {item.subtitulo}" | retrato ~4:5 (420×520, trilha horizontal) | Portfólio (trilha arrastável) |
| `portfolio-2` | `portfolio-2.webp` | idem | retrato 3:4 (300×400) | Portfólio (trilha arrastável) |
| `portfolio-3` | `portfolio-3.webp` | idem | retrato 3:4 (360×480) | Portfólio (trilha arrastável) |
| `portfolio-4` | `portfolio-4.webp` | idem | retrato ~7:9 (280×360) | Portfólio (trilha arrastável) |
| `portfolio-5` | `portfolio-5.webp` | idem | retrato 4:5 (400×500) | Portfólio (trilha arrastável) |
| `portfolio-6` | `portfolio-6.webp` | idem | retrato ~17:22 (340×440) | Portfólio (trilha arrastável) |
| `portfolio-7` | `portfolio-7.webp` | idem | retrato 4:5 (420×520) | Portfólio (trilha arrastável) |
| `portfolio-8` | `portfolio-8.webp` | idem | retrato 3:4 (300×400) | Portfólio (trilha arrastável) |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `portfolio-1.webp` | Tatuagem estilo aquarela colorida no antebraço, close na pele, fundo neutro | Retrato ~4:5 | 1200px | Clara, cores vivas (harmoniza com o fundo #FAF6F0) |
| `portfolio-2.webp` | Tatuagem neo-tradicional colorida no braço, close na pele | Retrato 3:4 | 1200px | Clara, cores vivas |
| `portfolio-3.webp` | Tatuagem fineline botânica delicada, close na pele | Retrato 3:4 | 1200px | Clara |
| `portfolio-4.webp` | Tatuagem old school (âncora ou andorinha), close na pele | Retrato ~7:9 | 1200px | Clara, cores vivas |
| `portfolio-5.webp` | Tatuagem blackwork de traço fino, close na pele, fundo claro | Retrato 4:5 | 1200px | Clara |
| `portfolio-6.webp` | Tatuagem aquarela abstrata, close na pele | Retrato ~17:22 | 1200px | Clara, cores vivas |
| `portfolio-7.webp` | Tatuagem neo-tradicional em outra área do corpo, close na pele | Retrato 4:5 | 1200px | Clara, cores vivas |
| `portfolio-8.webp` | Tatuagem fineline pequena, close na pele | Retrato 3:4 | 1200px | Clara |

---

## Lancheria Chapa Burger (`lancheria-chapa-burger`)

**Tema padrão:** `chapa` — **escuro**. `--d-bg: #1A0F0A` (marrom-chapa quase preto) · `--d-accent: #FF6321` (laranja).

**Tratamento CSS:** nenhum filtro de cor. `lanche-N` usa `object-cover` com `p-2` + `drop-shadow-md`; `bebida-N`/`acompanhamento-N` e os `flutuante-*` usam `object-contain` com `p-2`/sem padding e `drop-shadow` — ou seja, a skin espera **fotos de produto isoladas** (comida centralizada, sem preencher o quadro todo), não fotos de ambiente. **A skin não trata cor**: a foto precisa vir pronta, e o corte/enquadramento do produto já isolado ajuda o `object-contain` a não distorcer.

Total: **20 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | "Ambiente de {nome}" | sem aspect fixo — cobre `100vw` × `min-h-screen` | Hero |
| `prato-vazio` | `prato-vazio.webp` | (decorativo, `alt=""`) | mesmo contêiner do lanche: `h-48` mobile / `h-28 w-28` desktop | Cardápio (reveal por lente no hover de TODOS os cards) |
| `lanche-1` | `lanche-1.webp` | nome do lanche | `h-48` mobile / `h-28 w-28` desktop (isolado, `object-cover p-2`) | Cardápio |
| `lanche-2` | `lanche-2.webp` | nome do lanche | idem | Cardápio |
| `lanche-3` | `lanche-3.webp` | nome do lanche | idem | Cardápio |
| `lanche-4` | `lanche-4.webp` | nome do lanche | idem | Cardápio |
| `lanche-5` | `lanche-5.webp` | nome do lanche | idem | Cardápio |
| `lanche-6` | `lanche-6.webp` | nome do lanche | idem | Cardápio |
| `bebida-1` | `bebida-1.webp` | nome da bebida | `aspect-square` (isolado, `object-contain p-2`) | Bebidas (lista compacta) |
| `bebida-2` | `bebida-2.webp` | nome da bebida | `aspect-square` | Bebidas |
| `bebida-3` | `bebida-3.webp` | nome da bebida | `aspect-square` | Bebidas |
| `bebida-4` | `bebida-4.webp` | nome da bebida | `aspect-square` | Bebidas |
| `bebida-5` | `bebida-5.webp` | nome da bebida | `aspect-square` | Bebidas |
| `acompanhamento-1` | `acompanhamento-1.webp` | nome do acompanhamento | `aspect-square` (isolado, `object-contain p-2`) | Acompanhamentos (lista compacta) |
| `acompanhamento-2` | `acompanhamento-2.webp` | nome do acompanhamento | `aspect-square` | Acompanhamentos |
| `acompanhamento-3` | `acompanhamento-3.webp` | nome do acompanhamento | `aspect-square` | Acompanhamentos |
| `acompanhamento-4` | `acompanhamento-4.webp` | nome do acompanhamento | `aspect-square` | Acompanhamentos |
| `flutuante-bacon` | `flutuante-bacon.webp` | (decorativo, `alt=""`) | `aspect-square`, ~180px, `object-contain` | Flutuante na borda do Cardápio |
| `flutuante-queijo` | `flutuante-queijo.webp` | (decorativo, `alt=""`) | `aspect-square`, ~200px, `object-contain` | Flutuante na borda de Bebidas |
| `flutuante-bebida` | `flutuante-bebida.webp` | (decorativo, `alt=""`) | `aspect-square`, ~220px, `object-contain` | Flutuante na borda de Acompanhamentos |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `hero.webp` | Interior de hamburgueria em luz baixa, chapa quente ao fundo desfocada, sem pessoas nem placas | Paisagem ampla | 2400px | Escura/quente (harmoniza com o fundo #1A0F0A) |
| `prato-vazio.webp` | Prato branco vazio fotografado de cima, isolado, sem marca | Quadrada/paisagem leve | 1200px | Clara e neutra (contrasta com o fundo escuro) |
| `lanche-1.webp` | Hambúrguer artesanal clássico isolado, vista em 3/4, fundo neutro liso | Paisagem/quadrada leve | 1000px | Clara e vívida (destaca contra o fundo escuro) |
| `lanche-2.webp` | Hambúrguer com bacon crocante isolado, vista em 3/4, fundo neutro liso | Paisagem/quadrada leve | 1000px | Clara e vívida |
| `lanche-3.webp` | Hambúrguer com onion rings isolado, vista em 3/4, fundo neutro liso | Paisagem/quadrada leve | 1000px | Clara e vívida |
| `lanche-4.webp` | Hambúrguer tradicional com alface e tomate isolado, vista em 3/4 | Paisagem/quadrada leve | 1000px | Clara e vívida |
| `lanche-5.webp` | Sanduíche de frango empanado crocante isolado, vista em 3/4 | Paisagem/quadrada leve | 1000px | Clara e vívida |
| `lanche-6.webp` | Hambúrguer vegetariano isolado, vista em 3/4, fundo neutro liso | Paisagem/quadrada leve | 1000px | Clara e vívida |
| `bebida-1.webp` | Milkshake isolado em copo alto, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `bebida-2.webp` | Suco natural isolado em copo, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `bebida-3.webp` | Lata ou copo de refrigerante cola isolado, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `bebida-4.webp` | Lata ou copo de refrigerante guaraná isolado, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `bebida-5.webp` | Copo d'água com gelo isolado, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `acompanhamento-1.webp` | Porção de batata frita grande isolada, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `acompanhamento-2.webp` | Porção de onion rings isolada, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `acompanhamento-3.webp` | Porção de nuggets isolada, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `acompanhamento-4.webp` | Porção de batata frita pequena isolada, fundo neutro/transparente | Quadrada | 800px | Clara e vívida |
| `flutuante-bacon.webp` | Tira de bacon crocante recortada, fundo transparente | Quadrada | 600px | Clara e vívida |
| `flutuante-queijo.webp` | Fatia de queijo derretendo recortada, fundo transparente | Quadrada | 600px | Clara e vívida |
| `flutuante-bebida.webp` | Copo de bebida com gelo recortado, fundo transparente | Quadrada | 600px | Clara e vívida |

---

## Imobiliária Curada (`imobiliaria-curada`)

**Quatro identidades, o mesmo arquivo por slot**, em `public/demos/imobiliaria/foto/`: `busca` (azul-céu, clara), `catalogo` (vinho, escura), `preco` (amarela, clara) e `lados` (verde e branco-verde, clara). O recorte é da folha de cada uma (`src/components/demos/imobiliaria/desenhos/`), nunca do arquivo.

**Tratamento CSS:** nenhum. A foto aparece em cor, como foi entregue, e nenhum texto fica por cima dela.

Total: **13 slots**.

| Slot (`imagens.*`) | Arquivo | Proporção do arquivo | Origem da foto que está lá | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | 4:5 | a de sempre | Abertura |
| `imovel-1` | `imovel-1.webp` | 1300×760 | recorte da foto antiga do slot: só a casa e a piscina | Imóveis |
| `imovel-2` | `imovel-2.webp` | 1000×1424 | a foto que era de `bairro-5` (prédio de tijolos); a antiga era um pôr do sol | Imóveis |
| `imovel-3` | `imovel-3.webp` | quadrada | a de sempre | Imóveis |
| `imovel-4` | `imovel-4.webp` | quadrada | a de sempre | Imóveis |
| `imovel-5` | `imovel-5.webp` | 1120×840 | recorte de `hero`: a mesma casa, mais de perto; a antiga era uma mata | Imóveis |
| `bairro-1` a `bairro-4` | `bairro-N.webp` | retrato | as de sempre | Bairros |
| `bairro-5` | `bairro-5.webp` | 740×1050 | recorte da foto que era de `imovel-5`: a varanda de frente para a mata | Bairros |
| `anunciar` | `anunciar.webp` | 600×600 | a mesma foto de `depoimento-1` (chaves na mão) | Quero anunciar |
| `depoimento-1` | `depoimento-1.webp` | quadrada | a de sempre | Depoimento (só com depoimento de verdade) |

As fotos trocadas em 25/12/2026 são recortes das que já estavam no repositório: o ambiente não alcançou `api.openverse.org`, Pexels, Unsplash nem Wikimedia. Nenhuma licença nova entrou.

**Fotos que faltam**, na ordem de quanto melhoram a página:

| Slot | Por quê | O que procurar |
|---|---|---|
| `imovel-5` | é a mesma casa da abertura | frente de outra casa térrea ou sobrado, com jardim e garagem, de dia |
| `hero` | é um casarão; o público é imobiliária de cidade média | frente de casa comum, arrumada, rua residencial, de dia |
| `imovel-2` | é a quina do prédio; "sacada" aparece pouco | prédio baixo com sacadas, de dia, inteiro no quadro |
| `imovel-4` | a escada e o mezanino brigam com "Apartamento reformado" | sala de apartamento com janela grande, sem escada |
| `anunciar` | só 600 px, e repete a do depoimento | entrega de chaves ou aperto de mão, sem rosto, 1200 px ou mais |

---

## Multimarcas Vórtice (`multimarcas-vortice`)

**Tema padrão:** `vortice` — **claro**. `--d-bg: #F5F0E6` (creme) · `--d-accent: #D40000` (vermelho).

**Tratamento CSS:** nenhum. `object-cover` puro, sem filtro. **A skin não trata: entregar em cor natural.** A partir da etapa 1 do eixo de variantes (docs/plano-multimarcas.md), o contrato ganhou dois slots — `hero` (abertura, desenhado só nas variantes Garagem e Campo; Vórtice e Pátio continuam com a abertura tipográfica original e declaram `imagensOcultas`) e `destaque` (a ficha técnica do carro da semana). O restante do Estoque continua com fotos de veículo.

Total: **11 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | "Ambiente do showroom de {nome}" | sem aspect fixo — abertura de tela cheia (só Garagem/Campo) | Hero |
| `destaque` | `destaque.webp` | nome do veículo em destaque | varia por variante (cartão/tira/catálogo/ficha) | Destaque |
| `carro-1` | `carro-1.webp` | nome do veículo (ex.: "Hyundai HB20 Platinum") | `aspect-[16/10]` | Estoque |
| `carro-2` | `carro-2.webp` | nome do veículo (ex.: "VW Polo GTS") | `aspect-[16/10]` | Estoque |
| `carro-3` | `carro-3.webp` | nome do veículo (ex.: "Honda Civic Touring") | `aspect-[16/10]` | Estoque |
| `carro-4` | `carro-4.webp` | nome do veículo (ex.: "Toyota Corolla Altis Hybrid") | `aspect-[16/10]` | Estoque |
| `carro-5` | `carro-5.webp` | nome do veículo (ex.: "Jeep Compass Limited") | `aspect-[16/10]` | Estoque |
| `carro-6` | `carro-6.webp` | nome do veículo (ex.: "VW T-Cross Highline") | `aspect-[16/10]` | Estoque |
| `carro-7` | `carro-7.webp` | nome do veículo (ex.: "Toyota Hilux SRX") | `aspect-[16/10]` | Estoque |
| `carro-8` | `carro-8.webp` | nome do veículo (ex.: "Ford Ranger Limited") | `aspect-[16/10]` | Estoque |
| `carro-9` | `carro-9.webp` | nome do veículo (ex.: "BMW M240i Coupé") | `aspect-[16/10]` | Estoque |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `hero.webp` | Showroom de seminovos vazio, carros alinhados sob luz de estúdio, sem pessoas nem placas legíveis | Paisagem ampla | 2400px | Clara/neutra (harmoniza com o fundo #F5F0E6) |
| `destaque.webp` | Veículo isolado em estúdio, ângulo 3/4 frontal, enquadramento mais próximo que os do estoque (é o carro "da semana") | Paisagem/quadrada, varia por variante | 1600px | Clara/neutra |
| `carro-1.webp` | Hatch compacto em estúdio, ângulo 3/4 frontal, fundo neutro, placa não legível | Paisagem 16:10 | 1600px | Clara/neutra (harmoniza com o fundo #F5F0E6) |
| `carro-2.webp` | Hatch esportivo em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-3.webp` | Sedan executivo em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-4.webp` | Sedan híbrido em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-5.webp` | SUV médio em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-6.webp` | SUV compacto em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-7.webp` | Picape robusta em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-8.webp` | Picape de trabalho em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |
| `carro-9.webp` | Cupê esportivo premium em estúdio, ângulo 3/4 frontal, fundo neutro | Paisagem 16:10 | 1600px | Clara/neutra |

---

## Petshop Focinho Feliz (`petshop-focinho-feliz`)

**Tema padrão:** `pastel` — **claro**. `--d-bg: #FFF6EA` (creme) · `--d-accent: #FF6B2C` (laranja).

**Tratamento CSS:** nenhum filtro de cor. Hero e equipe têm moldura orgânica (blob-mask), sem alterar tom. **A skin não trata: entregar em cor natural.**

Total: **15 slots**.

| Slot (`imagens.*`) | Arquivo a criar | Alt atual | Proporção CSS | Seção |
|---|---|---|---|---|
| `hero` | `hero.webp` | "Pet feliz em {nome}" | `aspect-[0.92]` (quase quadrado), moldura orgânica | Hero |
| `servico-1` | `servico-1.webp` | nome do serviço (ex.: "Banho & Tosa") | `h-44` fixo (card, paisagem) | Serviços |
| `servico-2` | `servico-2.webp` | nome do serviço (ex.: "Hidratação & Spa") | `h-44` fixo | Serviços |
| `servico-3` | `servico-3.webp` | nome do serviço (ex.: "Day Care") | `h-44` fixo | Serviços |
| `servico-4` | `servico-4.webp` | nome do serviço (ex.: "Táxi Pet") | `h-44` fixo | Serviços |
| `equipe-1` | `equipe-1.webp` | nome do membro (ex.: "Marina Duarte") | círculo 120×120px, moldura orgânica | Equipe |
| `equipe-2` | `equipe-2.webp` | nome do membro (ex.: "Beto Sales") | círculo 120×120px | Equipe |
| `equipe-3` | `equipe-3.webp` | nome do membro (ex.: "Dra. Fernanda Lima") | círculo 120×120px | Equipe |
| `equipe-4` | `equipe-4.webp` | nome do membro (ex.: "Kaique Rocha") | círculo 120×120px | Equipe |
| `galeria-1` | `galeria-1.webp` | nome do pet (ex.: "Pipoca") | `aspect-square` | Clientes da semana (galeria) |
| `galeria-2` | `galeria-2.webp` | nome do pet (ex.: "Baguete") | `aspect-square` | Clientes da semana |
| `galeria-3` | `galeria-3.webp` | nome do pet (ex.: "Frida") | `aspect-square` | Clientes da semana |
| `galeria-4` | `galeria-4.webp` | nome do pet (ex.: "Simba") | `aspect-square` | Clientes da semana |
| `galeria-5` | `galeria-5.webp` | nome do pet (ex.: "Olívia") | `aspect-square` | Clientes da semana |
| `galeria-6` | `galeria-6.webp` | nome do pet (ex.: "Jorge") | `aspect-square` | Clientes da semana |

**Lista de produção:**

| Arquivo a criar | Assunto da foto | Orientação e proporção | Largura recomendada | Tonalidade |
|---|---|---|---|---|
| `hero.webp` | Cão de porte médio recém-tomado banho, pelagem limpa e fofa, still em fundo neutro claro, sem tutor no quadro | Quase quadrada (~0.92:1) | 1400px | Clara (harmoniza com o fundo #FFF6EA) |
| `servico-1.webp` | Cão sendo enxaguado numa banheira de pet shop, sem rosto de tutor no quadro | Paisagem | 1000px | Clara |
| `servico-2.webp` | Pet recebendo escovação/hidratação, still com produtos de spa ao redor | Paisagem | 1000px | Clara |
| `servico-3.webp` | Cães brincando juntos num espaço de day care, still | Paisagem | 1000px | Clara |
| `servico-4.webp` | Pet sendo acomodado num transporte pet com cinto de segurança | Paisagem | 1000px | Clara |
| `equipe-1.webp` | Mãos de tosadora cuidando de um pet, close, sem rosto no quadro | Círculo (quadrada) | 800px | Clara |
| `equipe-2.webp` | Groomer visto de costas segurando tesoura de tosa, sem rosto no quadro | Círculo (quadrada) | 800px | Clara |
| `equipe-3.webp` | Mãos de veterinária examinando a pata de um pet, close, sem rosto no quadro | Círculo (quadrada) | 800px | Clara |
| `equipe-4.webp` | Recreador de costas brincando com um cão no pátio, sem rosto no quadro | Círculo (quadrada) | 800px | Clara |
| `galeria-1.webp` | Cachorro pequeno de pelagem clara, still sorridente, fundo neutro | Quadrada | 1000px | Clara |
| `galeria-2.webp` | Cachorro de porte médio, still, fundo neutro | Quadrada | 1000px | Clara |
| `galeria-3.webp` | Gato de pelagem longa, still, fundo neutro | Quadrada | 1000px | Clara |
| `galeria-4.webp` | Cachorro de porte grande, still, fundo neutro | Quadrada | 1000px | Clara |
| `galeria-5.webp` | Gato de pelagem curta, still, fundo neutro | Quadrada | 1000px | Clara |
| `galeria-6.webp` | Cachorro filhote, still, fundo neutro | Quadrada | 1000px | Clara |

---

## Resumo — slots por skin

| Skin | Total de slots |
|---|---|
| `barbearia-editorial` | 7 |
| `barbearia2-sul` | 9 |
| `barbearia-brasileira` | 7 |
| `tatuagem-editorial` | 10 |
| `tatuagem-pigmento-vivo` | 8 |
| `lancheria-chapa-burger` | 20 |
| `imobiliaria-curada` | 13 |
| `multimarcas-vortice` | 11 |
| `petshop-focinho-feliz` | 15 |
| **Total geral** | **100** |

---

## Slots reaproveitáveis entre skins

Skins do mesmo nicho compartilham o propósito de alguns slots — a mesma foto (entregue em cor) pode abastecer as duas, já que cada skin aplica seu próprio tratamento CSS por cima (ver seções acima):

| Slots | Skins | Por quê dá pra reaproveitar |
|---|---|---|
| `equipe-1`, `equipe-2` | `barbearia-editorial` ↔ `barbearia2-sul` | Ambas pedem retrato de barbeiro em ambiente de trabalho, sem rosto identificável, proporção próxima (3:4). Nenhuma das duas aplica filtro nestes slots. |
| `portfolio-1` … `portfolio-8` | `tatuagem-editorial` ↔ `tatuagem-pigmento-vivo` | Ambas pedem foto de tatuagem finalizada na pele, close, sem rosto no quadro, proporção retrato próxima (4:5/3:4). A editorial converte tudo pra P&B de alto contraste (`grayscale(100%) contrast(1.25) brightness(0.75)`); a Pigmento Vivo mostra a cor original sem tratamento — a mesma foto colorida e bem exposta funciona nas duas (a editorial "apaga" a cor sozinha). |

Fora esses dois pares (mesmo nicho, mesma pose/objeto), os demais slots de mesmo nome entre skins diferentes (ex.: `hero` em barbearia/tatuagem/lancheria/imobiliária/petshop) **não são intercambiáveis** — o assunto muda por completo de nicho para nicho (ambiente de barbearia ≠ estúdio de tatuagem ≠ fachada de imóvel ≠ pet).

---

## Prompts de geração de imagem, por slot

Um prompt autocontido por slot, em português, pronto para uso em uma ferramenta de geração de imagem — sem citar marca ou pessoa real, respeitando as regras gerais do topo deste documento.

### Barbearia Editorial (`barbearia-editorial`)

- **`hero`** — Interior de uma barbearia vintage-premium, cadeiras de barbeiro em couro escuro alinhadas diante de espelhos emoldurados, madeira escura e detalhes dourados, ambiente vazio sem pessoas. Enquadramento amplo em ângulo levemente baixo, câmera na altura do peito. Iluminação quente e pontual (lâmpadas incandescentes), sombras profundas. Paleta de marrons escuros, couro e toques dourados; tonalidade geral escura e aconchegante.
- **`agendamento-rapido`** — Barbeiro em avental de couro cortando o cabelo de um cliente sentado na cadeira, visto de lado, o rosto do cliente fora de foco/fora do quadro. Enquadramento médio, plano fechado nas mãos e na tesoura em ação. Luz quente lateral, típica de barbearia. Paleta de marrons e dourado, tonalidade escura.
- **`servicos`** — Navalha reta, tesoura de aço e pente de madeira apoiados sobre uma bancada de couro gasto. Enquadramento em still life, close extremo, câmera quase no nível da bancada. Luz lateral dura, criando reflexos metálicos e sombras longas. Paleta de couro marrom e aço escovado, tonalidade escura.
- **`equipe-1`** — Barbeiro visto de perfil, atenção nas mãos e no ombro, rosto propositalmente fora de foco ou cortado do quadro, vestindo avental de trabalho. Enquadramento retrato, plano médio. Luz de estúdio quente e direcional. Paleta terrosa, tonalidade média a escura.
- **`equipe-2`** — Barbeiro fotografado de costas, ajustando uma máquina de corte na bancada, sem mostrar o rosto. Enquadramento retrato, plano médio. Luz quente lateral. Paleta terrosa, tonalidade média a escura.
- **`equipe-3`** — Close nas mãos de um barbeiro segurando pente e tesoura em posição de trabalho, sem rosto no quadro. Enquadramento retrato, plano fechado. Luz de estúdio quente. Paleta terrosa, tonalidade média a escura.
- **`mapa`** — Textura estilizada de um mapa urbano genérico, traçado de ruas sem nomes legíveis, aparência de papel antigo. Enquadramento frontal, plano fechado em uma área do mapa. Luz difusa, uniforme. Paleta sépia/marrom, tonalidade escura.

### Barbearia Sul (`barbearia2-sul`)

- **`hero`** — Máquina de corte acertando um degradê na nuca de um cliente jovem, visto de costas, com a mão do barbeiro entrando pela esquerda, sem rosto no quadro. Enquadramento quadrado, cabeça à direita do centro e sobra em cima. Luz de barbearia, com o fundo desfocado e mais escuro. Cor natural, bom contraste.
- **`galeria-1`** — Taper recém-feito na nuca, cabelo com textura em cima, cliente de costas em três quartos, sem rosto reconhecível. Retrato 4:5, fundo liso e claro. Luz suave, cor natural.
- **`galeria-2`** — Topo médio com textura feita na tesoura, cabeça vista de trás e um pouco de cima, corte inteiro no quadro e bem iluminado. Retrato 4:5, fundo claro. Luz natural de janela, sem sombra pesada.
- **`galeria-3`** — Barba recém-alinhada vista de perfil, do nariz para baixo, com o contorno da bochecha e do pescoço nítido. Retrato 4:5, fundo claro. Luz lateral suave, cor natural.
- **`galeria-4`** — Degradê alto visto de lado, da têmpora à nuca, com a orelha no terço central e sem rosto. Retrato 4:5, fundo desfocado. Luz suave e direcional.
- **`galeria-5`** — Duas riscas finas raspadas na lateral do cabelo, com o barbeiro ainda fazendo o acabamento. Retrato 4:5. Luz direcional que marque a linha, cor natural.
- **`equipe-1`** — Barbeiro com tesoura e pente em ação, do peito para baixo ou de costas, roupa atual e sem avental antigo. Retrato 3:4, plano médio, luz clara da barbearia ao fundo.
- **`equipe-2`** — Barbeiro passando a máquina na lateral de um cliente, visto por cima do ombro, sem rosto reconhecível. Retrato 3:4, plano médio, luz clara.
- **`casa`** — Interior de uma barbearia de bairro atual, com duas cadeiras e espelhos, luz do dia entrando, sem pessoas nem letreiro. Horizontal 4:3 com sobra dos lados, porque também é cortada em pé.

### Tatuagem Editorial Sombria (`tatuagem-editorial`)

- **`hero`** — Estúdio de tatuagem em penumbra, maca profissional de couro preto e luminária articulada de trabalho, ambiente vazio sem pessoas. Enquadramento amplo, câmera ao nível dos olhos. Luz pontual e dramática vinda de um único ponto, sombras profundas ao redor. Paleta de pretos e cinzas-carvão com um leve toque de vermelho escuro; tonalidade muito escura.
- **`sobre`** — Mãos de um tatuador segurando a máquina de tatuar em posição de trabalho sobre um antebraço, close, sem rosto no quadro. Enquadramento retrato fechado. Luz dramática lateral, alto contraste. Paleta escura, evitando áreas estouradas de luz.
- **`portfolio-1`** — Tatuagem blackwork geométrica em um antebraço, foto de estúdio, close na pele. Enquadramento retrato fechado. Luz direcional suave, boa faixa tonal, sem estourar os brancos. Paleta neutra sobre pele.
- **`portfolio-2`** — Tatuagem de realismo dark na lateral do tronco, close na pele, sem rosto no quadro. Enquadramento retrato fechado. Luz direcional suave e uniforme.
- **`portfolio-3`** — Tatuagem de iconografia detalhada na panturrilha, close na pele. Enquadramento retrato fechado. Luz suave e uniforme, boa faixa tonal.
- **`portfolio-4`** — Fechamento blackwork de braço inteiro, ângulo lateral, close na pele, sem rosto no quadro. Enquadramento retrato. Luz direcional suave.
- **`portfolio-5`** — Tatuagem dotwork ornamental nas costas, close na pele. Enquadramento retrato fechado. Luz uniforme e suave.
- **`portfolio-6`** — Tatuagem de linework fino no peito, close na pele, sem rosto no quadro. Enquadramento retrato. Luz suave e direcional.
- **`portfolio-7`** — Fechamento de realismo dark na perna, close na pele. Enquadramento retrato. Luz uniforme, boa faixa tonal.
- **`portfolio-8`** — Tatuagem blackwork pequena no dorso da mão, close extremo. Enquadramento retrato fechado. Luz suave e direcional.

### Tatuagem Pigmento Vivo (`tatuagem-pigmento-vivo`)

- **`portfolio-1`** — Tatuagem estilo aquarela, cores vibrantes escorrendo com bordas soltas, no antebraço, close na pele, fundo neutro claro. Enquadramento retrato. Luz suave e uniforme, sem sombras duras. Paleta viva e colorida, tonalidade geral clara.
- **`portfolio-2`** — Tatuagem neo-tradicional de traço firme e cor saturada no braço, close na pele. Enquadramento retrato. Luz suave e uniforme. Paleta viva, tonalidade clara.
- **`portfolio-3`** — Tatuagem fineline botânica delicada, linhas finas de flores e folhas, close na pele. Enquadramento retrato. Luz suave e uniforme. Paleta clara e discreta.
- **`portfolio-4`** — Tatuagem old school (âncora ou andorinha) com contorno grosso e cores clássicas, close na pele. Enquadramento retrato. Luz suave e uniforme. Paleta viva, tonalidade clara.
- **`portfolio-5`** — Tatuagem blackwork de traço fino sobre fundo de pele claro, close, sem rosto no quadro. Enquadramento retrato. Luz suave e uniforme. Tonalidade clara.
- **`portfolio-6`** — Tatuagem aquarela abstrata com respingos de cor, close na pele. Enquadramento retrato. Luz suave e uniforme. Paleta viva, tonalidade clara.
- **`portfolio-7`** — Tatuagem neo-tradicional em outra parte do corpo, cores saturadas, close na pele. Enquadramento retrato. Luz suave e uniforme. Paleta viva, tonalidade clara.
- **`portfolio-8`** — Tatuagem fineline pequena e minimalista, close extremo na pele. Enquadramento retrato fechado. Luz suave e uniforme. Tonalidade clara.

### Lancheria Chapa Burger (`lancheria-chapa-burger`)

- **`hero`** — Interior de uma hamburgueria artesanal em luz baixa, chapa de cozinha quente ao fundo desfocada, sem pessoas nem placas visíveis. Enquadramento amplo, câmera na altura do balcão. Luz quente e pontual, ambiente meio escuro. Paleta de marrons escuros com brilhos alaranjados.
- **`prato-vazio`** — Prato branco redondo vazio, fotografado de cima, isolado sobre fundo neutro claro, sem qualquer marca. Enquadramento centralizado, plano fechado. Luz difusa e uniforme. Tonalidade clara e neutra.
- **`lanche-1`** — Hambúrguer artesanal clássico com queijo derretido, isolado sobre fundo neutro liso, vista em três quartos. Enquadramento centralizado, close médio. Luz de estúdio suave, realçando textura e vapor. Paleta quente e apetitosa, tonalidade clara.
- **`lanche-2`** — Hambúrguer com bacon crocante e cheddar cremoso, isolado sobre fundo neutro liso, vista em três quartos. Enquadramento centralizado. Luz de estúdio suave. Paleta quente, tonalidade clara.
- **`lanche-3`** — Hambúrguer com onion rings crocantes por cima, isolado sobre fundo neutro liso. Enquadramento centralizado. Luz de estúdio suave. Paleta quente, tonalidade clara.
- **`lanche-4`** — Hambúrguer tradicional com alface, tomate e maionese, isolado sobre fundo neutro liso. Enquadramento centralizado. Luz de estúdio suave. Paleta quente, tonalidade clara.
- **`lanche-5`** — Sanduíche de frango empanado bem crocante, isolado sobre fundo neutro liso. Enquadramento centralizado. Luz de estúdio suave. Paleta quente, tonalidade clara.
- **`lanche-6`** — Hambúrguer vegetariano com rúcula fresca, isolado sobre fundo neutro liso. Enquadramento centralizado. Luz de estúdio suave. Paleta quente, tonalidade clara.
- **`bebida-1`** — Milkshake em copo alto com chantilly, isolado sobre fundo neutro ou transparente. Enquadramento centralizado, plano fechado. Luz de estúdio suave. Paleta vívida, tonalidade clara.
- **`bebida-2`** — Suco natural colorido em copo alto, isolado sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`bebida-3`** — Copo de refrigerante cola com gelo, isolado sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`bebida-4`** — Copo de refrigerante guaraná com gelo, isolado sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`bebida-5`** — Copo d'água com gelo e rodela de limão, isolado sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`acompanhamento-1`** — Porção grande de batata frita crocante, isolada sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Paleta dourada, tonalidade clara.
- **`acompanhamento-2`** — Porção de onion rings empilhados, isolada sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`acompanhamento-3`** — Porção de nuggets crocantes, isolada sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`acompanhamento-4`** — Porção pequena de batata frita, isolada sobre fundo neutro ou transparente. Enquadramento centralizado. Luz de estúdio suave. Tonalidade clara.
- **`flutuante-bacon`** — Tira de bacon crocante recortada, sem fundo (fundo transparente), levemente inclinada. Enquadramento centralizado, plano fechado tipo still de produto. Luz de estúdio suave e direcional. Tonalidade clara e vívida.
- **`flutuante-queijo`** — Fatia triangular de queijo derretendo, recortada, sem fundo (fundo transparente). Enquadramento centralizado, still de produto. Luz de estúdio suave. Tonalidade clara e vívida.
- **`flutuante-bebida`** — Copo de bebida gelada com gotas de condensação, recortado, sem fundo (fundo transparente). Enquadramento centralizado, still de produto. Luz de estúdio suave. Tonalidade clara e vívida.

### Imobiliária Curada (`imobiliaria-curada`)

- **`hero`** — Frente de uma casa comum e bem cuidada, de cidade média, com jardim e garagem, sem número, placa ou identificação. Casa inteira no quadro, com sobra de céu e de chão, porque é cortada em faixa e em pé. Luz clara de dia. Cor natural.
- **`imovel-1`** — Casa térrea com piscina e varanda, vista do quintal. Horizontal 5:3, casa inteira. Cor natural.
- **`imovel-2`** — Prédio residencial baixo com sacadas, visto da calçada, sem nome nem número. Retrato 7:10, prédio inteiro. Luz de dia. Cor natural.
- **`imovel-3`** — Studio pequeno com mezanino, janelas grandes e luz natural, sem marca visível. Enquadramento amplo. Cor natural.
- **`imovel-4`** — Sala de apartamento reformado, piso de taco, janela grande, sem escada nem mezanino. Enquadramento amplo. Luz natural.
- **`imovel-5`** — Frente de casa grande com jardim, diferente da de `hero`. Horizontal 4:3, casa inteira. Luz de dia. Cor natural.
- **`bairro-1`** — Rua residencial arborizada e clássica, calçada larga, sem placas de nome de rua legíveis. Enquadramento de rua, câmera na altura dos olhos. Luz de dia suave e difusa. Tonalidade clara.
- **`bairro-2`** — Viela estreita e charmosa com fachadas coloridas genéricas e um pequeno ateliê, sem letreiros legíveis. Enquadramento de rua. Luz de dia suave. Tonalidade clara.
- **`bairro-3`** — Esquina de bairro movimentado, mesas de café na calçada, árvores, sem nomes de estabelecimentos legíveis. Enquadramento de rua. Luz de dia suave. Tonalidade clara.
- **`bairro-4`** — Rua residencial calma e arborizada perto de um parque, poucas pessoas ao fundo, irreconhecíveis. Enquadramento de rua. Luz de dia suave. Tonalidade clara.
- **`bairro-5`** — Varanda ou quintal de casa de frente para muito verde, sem pessoas. Retrato 7:10. Luz de dia.
- **`depoimento-1`** — Mãos segurando um molho de chaves, close, sem rosto no quadro. Quadrada. Luz natural suave.
- **`anunciar`** — Entrega de chaves entre duas pessoas na porta de uma casa, só as mãos no quadro. Retrato ou quadrada, 1200 px ou mais, assunto no centro. Luz natural suave.

### Multimarcas Vórtice (`multimarcas-vortice`)

- **`hero`** — Showroom de concessionária de seminovos vazio, carros alinhados sob luz de estúdio, sem pessoas nem placas ou logotipos legíveis. Enquadramento amplo, câmera na altura dos olhos. Luz uniforme de estúdio. Paleta clara e neutra (harmoniza com o fundo #F5F0E6).
- **`destaque`** — Veículo isolado em estúdio fotográfico, ângulo três quartos frontal, fundo neutro, enquadramento mais fechado que os do estoque — é o carro "da semana". Luz de estúdio suave, leve reflexo na lataria. Tonalidade clara e neutra.
- **`carro-1`** — Hatch compacto em estúdio fotográfico, ângulo três quartos frontal, fundo neutro cinza-claro, placa do veículo desfocada/ilegível. Enquadramento médio. Luz de estúdio suave e uniforme, com leve reflexo na lataria. Tonalidade clara e neutra.
- **`carro-2`** — Hatch esportivo em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-3`** — Sedan executivo em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-4`** — Sedan híbrido em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-5`** — SUV médio em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-6`** — SUV compacto em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-7`** — Picape robusta em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-8`** — Picape de trabalho em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave. Tonalidade clara e neutra.
- **`carro-9`** — Cupê esportivo premium em estúdio fotográfico, ângulo três quartos frontal, fundo neutro. Enquadramento médio. Luz de estúdio suave, leve reflexo na lataria. Tonalidade clara e neutra.

### Petshop Focinho Feliz (`petshop-focinho-feliz`)

- **`hero`** — Cão de porte médio recém-banhado, pelagem limpa e fofa, sentado e com expressão alegre, still fotográfico sobre fundo neutro claro, sem tutor no quadro. Enquadramento centralizado, plano médio. Luz suave e difusa, tipo estúdio. Paleta pastel, tonalidade clara.
- **`servico-1`** — Cão sendo enxaguado com carinho numa banheira de petshop, espuma de shampoo, sem rosto de tutor ou profissional no quadro. Enquadramento médio. Luz suave e difusa. Tonalidade clara.
- **`servico-2`** — Pet recebendo escovação e hidratação, produtos de spa ao redor, still. Enquadramento médio. Luz suave e difusa. Tonalidade clara.
- **`servico-3`** — Cães brincando juntos em um espaço de day care amplo e colorido. Enquadramento médio-amplo. Luz suave e difusa. Tonalidade clara.
- **`servico-4`** — Pet acomodado com cinto de segurança dentro de um veículo de transporte pet. Enquadramento médio. Luz suave e difusa. Tonalidade clara.
- **`equipe-1`** — Mãos de uma tosadora penteando cuidadosamente o pelo de um cão, close, sem rosto no quadro. Enquadramento fechado. Luz suave e difusa. Tonalidade clara.
- **`equipe-2`** — Groomer visto de costas, segurando uma tesoura de tosa perto de um cão, sem rosto no quadro. Enquadramento médio, de costas. Luz suave e difusa. Tonalidade clara.
- **`equipe-3`** — Mãos de uma veterinária examinando gentilmente a pata de um pet, close, sem rosto no quadro. Enquadramento fechado. Luz suave e difusa. Tonalidade clara.
- **`equipe-4`** — Recreador visto de costas brincando com um cão em um pátio externo, sem rosto no quadro. Enquadramento médio, de costas. Luz natural suave. Tonalidade clara.
- **`galeria-1`** — Cachorro pequeno de pelagem clara e curta, still fotográfico sorridente, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.
- **`galeria-2`** — Cachorro de porte médio, still fotográfico, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.
- **`galeria-3`** — Gato de pelagem longa, still fotográfico, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.
- **`galeria-4`** — Cachorro de porte grande, still fotográfico, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.
- **`galeria-5`** — Gato de pelagem curta, still fotográfico, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.
- **`galeria-6`** — Cachorro filhote, still fotográfico, fundo neutro. Enquadramento centralizado. Luz suave e difusa. Tonalidade clara.

### Advocacia Acervo (`advocacia-acervo`)

Os dois slots já nascem com gravura própria da skin (nos modos "foto" e "gráfico"); a foto é opcional e entra emoldurada, igual nas quatro variantes.

- **`hero`** — Escrivaninha de escritório com livros encadernados e documentos sem texto legível, sem pessoas. Enquadramento vertical. Luz natural lateral. Sem brasão, selo ou símbolo de entidade.
- **`escritorio`** — Sala de reunião vazia com estante de livros ao fundo, lombadas ilegíveis. Enquadramento médio. Luz natural suave. Sem brasão, selo ou símbolo de entidade.

### Estética Estúdio Nove (`estetica-estudio-nove`)

Dez slots já nascem com foto de produto do material bruto (fundo transparente, a mesma nas quatro variantes). Faltam os dois retratos; enquanto isso, a skin desenha um jaleco e um avental.

- **`equipe-1`** — Profissional de estética de pele e corpo no local de atendimento, jaleco claro, da cintura para cima. Enquadramento vertical 4:5. Luz natural lateral. Sem crachá, logotipo ou texto legível.
- **`equipe-2`** — Profissional de unhas na bancada, avental, mãos visíveis em atendimento. Enquadramento vertical 4:5. Luz natural lateral. Sem crachá, logotipo ou texto legível.

### Automotiva Reflexo (`automotiva-reflexo`)

Os quatro slots já nascem com arte SVG própria em cada variante, igual nos modos "foto" e "gráfico". Foto do operador entra na mesma célula, em `object-fit: cover`; na `gota`, `pintura`, `roda` e `interior` viram círculo, então o assunto precisa estar no centro.

- **`hero`** — Carro inteiro, de frente ou em três quartos, limpo e sem placa legível. Enquadramento horizontal com folga nas laterais (a `faixa` e a `gota` recortam para vertical). Luz de estúdio ou box.
- **`pintura`** — Detalhe de capô ou porta com reflexo nítido de luminária. Enquadramento fechado, sem marca aparente.
- **`roda`** — Roda limpa de frente, com disco à mostra. Enquadramento centralizado, sem logotipo legível no cubo.
- **`interior`** — Volante e painel, ou banco de couro. Enquadramento centralizado, luz suave, sem pessoas.
