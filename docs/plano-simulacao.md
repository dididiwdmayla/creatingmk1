# Modo Apresentação — parte 1 de 3 (base, agendamento, painel)

Ponto de retomada. Marque aqui o que fechou; em divergência, o código vence.

## Andamento

- [x] 1. Sessão: núcleo puro, segredos, repositório, rotas, proxy, cron
- [x] 2. Lado do cliente: `?ap=`, camada, interceptação, folha de agendamento
- [x] 3. Painel do dono, som, um celular só
- [x] 4. Editor (aba Simulação), botão Apresentar, QR
- [x] 5. Verificação com dois navegadores, todas as skins, fps e CLS
- [x] 6. Fechamento: branch padrão, ARCHITECTURE.md, PR (sem merge)

Linha de base antes de começar: 276 arquivos, 4043 testes, lint limpo.

## Desenho

```
src/lib/simulacao/            puro, roda no servidor e no navegador
  tipos.ts                    sessão, evento, estado, visão pública
  nucleo.ts                   aplicarEvento(estado, evento)
  modulos/                    registro de módulos (hoje só agendamento)
  agenda.ts                   dias, horários, ocupação de exemplo
  nichos.ts                   módulo principal e vocabulário por nicho
  itens.ts                    lista de itens da folha e o casamento com a mensagem
  config.ts                   campo `demo.simulacao`: padrão, validação
  aparencia.ts                paleta da folha com contraste garantido
  sincronia.ts                canal remoto (consulta, fila) e canal local
  servidor/                   segredos, repositório, sessão a partir da demo
src/components/simulacao/     camada, folha, painel, botão e janela Apresentar
src/app/demo/painel/[segredo] painel do dono (fora do login)
src/app/api/demo-apresentacao rota pública: GET consulta, POST evento
src/app/api/apresentacoes     rota com login: abrir e encerrar
```

## Decisões

1. **O documento é um por demo, reaproveitado.** O id sai de um hash da demo, e
   o segredo é `id + 128 bits aleatórios`. Isso dá três coisas sem índice nem
   varredura: ler custa um documento, começar outra encerra a anterior (os
   segredos dela deixam de bater), e a tela "Apresentar" reencontra a sessão
   aberta. Reabrir a tela mostra a mesma sessão; "Recomeçar do zero" cria outra.
2. **Nenhum texto livre viaja.** O evento leva índice do serviço, índice do
   profissional e horário. O nome "Cliente teste" é fixo na sessão. Não há como
   guardar dado pessoal real, nem texto a escapar vindo de fora.
3. **Presença** ("o outro celular está conectado") é gravada no máximo a cada
   10 s por aparelho, fora da transação do evento.
4. **Lead sem WhatsApp:** só na apresentação, o servidor troca o campo vazio por
   uma frase curta com um dígito ("Agende em 1 minuto"). As skins extraem os
   dígitos, montam o link, e a única que escreve o campo na página mostra a
   frase. Nada é gravado e nenhuma skin muda.
5. **Formulários abrem a folha no toque do botão**, sem exigir preenchimento:
   pedir nome e telefone na rua é justamente o que não pode.
6. **Vocabulário por nicho no mesmo módulo:** visita (imóveis, carros), retirada
   (lanches), consulta (advocacia), horário (demais).
7. **Fuso:** o do lead; na avulsa, o do aparelho de quem apresenta.
8. **Um celular só é local de ponta a ponta.** O segredo do cliente continua sem
   abrir o painel no servidor; o painel embutido roda sobre as regras puras e
   guarda o estado na aba.
9. **QR:** `uqr` (zero dependências, MIT), carregado só quando a tela abre.
10. **Sem CSS global nem Tailwind na camada:** um `<style>` próprio, com as
    cores, fontes e raios do tema. O HTML da demo comum não muda.
11. **Título no peso da skin.** O tema não declara peso; a família diz: sem
    serifa vai em 700, serifada de corte único em 400, sem negrito inventado
    pelo navegador.
12. **A configuração é fotografada ao abrir.** Editar a demo com uma aberta não
    muda as regras no meio; a janela avisa e "Recomeçar do zero" atualiza.
13. **Gerar em lote e automação** regravavam a demo inteira e apagariam o campo
    `simulacao`: passam a preservá-lo.

## Verificação (última rodada, build de produção)

| o quê | resultado |
|---|---|
| cliente → painel, 8 rodadas | pior 1317 ms |
| painel → cliente, 8 rodadas | pior 1573 ms |
| dois no mesmo horário | 4 de 4 com um ganhador; some da outra tela em 964 ms |
| painel sem rede | faixa aparece; confirmação chega 214 ms depois de a rede voltar |
| um celular, rede cortada | agenda e confirma sem nenhuma chamada |
| 24 variantes × 4 telas, 390 px | nada estoura, nada cortado, imagens olhadas |
| fps, CPU 4× | 60 com a camada e com a folha aberta |
| CLS | dentro de 0,1; a lista que se recolhe no toque é medida à parte |
| HTML da demo comum, antes × depois | 134 de 134 rotas iguais (48 variantes, lead e avulsa) |

---

# Modo Apresentação — parte 2 de 3 (mensagens, WhatsApp de verdade, pagamento, tempo)

## Andamento

- [x] 1. Aplicativo de mensagens com atendente automático
- [x] 2. WhatsApp de verdade
- [x] 3. Pagamento
- [x] 4. Lembrete e o dia seguinte
- [x] 5. Verificação (três navegadores, skins, 360/390/430, fps, CLS, 90 s)
- [x] 6. Fechamento: branch padrão, ARCHITECTURE.md, PR (sem merge)

Linha de base: 288 arquivos, 4315 testes, 42 s.

## Verificação (última rodada, build de produção)

| o quê | resultado |
|---|---|
| três celulares: site, conversa, agenda, sinal, lembrete | 29 s, com 1,5 s de pausa antes de cada toque |
| aprovado no cliente e no painel | 267 ms de diferença |
| WhatsApp, da mensagem ao `responder` | pior 15 ms, no servidor local |
| mensagens, dois lados, claro e escuro, 360/390/430, com teclado | nada coberto nem cortado, imagens olhadas |
| pagamento e painel, 24 variantes, 390 px | nada estoura, imagens olhadas |
| 100 mensagens, CPU 4× | 58 a 60 quadros por segundo; letra na tela em 21 ms |
| CLS, com a conversa | dentro de 0,1 |
| passos da parte 1 | todos passam |

O teclado foi simulado encolhendo a tela com o campo em foco. O de um aparelho
real, o microfone, a câmera e a macro do MacroDroid não foram testados aqui.

## Desenho

```
src/lib/simulacao/
  relogio.ts                  a hora da sessão (relógio real + avanço)
  falas/                      textos das partes novas, nas sete línguas
  atendente/                  entender (texto → intenção) e responder; puro
  modulos/conversa.ts         mensagens, atendente, assumir e devolver
  modulos/pagamento.ts        cobranças do sinal e do total
  modulos/tempo.ts            avanço do relógio, lembrete, dia seguinte
  modulos/ligacoes.ts         o que um módulo provoca no outro
  servidor/arquivos.ts        áudio e foto, fora do documento da sessão
  servidor/zap.ts             código, remetente e resposta do WhatsApp
src/components/simulacao/
  conversa/                   o aplicativo (identidade própria)
  pagamento/  tempo/          herdam a aparência do site
src/app/demo/pagar/[token]    página que o QR abre
```

## Decisões

1. **O que os botões abrem.** Link de WhatsApp do site abre a conversa, com a
   mensagem do link já escrita na barra; formulário continua abrindo a folha.
   Sem o módulo de conversa, tudo abre a folha, como na parte 1.
2. **O atendente roda dentro das regras puras**, no mesmo evento da mensagem:
   a resposta existe no servidor no instante em que ele recebe. A espera de
   0,6 a 1,5 s é de quem mostra, contada da primeira vez que a tela a viu, para
   relógio diferente entre celulares não importar.
3. **Agendar pela conversa chama a função da folha.** Um registro só, uma
   disputa só. Se o serviço não foi dito, os três horários vêm primeiro e a
   pergunta do serviço depois do toque: assumir o primeiro da lista erraria.
4. **Botão de resposta viaja como número da opção**, nunca como ação: o
   servidor só executa o que ele mesmo ofereceu.
5. **Sinais fora do diário de eventos.** Entregue = o outro celular confirmou o
   número de sequência na consulta; lido = confirmou com a conversa aberta.
   "Digitando" e "gravando" vão na consulta e valem 6 s. Nada disso gasta os
   400 eventos.
6. **Texto livre passa a viajar**, limpo e com 1000 caracteres, só no documento
   da sessão. A regra da parte 1 ("nenhum texto livre") vale para o resto.
7. **O cliente não manda a própria localização:** guardaria onde uma pessoa de
   verdade está. A localização é a do negócio, mandada por ele.
8. **Áudio e foto em documento próprio no Firestore** (até 200 KB), lidos com o
   segredo no cabeçalho, sem endereço público. Somem com a sessão.
9. **Terceiro celular sem terceiro segredo.** O endereço do QR é o id da sessão
   mais o id da cobrança, 80 bits sorteados no aparelho. Ele só abre aquela
   cobrança, e a rota dele não devolve conversa nem agenda.
10. **Pagamento desligado por padrão em imóveis e carros:** o preço ali é o do
    bem, e 30% de um apartamento como sinal de visita não faz sentido. Dá para
    ligar no editor. Advocacia não tem o módulo, nem ligando.
11. **Um dia antes** de um horário que é daqui a menos de 24 h não existe: o
    avanço vai para pouco antes dele, e o lembrete diz a hora certa.
12. **Convite de avaliação não aparece na advocacia:** a regra de texto dela
    proíbe citar avaliações do Google.
13. **WhatsApp de verdade: o código é o elo.** `cod-XXXX` e `rem-<hash>` na
    coleção `apresentacoesZap` só apontam para a sessão. O hash leva a chave do
    aparelho: sem ela, os celulares de um DDD seriam testados um a um. Contato
    salvo chega com o nome no lugar do número, e o hash é do nome.
14. **A apresentação é conferida antes de toda a fila**, inclusive do despacho
    de rascunhos de outros leads. Falhou ao conferir: segue o caminho de sempre.
    Falhou depois de reconhecer: silêncio, nunca o caminho de lead.
15. **Os 6 segundos do plano B** contam da mensagem que chegou e ficou sem
    resposta. Se ela nem chega, o Radar só sabe do toque no botão: o aviso sai
    20 s depois dele, porque ainda falta a pessoa apertar enviar.
16. **O eco não conversa sozinho:** a notificação da própria resposta, se
    disparar a macro, é reconhecida e ignorada.
17. **"Testar agora" não alcança o celular.** Ele percorre código, atendente e
    resposta numa cópia da sessão, sem gravar. O aparelho se confere mandando
    uma mensagem, como está em `docs/macrodroid-apresentacao.md`.
18. **O número é gravado pelo admin**, por integrante: a `/config` é só dele.
19. **O endereço de quem paga** é o id da apresentação mais o id da cobrança.
    Só anda aquela cobrança: não lê conversa nem agenda, e deixa de valer
    quando a cobrança é trocada ou a sessão acaba.
20. **Quem vê "Processando" conclui.** Primeiro a página que pagou; 1,2 s
    depois o celular do cliente; por último o painel. Fechar a página no meio
    não prende ninguém.
21. **"Pagar aqui" aparece também com dois celulares**, discreto, embaixo do
    QR: se o site estiver no celular do dono, ele não tem como fotografar a
    própria tela.
22. **Imóveis e carros vêm sem pagamento ligado.** O preço ali é o do bem, e
    30% dele não é sinal de visita. Dá para ligar no editor. Na advocacia não.
23. **No WhatsApp o sinal vai como link** da mesma página de demonstração.
24. **O relógio anda, os aparelhos não.** "Avançar no tempo" soma um avanço à
    hora de verdade, guardado na sessão. Agenda, cobrança e carimbo das
    mensagens usam a mesma conta; só a validade de 12 h usa a hora real.
25. **Horário a menos de um dia:** o lembrete sai uma hora antes, e o botão diz
    isso. Remarcou para longe, dá para lembrar de novo.
26. **O lembrete não sai pelo WhatsApp de verdade**, porque ali o sistema nunca
    começa conversa. O painel mostra o texto com botão de copiar.

---

# Modo Apresentação — parte 3 de 3 (um recurso por ramo, site ao vivo, resumo)

## Andamento

- [x] 1. Pedido (lanchonete)
- [x] 2. Módulos por ramo: proposta, triagem, orçamento com foto, mapa por nicho
- [x] 3. Meu site: mudar ao vivo
- [x] 4. Resumo final, rótulos em /config, ficha do lead
- [x] 5. Verificação (roteiro por ramo, 390 px claro e escuro, fps, CLS)
- [x] 6. Fechamento: branch padrão, ARCHITECTURE.md, PR (sem merge)

Linha de base: 299 arquivos, 4614 testes, 63 s; lint limpo.

## Desenho

```
src/lib/simulacao/
  modulos/pedido.ts       carrinho, cozinha, pausa
  modulos/proposta.ts     lances dos dois lados, um de cada vez
  modulos/triagem.ts      assunto, cidade, urgência
  modulos/orcamento.ts    porte, serviços, foto; valor e horário de volta
  modulos/site.ts         o que o dono mudou; comSite() aplica por cima
  resumo.ts               o que aconteceu, tirado do estado (tela e ficha)
  nichos.ts               o mapa único, com padrão para nicho desconhecido
src/components/simulacao/
  pedido/ proposta/ triagem/ orcamento/ site/ resumo/
```

## Decisões

1. **O primeiro módulo da lista é o que o botão do site abre.** Vale para
   qualquer botão de contato; se o botão cita um item, a folha já abre nele. Um
   botão que pede outra coisa com todas as letras ("Pedir orçamento") abre o
   módulo dela. Toda folha nova tem o caminho para a conversa.
2. **O pedido não é um agendamento.** Na lanchonete a agenda sai do padrão e o
   pagamento passa a aceitar um pedido como alvo, sempre pelo total.
3. **Cada toque da cozinha diz para onde vai** (`para`), e não "avance": dois
   toques seguidos, ou dois celulares, não pulam etapa.
4. **O carrinho da skin é lido do que ela já escreve na tela** no fechamento.
   Item que não existe na demo é ignorado. Nenhuma skin mudou.
5. **Negociação com vez.** Só responde quem recebeu o último valor, e a resposta
   diz a qual lance se refere: se o outro mudou no mesmo instante, a tela avisa
   em vez de aceitar um valor que a pessoa não viu.
6. **Edição ao vivo é uma camada (`comSite`) sobre os dados.** O servidor monta a
   página com ela, e o celular do cliente pede a mesma página de novo, em
   silêncio: o React troca só o texto que mudou. A demo nunca é escrita.
7. **Teto de 190 KB no estado**, conferido a cada evento dentro das regras: o
   evento que passaria é recusado. Com os campos de fora do estado, o documento
   fica abaixo de 200 KB.
8. **Toque = evento aceito.** É o que diz, no resumo e na ficha, o que chamou
   mais atenção. Não há contador à parte no aparelho.
9. **Orçamento aceito vira horário confirmado**, com o valor combinado: o sinal,
   o lembrete e a agenda da parte 1 e 2 seguem dali sem saber de onde veio.
10. **Dados vindos do celular são escolhas, não texto.** Triagem não tem campo
    para escrever o caso: num escritório de advocacia, nem de brincadeira a
    pessoa deve digitar um relato numa demonstração.
11. **`proibidos` manda sobre o editor.** Advocacia, psicologia e contabilidade
    não abrem pagamento, pedido, proposta nem orçamento mesmo ligados à mão, e
    nenhum preço chega à sessão.
12. **"Meu site" não é um módulo que se liga.** Entra em toda sessão e não aparece
    no editor. Guarda só a diferença para o original: desfazer é apagar a
    diferença, e o original congelado na abertura nunca muda.
13. **A página só se atualiza com a rede comprovada.** Sem ela o Next trocaria o
    pedido por um recarregamento inteiro, e o site sumiria na frente do cliente.
    Com um celular só e sem rede, folhas, faixa e atendente mudam na hora, e o
    texto da página espera a rede voltar.
14. **Com um celular só, a mudança vai em um cookie da própria página**, lido só
    com o segredo certo, porque nesse modo o servidor não guarda a sessão.
15. **"Vendido" é um carimbo por cima do cartão**, posto pela camada, sem código
    em cada skin. Item vendido recusa proposta e horário.
16. **As chaves das listas nas skins passaram do nome para a posição**, senão
    renomear refaria o cartão em vez de trocar o texto. A `lancheria-2` vem de um
    pacote gerado em outro repositório que refaz a árvore quando os dados mudam:
    não pisca, mas o carrinho aberto naquele instante recomeça vazio.
17. **O histórico fica fora do lead**, em `/apresentacoesHistorico/{hash}`: quando,
    por quem e toques por recurso. Entra ao encerrar, recomeçar ou vencer; a
    sessão em curso aparece na ficha sem esperar. Avulsa não tem ficha, não grava.
    Aberta e nunca tocada não conta como apresentação.
18. **Com um celular só, a ficha recebe apenas a contagem**, quando o celular é
    guardado e há rede. O que foi marcado ou escrito não sai do aparelho.
19. **"Valor simulado" soma o que ficou de pé.** No catálogo, visita não vale o
    preço do imóvel: só a proposta aceita entra. Sem preço na demo, a linha some.
20. **Sem rótulo definido em /config aparece "A combinar"**, e recurso que ninguém
    usou não aparece no resumo.

## Verificação (última rodada, build de produção)

- 304 arquivos, 4715 testes; lint, tipos e build limpos.
- Dois navegadores, um roteiro inteiro por ramo, nas 24 variantes (clara e escura
  de cada skin), em 390 px: `agenda`, `pedido`, `proposta`, `triagem`,
  `orcamento`, cada um terminando no resumo. Imagens abertas e olhadas.
- `site`: em toda skin o texto troca no lugar, sem piscar, com a rolagem parada e
  deslocamento abaixo de 0,1; "Desfazer tudo" volta ao original.
- `siteUm`, `radar`, e todos os passos das partes 1 e 2 de novo: `fluxo`,
  `disputa`, `sinal`, `um`, `inicio`, `skins`, `tres`, `zap`, `telas`,
  `mensagens`, `pagamento`, `pesada`, `cls`, `fps`.
