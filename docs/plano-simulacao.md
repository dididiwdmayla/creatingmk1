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
