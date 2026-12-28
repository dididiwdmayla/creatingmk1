# Plano: o Radar para quem lê a tela (importação, status, equipe, salvar, manual)

Ponto de retomada da sessão. Não toca em skin nenhuma. O merge não é daqui.

## Andamento

- [x] Item 1: "Buscar detalhes" e o aviso "já é lead"
- [x] Item 2: status escrito na lista e busca por nome
- [x] Item 3: conversa da equipe
- [x] Item 4: estado de salvar e subir/descer seção
- [x] Item 5: `/manual`, teste de verbetes, script e workflow
- [x] Verificação (suíte, lint, tipos, build, capturas em 390, 768 e 1440)
- [x] ARCHITECTURE.md e PR para `claude/radar-architecture-setup-49czui`

Cada item é um commit com push.

## Decisões

1. **Importação em duas metades.** `linkMaps.ts` (puro: hosts, redirecionamento,
   nome e posição) e `googleMaps.ts` (cota, chamada e resposta). Entre as duas,
   `jaExiste.ts` procura nos leads e nas avulsas. Achou lead: responde 200 sem
   reservar cota. `forcar: true` pula a procura.
2. **Hosts são lista fechada**: `google.<país>`, com `www.` ou `maps.` na frente,
   mais `maps.app.goo.gl`, `goo.gl`, `g.co` e `share.google`. Conferida a cada
   redirecionamento.
3. **`google.com/share.google?q=<código>`** é degrau do redirecionamento: o `q`
   dali é código, não nome.
4. **Resposta crua do Google sai da tela em todas as rotas**, não só nesta: o
   detalhe fica no log do servidor.
5. **Colunas de 3 e 4.** A coluna do app tem 512 px no máximo, então 4 colunas no
   computador dão ~100 px úteis: o status vai para a segunda linha do card. No
   celular fica o símbolo, com a legenda.
6. **Equipe em coleção própria**, com um doc de estado (última mensagem, não lidas
   por pessoa, quem saiu). O número do menu lê esse doc, não a conversa toda.
   Mensagem de dois continua na coleção de sempre: nenhum código novo a lê.
7. **Estado de salvar numa faixa de altura fixa** sob o cabeçalho do editor. O erro
   comprido cresce por cima da prévia, sem empurrar nada.
8. **Manual**: o que o código sabe é lido do código; o texto escrito à mão mora em
   `src/lib/manual`. "Combinados" e "última visita" moram no banco.
9. **Manual no topo da tela**, não na barra de baixo: com nove itens, cada um teria
   43 px em 390 px.
10. **Novidade é por posição na lista**, não por data: duas entregas no mesmo dia
    não se confundem.
11. **Dois defeitos achados nas capturas, corrigidos aqui.** A animação de entrada da
    página segurava o `transform` e fazia toda janela se medir pela página comprida:
    no computador, "Nova demo avulsa" abria com o topo cortado. E o campo de escrever
    do Chat ficava atrás do menu para quem tem a faixa de metas.
