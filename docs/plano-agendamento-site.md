# Plano: como o cliente agenda (site, WhatsApp ou os dois)

Ponto de retomada desta entrega. Cada item é commitado e enviado ao terminar; a lista de baixo diz onde parou.

## Andamento

- [x] 1. A escolha (campo, editor, Config, Apresentar)
- [x] 2. Cada botão faz o que diz (classe na origem)
- [x] 3. Os textos acompanham
- [x] 4. Na página pública
- [x] 5. A agenda à vista
- [x] 6. Na apresentação
- [x] 7. Regra da casa, ARCHITECTURE.md e manual
- [x] Verificação e PR

## Contrato

**Campo.** `LeadDemo.agendaPor?: "site" | "whatsapp" | "ambos"`, no topo da demo, ao lado de `composicao`. Vale para demo de lead e avulsa. Um módulo puro (`src/lib/demos/agendaPor.ts`) tem os valores, o padrão, a leitura e a marca dos botões.

| Onde | Sem o campo | Com o campo |
|---|---|---|
| Página pública | como sempre foi, byte a byte | o modo gravado |
| Apresentação | `ambos` | o modo gravado, ou o trocado ao vivo |
| Captura e prévia do link | como sempre foram | como sempre foram: o modo é ignorado |

**Gravação.** Corpo com o campo: é ele. Sem o campo: fica o que estava. Demo que nasce sem o campo: o padrão do Config (`ambos`, trocável pelo admin). É a mesma regra da composição, em `agendaPorNoSave`, e serve ficha, avulsa, lote e automação. Trocar de template não apaga a escolha: ela é do comércio, não da skin.

**Na página.** A skin recebe `agenda` (`SkinProps`), que só existe quando há modo a aplicar. Sem ele nenhum atributo sai no HTML, e é isso que mantém a demo publicada idêntica. `whatsapp` na página pública também não passa nada: é "como hoje".

**Marca.** `data-ag="agendar"` ou `data-ag="zap"`, posta na origem por `marcaDoBotao`. Em "Pelo site", uma regra de estilo esconde o que é `zap`.

**Qual ferramenta abre.** O primeiro módulo ligado que não é conversa, pagamento nem lembrete. Antes dele valem o formulário e o botão que pede algo com todas as letras ("Pedir orçamento"), como já era. A ordem dos módulos decide a ferramenta do site, nunca mais o canal.

**Um toque, na apresentação.**

| Modo | `agendar` | `zap` |
|---|---|---|
| Pelo site | ferramenta do site | não aparece |
| Pelo WhatsApp | conversa, ou o aplicativo se "WhatsApp de verdade" | idem |
| Os dois | ferramenta do site | conversa, ou o aplicativo |

Demo sem o módulo de conversa: o botão de WhatsApp cai na ferramenta do site, como hoje.

**Na página pública.** Só há camada em `site` e `ambos`, e só se houver contato (WhatsApp ou telefone). Ela não tem sessão, painel, pagamento nem conversa, e não grava nada. O último botão é o contato de verdade, com o resumo pronto.

O caminho do toque: um script inline segura só `a[data-ag="agendar"]`; `Entrada` (a única peça que vai no pacote de toda demo) busca quem recebe o toque; a folha vem quando a página fica ociosa ou no toque. Falhou a busca, o link segue para onde sempre foi. A folha é a mesma da apresentação com `ambientacao.saida`, que troca o último botão. Peças em `src/components/simulacao/publico/`, conta em `src/lib/simulacao/publico.ts` e mensagens em `mensagemPublica.ts`.

O sinal de interesse (`src/lib/demos/sinalAgenda.ts`) sai da folha como evento da janela e viaja no aviso que a visita já mandava. Só "abriu" ou "confirmou".

**Peso, medido com `node scripts/qa-agenda.mjs --so=peso --base=<cópia da branch padrão>`** (barbearia-editorial, comprimido): antes, 194,0 KB de JS e 369,7 KB no total; demo sem escolha, 195,3 e 371,0; pelo site, com a agenda à vista, 196,6 e 373,7. A folha são 107,9 KB, só quando a página já está ociosa ou no toque.

**Horário que se mostra ao público.** Só o real do lead ou o digitado na aba Simulação. O padrão do ramo é suposição: serve à apresentação, nunca a um cliente de verdade. Sem horário conhecido não há agenda à vista, e a folha pergunta o dia e o período sem dizer que há vaga. O editor avisa embaixo da escolha quando falta o contato ou o horário (`faltaParaAgendar`).

**A agenda à vista.** `lib/simulacao/aVista.ts` monta no servidor os três próximos dias com vaga e até seis horários; `components/demos/AgendaAVista.tsx` desenha; cada skin veste em `<skin>/aVista.ts`. Só nas oito skins com `agendaAVista: true`. Cada horário é um link com `data-ag-min`: com JavaScript abre a folha no dia e na hora, sem JavaScript abre o WhatsApp com a frase pronta. Passou ou foi tomado: `VistaEmDia` esconde o botão com `visibility`, e nada muda de lugar. Nas skins com carrinho, `SegueOPedido` põe o que já foi escolhido na mensagem de cada horário. Os horários nunca vão no pacote de JavaScript.

**Ao vivo.** A troca no painel do dono é um ajuste da sessão (`site/ajustar`), entra na assinatura da página, e a página se refaz pelo caminho que "Meu site" já usa. Trocar na janela Apresentar grava na demo e ajusta a sessão aberta. Vale também em ramo sem agenda (pedido, triagem).

**De onde veio.** Cada horário do painel leva o selo "pelo site", "pela conversa" ou "por você" (`origemDoHorario`): quem marcou pela conversa está em `modulos.conversa.agendamentos`. As duas portas escrevem na mesma lista, na mesma transação, e a segunda a chegar recebe `ocupado`.

**Textos.** A versão "site" de cada personalidade mora em `src/components/demos/<skin>/agenda.ts`, ao lado de `botoesZap`: só o que muda, por seção e por posição do item. É camada de exemplo, então vale para quem não editou. Em outro idioma, a demo traduzida guarda a tradução como texto escrito: a troca de modo não mexe nela, e o editor avisa ao lado do campo que ainda diz WhatsApp. A IA (sugestão e tradução) parte da versão em uso e recebe a instrução de não mandar escrever. O que não tem campo no editor (rótulos do petshop) acompanha o modo nos sete idiomas.

## Classe de cada botão

Regra: o botão flutuante, a linha "WhatsApp" do contato e o botão cujo texto padrão nomeia o WhatsApp **para conversar** são `zap`. O que nomeia o WhatsApp como jeito de **marcar** ("Reservar pelo WhatsApp") é `agendar`, e o texto dele muda. O resto é `agendar`.

A classe por personalidade está em `botoesZap`, ao lado dos textos do site de cada skin. Teste: `src/lib/demos/__tests__/agenda-botoes.test.tsx` renderiza as 13 skins em todas as personalidades e falha se um link de contato sair sem classe.

| Skin | `agendar` | `zap` |
|---|---|---|
| `barbearia-editorial` | hero, agendamento rápido, serviços, "Agendar" de cada serviço, equipe, agendamento, segundo botão do contato | flutuante |
| `barbearia2-sul` | hero, "Agendar" de cada serviço e de cada foto, barra do pedido, agendamento; na `lateral`, também o segundo botão do contato | flutuante, linha WhatsApp, segundo botão do contato (menos na `lateral`) |
| `barbearia-brasileira` | hero, agendamento rápido, link de cada serviço, serviços, equipe, dias da folhinha, agendamento; em `couro` e `folhinha`, também o segundo botão do contato | flutuante, linha WhatsApp, segundo botão do contato em `pente` e `degrade` |
| `tatuagem-editorial` | hero | flutuante, botão do contato |
| `tatuagem-pigmento-vivo` | menu, hero, os dois botões de agendar (o segundo abre o orçamento) | flutuante |
| `lancheria-chapa-burger` | topo, cada lanche, bebida e acompanhamento, botão do contato (menos na `balcao`) | flutuante, botão do contato na `balcao` |
| `lancheria-2` | o envio do carrinho | flutuante, linha do rodapé |
| `imobiliaria-curada` | "Quero visitar" de cada imóvel, cada bairro (os dois abrem a agenda de visitas) | flutuante, linha WhatsApp, "não achei o que procuro", anunciar, botão do contato |
| `multimarcas-vortice` | interesse em cada carro e no destaque, simulador, "Agendar visita" e "test drive" da `garagem`, segundo botão do hero em `patio` | flutuante, menu, avaliação do usado (link e formulário), segundo botão do hero em `vortice` e `campo`, botão do contato (menos na `garagem`) |
| `petshop-focinho-feliz` | hero, serviços, pedido, chamada final | flutuante, linha WhatsApp, botão do contato |
| `advocacia-acervo` | hero, botão do contato (menos no `acervo`) | flutuante, botão do contato no `acervo` |
| `estetica-estudio-nove` | hero, cada serviço, botão do contato na `toalha` | flutuante, botão do contato (menos na `toalha`) |
| `automotiva-reflexo` | hero, botão do contato na `prancha` | flutuante, botão do contato (menos na `prancha`) |

"Anunciar o imóvel", "não achei o que procuro" e "avaliar o usado" não têm ferramenta no site que os resolva. Viraram `zap` e passaram a dizer isso ("Anunciar pelo WhatsApp").

**O botão que diz qual ferramenta abre.** Num ramo com duas ferramentas, "Agendar consulta" não pode abrir a triagem só porque ela vem primeiro. `AgendaDaVariante.abre` diz, por slot, a ferramenta que o texto promete, e sai como `data-ag-abre`. Quem trocou a primeira ferramenta na aba Simulação decidiu por todos: aí a ordem dela vale, e `abre` não sai.

| Skin | Slot → ferramenta |
|---|---|
| `tatuagem-pigmento-vivo` (aquarela, boreal, meia-noite, terra) | `agendar.ctaSecundaria` “Pedir orçamento” → orcamento |
| `imobiliaria-curada` (busca) | `imoveis.ctaSecundaria` “Quero visitar” → agendamento; `bairros` → agendamento |
| `imobiliaria-curada` (catalogo) | `imoveis.ctaSecundaria` “Marcar visita” → agendamento; `bairros` → agendamento |
| `imobiliaria-curada` (preco) | `imoveis.ctaSecundaria` “Agendar visita” → agendamento; `bairros` → agendamento |
| `imobiliaria-curada` (lados) | `imoveis.ctaSecundaria` “Visitar” → agendamento; `bairros` → agendamento |
| `multimarcas-vortice` (vortice) | `simulador.cta` “Solicitar proposta” → proposta |
| `multimarcas-vortice` (patio) | `hero.ctaSecundaria` “Fazer uma proposta” → proposta; `simulador.cta` “Quero essa parcela” → proposta |
| `multimarcas-vortice` (garagem) | `hero.ctaSecundaria` “Agendar visita” → agendamento; `destaque.cta` “Agendar test drive” → agendamento; `contato.cta` “Agendar visita” → agendamento; `simulador.cta` “Pedir proposta” → proposta |
| `multimarcas-vortice` (campo) | `simulador.cta` “Pedir proposta” → proposta |
| `advocacia-acervo` (acervo) | `hero.cta` “Agendar uma consulta” → agendamento |
| `advocacia-acervo` (gabinete) | `hero.cta` “Agendar uma consulta” → agendamento; `contato.cta` “Marcar uma conversa” → agendamento |
| `advocacia-acervo` (beca) | `hero.cta` “Conversar sobre o caso” → triagem; `contato.cta` “Contar o assunto” → triagem |
| `advocacia-acervo` (cartorio) | `hero.cta` “Agendar consulta” → agendamento; `contato.cta` “Indicar o assunto” → triagem |
| `automotiva-reflexo` (farol) | `hero.cta` “Agendar avaliação” → agendamento |
| `automotiva-reflexo` (prancha) | `hero.cta` “Pedir orçamento” → orcamento; `contato.cta` “Pedir orçamento” → orcamento |
| `automotiva-reflexo` (faixa) | `hero.cta` “Marcar um horário” → agendamento |
| `automotiva-reflexo` (gota) | `hero.cta` “Agendar uma visita” → agendamento |
