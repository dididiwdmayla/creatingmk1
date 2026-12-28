# Plano: fotos por personalidade e a `automotiva-reflexo` em foto

## 1. Uma foto por personalidade (recurso do projeto)

- `SkinVariante.imagensPadrao = { foto?: { slot: arquivo }, grafico?: { slot: arquivo } }`. `criarVariante` copia para o exemplo da variante, e o dado viaja com o `DemoData`.
- `baseImagemSlot` continua sendo a única função que responde "qual é a imagem padrão deste slot". Ganha um argumento **obrigatório**, a declaração: quem esquecer não compila.
- **A trava fica como está.** `exemplo.imagens` continua igual nas quatro (é a chave do contrato de slots, e é dela que skin sem declaração tira a foto). Afrouxar a trava deixaria cada variante apontar um arquivo solto, sem o modo "foto"/"gráfico" e sem ninguém conferir se os dois lados existem. Uma trava nova confere a declaração: só slot do contrato, todos os slots nas quatro, arquivo em `public/`.
- `imagensPadrao` é do template: `aplicarPatch` ignora se vier no patch e `montarPatch` nunca grava.

## 2. As fotos

- `public/demos/automotiva/foto/<variante>-<slot>.webp`.
- Três estados na folha: `arte` (modo gráfico, como era), `foto` (a nossa, fundida na página) e cliente (moldura comum). A troca feita pelo painel do dono é por fora do React: a folha a reconhece por `[data-ap-foto]`.
- Farol: abertura em preto puro, foto somada à página por `screen` (preto some em qualquer fundo). Prancha: plano no cinza da foto e borda que se desfaz. Faixa: a faixa da página sai do para-choque, com as frações e as cores medidas na foto. Gota: recorte de hoje.
- Com "Cor do site": Farol continua somando; Prancha mantém plano próprio, cinza, só atrás do carro; Faixa mantém as cores da foto na faixa; Gota não depende do fundo.

## 3. Limpeza

Alts, `SLOTS_SEM_FOTO`, `desenho.mjs`, miniaturas, `thumb.svg`, preços em 99/199/499/999.

## Decisões tomadas no caminho

- Foto padrão de outra variante, gravada por demo antiga, é tratada como template: não vira envio.
- Os textos alternativos descrevem a foto também no modo gráfico (o alt é do slot, não do modo).
- Prancha: a abertura em foto perde a moldura externa, e as cotas não têm número.
- Faixa: com cor do site, a faixa mantém as cores do carro.
- `proporcoes.json` passou a medir a moldura da foto do dono: abertura em 4:3 na `farol`, `prancha` e `faixa`.
- `faixa-hero` foi comprimida além das outras, e a `pintura` da `prancha` e da `faixa` baixa uma versão menor em tela 3x, para a chegada ficar em 150 KB.
- Troca da abertura pelo painel: em `farol`, `prancha` e `faixa` a caixa muda de tamanho. É a moldura comum pedida, e não a foto do cliente forçada no recorte da nossa.
- `thumb.svg` traz a foto da `farol` embutida, sem carro desenhado.
- Farol no computador: a largura da foto acompanha a altura da tela na razão de 1 para 1 (`* 1.6`). Mais que isso, a abertura passa da tela e o motor de capturas a reprova.
