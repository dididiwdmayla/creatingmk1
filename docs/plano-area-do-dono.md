# Plano: a área do dono ("Site" no painel da apresentação)

Ponto de retomada da sessão. Parte de `docs/plano-simulacao.md`; onde os dois
divergem, vale este. Desenho geral em "Modo Apresentação" no ARCHITECTURE.md.

## Andamento

- [x] Item 1: "Site" vira aba do painel
- [x] Item 2: trocar foto
- [x] Item 3: adicionar algo novo
- [x] Item 4: o que muda por ramo
- [x] Item 5: "O que você mudou" e a linha do resumo
- [ ] Verificação: tsc, eslint, vitest, dois navegadores por ramo, casos que quebram
- [ ] ARCHITECTURE.md e PR para `claude/radar-architecture-setup-49czui`

Cada item é um commit com push na branch de trabalho. O merge não é daqui.

## O que não muda

A demo nunca é escrita: tudo mora no estado da sessão e some com ela. Foto só se
lê com o segredo. Ramo por assunto não vê preço, promoção nem desconto.

## Decisões

1. **Seis abas.** Cabem em 360 px (58 px cada, letra de 12 px). Nada foi juntado;
   "Meu site" saiu de Ajustes, e o resumo ficou lá.
2. **Miniatura e "Ver como o cliente vê".** A miniatura é um cartão com a foto de
   abertura, o nome e o aviso no ar, e não um site encolhido: um segundo site
   vivo pesaria no celular do dono. O botão abre o site de verdade em tela cheia.
   Com um celular só, volta ao site. Com dois, a página da demo aceita o segredo do
   PAINEL só com `&ver=1`, e aí a camada apenas mostra: não abre folha nenhuma. O
   segredo do cliente continua fora do painel.
3. **Declaração por skin** em `src/lib/simulacao/trabalhos.ts`: que slots são
   trabalho do dono, com que lista de texto cada grupo anda, e onde entra o item
   novo. Ao abrir a sessão, `config.site` recebe só o que ESTA demo mostra (seção
   oculta e slot que a variante não usa ficam de fora).
4. **Proporção de cada espaço** medida na página real em 390 px, por skin,
   variante e slot (`src/lib/simulacao/proporcoes.json`, gerado por
   `scripts/medir-proporcoes.mjs`). Skin nova sem medida usa a reserva.
5. **Item novo tem índice fixo.** Agenda, pedido e proposta guardam o índice do
   item; por isso o novo entra no FIM da lista da sessão e é MOSTRADO primeiro
   (`itensNaOrdem`). Removido, vira lápide: não aparece nem se escolhe, e quem já
   marcou continua com o nome certo.
6. **Quem desloca é o servidor, quem põe a foto é a camada.** `dadosComEdicoes`
   põe o novo no começo e empurra texto e foto juntos, no mesmo commit do React. A
   foto do dono só existe para quem tem o segredo: a camada baixa, decodifica e
   troca. O lugar de cada foto sai do que a página JÁ pintou, não do estado.
7. **Conta de arquivos própria** (12) para a área do site, separada das 20 da
   conversa. Cheia, sai a mais antiga que o site não usa mais.
8. **Um celular só:** as fotos do site ficam no `sessionStorage`, em texto, para
   sobreviver a recarregar. Sem espaço, valem até a aba recarregar.
9. **"Vendido" virou família.** O item guarda `vendido` (não se escolhe) e, se não
   for venda, a `marca` (alugado, indisponível hoje, acabou hoje). Nenhuma regra de
   agenda, pedido ou proposta precisou saber a diferença.
10. **Promoção, condição da semana e "baixou o preço"** são a mesma coisa: preço
    novo mais o antigo riscado. Só aceita valor menor.
11. **HEIC:** o campo pede JPG, PNG ou WebP, e o iPhone converte sozinho. O que
    ainda assim vier em HEIC e o aparelho não abrir é recusado com uma frase.
12. **Item sem preço em lista de preço não entra**, e onde a demo não mostra preço
    o campo não aparece.

13. **Itens 3, 4 e 5 num commit só.** O "Voltar" de cada linha usa os mesmos
    eventos das marcas e dos itens novos; separados, nenhum dos três funcionaria.
14. **Antes e depois é uma foto só**, composta no aparelho com os dois nomes
    escritos: cabe em qualquer cartão e conta como um arquivo.
15. **O resumo conta o que ele fez, não o que sobrou.** Desfazer devolve o site,
    e a linha continua: a contagem mora em `uso.dono`, uma vez por coisa.
16. **A faixa do alto mostra três linhas no máximo.** Mais que isso cobria o site.
17. **Skin que mostra fotos sem texto** (pet shop) declara `semTexto`: um nome só
    na lista faria sumir as outras cinco fotos.

## Fora, e por quê

- `lancheria-2`: sem "Fotos". O pacote refaz a árvore dela e os produtos não têm
  slot. "Novo item" entra nos acompanhamentos, sem foto.
- Barbeiro de folga: só com profissionais na aba Simulação da demo; as skins
  trazem especialidades no lugar de nomes.
