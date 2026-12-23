# MacroDroid: responder na apresentação

O celular do WhatsApp Business já avisa o Radar de cada mensagem que chega. Falta um passo: quando o Radar mandar uma resposta de volta, o celular responde sozinho, na própria notificação.

Você mexe em UMA macro, a que já existe e chama `/api/fila/mensagem-recebida`. O que está nela continua igual; os passos novos entram depois.

## Antes de começar

- O número deste celular precisa estar em **Configuração → WhatsApp das apresentações**, no seu usuário.
- Faça uma cópia da macro antes de mexer. Se algo der errado, volte para a cópia.

## O que o Radar devolve

Quase sempre, isto:

```
{"ok":true}
```

Só quando a mensagem é de uma apresentação aberta, vem também o texto da resposta:

```
{"ok":true,"responder":"Olá! Estes são os próximos horários livres: ..."}
```

Regra única: **tem `responder`, responda com ele. Não tem, não faça nada.**

## Passo a passo

1. **Guarde a resposta do envio.** Abra a ação que faz o envio para o Radar. Procure uma opção para salvar o que o servidor devolveu numa variável de texto. Dê o nome `resposta_radar`. Se houver uma opção de esperar o envio terminar antes de seguir, ligue.
2. **Leia o campo `responder`.** Procure uma ação que leia JSON e guarde o resultado em variável (costuma ficar junto das ações de variáveis, com "JSON" no nome). Entrada: `resposta_radar`. Se a ação criar um dicionário, o campo que interessa é o `responder`.
3. **Confira se veio algo.** Acrescente uma condição: só continue se `responder` existir e não estiver vazio. Se preferir algo mais simples, a condição pode ser "`resposta_radar` contém `"responder"`".
4. **Responda à notificação.** Dentro da condição, procure uma ação de notificação que **responda** (e não que crie ou apague notificação). Ela pode aparecer como responder notificação, ação da notificação ou interação com a notificação. Escolha:
   - a notificação: a mesma que disparou a macro;
   - o botão: Responder;
   - o texto: o valor de `responder`.
5. **Salve e teste** com a parte "Conferir" abaixo.

Use o leitor de JSON, e não um recorte de texto: a resposta tem quebras de linha, e no JSON elas chegam escritas como `\n`.

## Se o seu aparelho não tiver a ação de responder

Caminho reserva, como a fila de envio já faz: dentro da mesma condição, em vez do passo 4, abra a conversa com o texto pronto.

1. Uma ação de abrir site ou link, com este endereço:
   `https://wa.me/NUMERO?text=TEXTO`
   - `NUMERO`: quem mandou a mensagem, só os números, com o 55 na frente;
   - `TEXTO`: o valor de `responder`, com a opção de codificar para URL ligada.
2. Escolha o WhatsApp Business se o celular perguntar.
3. Espere um pouco a conversa abrir e toque em enviar, com a mesma ação que a macro da fila usa.
4. Volte para a tela inicial no fim. **A conversa não pode ficar aberta** (veja abaixo).

Este caminho é mais lento e precisa da tela ligada.

## Deixe a conversa fechada

Com a conversa aberta na tela, o WhatsApp costuma não criar notificação. Sem notificação, a macro não dispara e ninguém responde. Durante a apresentação:

- deixe o celular do Business na tela inicial, com a tela desligada ou em outro aplicativo;
- não abra a conversa para olhar: acompanhe pelo painel, que mostra tudo ao vivo;
- não silencie a conversa nem as notificações do WhatsApp Business.

Para responder você mesmo, toque em **Assumir** no painel e escreva no aplicativo. Depois, feche a conversa e toque em **Voltar ao automático**.

## Conferir

1. No Radar, abra uma demo, toque em **Apresentar**, escolha **WhatsApp de verdade** e toque em **Testar agora**. As etapas precisam ficar marcadas. Isso confere o Radar, não o celular.
2. Com **outro** celular, aponte para o QR do site, toque num botão de WhatsApp e envie a mensagem como veio, com o código no fim.
3. A resposta precisa chegar em poucos segundos, e a conversa precisa aparecer no painel.
4. Encerre a apresentação e mande outra mensagem do mesmo celular: ninguém pode responder.

## Se não funcionar

| O que acontece | Onde olhar |
|---|---|
| A mensagem não aparece no painel | A macro não disparou: conversa aberta, notificação silenciada ou bateria restringindo o MacroDroid. |
| Aparece no painel, mas o cliente não recebe | O passo 4: a notificação ou o botão escolhido não é o de responder. |
| O cliente recebe `{"ok":true...` ou `\n` no texto | O passo 2: está mandando a resposta inteira, ou recortando em vez de ler o JSON. |
| O automático responde a si mesmo | A macro está pegando a notificação da própria resposta. O Radar responde uma vez por `chave`; confira se a `chave` continua saindo da notificação original. |
| Parou depois de muitas mensagens | O limite é de 40 respostas por apresentação. Recomece do zero na tela Apresentar. |

O número de quem escreve não fica guardado no Radar, só um código que não dá para desfazer. As mensagens somem quando a apresentação é encerrada.
