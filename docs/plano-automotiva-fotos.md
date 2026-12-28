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
