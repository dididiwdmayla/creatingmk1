# Plano: como o cliente agenda (site, WhatsApp ou os dois)

Ponto de retomada desta entrega. Cada item é commitado e enviado ao terminar; a lista de baixo diz onde parou.

## Andamento

- [x] 1. A escolha (campo, editor, Config, Apresentar)
- [ ] 2. Cada botão faz o que diz (classe na origem)
- [ ] 3. Os textos acompanham
- [ ] 4. Na página pública
- [ ] 5. A agenda à vista
- [ ] 6. Na apresentação
- [ ] 7. Regra da casa, ARCHITECTURE.md e manual
- [ ] Verificação e PR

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

**Horário que se mostra ao público.** Só o real do lead ou o digitado na aba Simulação. O padrão do ramo é suposição: serve à apresentação, nunca a um cliente de verdade. Sem horário conhecido não há agenda à vista, e a folha pergunta o dia e o período sem dizer que há vaga.

**Ao vivo.** A troca no painel do dono é um ajuste da sessão (`site/ajustar`), entra na assinatura da página, e a página se refaz pelo caminho que "Meu site" já usa. Trocar na janela Apresentar grava na demo e ajusta a sessão aberta.

## Classe de cada botão

Regra: o botão flutuante, a linha "WhatsApp" do contato e o botão cujo texto padrão nomeia o WhatsApp **para conversar** são `zap`. O que nomeia o WhatsApp como jeito de **marcar** ("Reservar pelo WhatsApp") é `agendar`, e o texto dele muda. O resto é `agendar`.

A classe por personalidade está em `botoesZap`, ao lado dos textos do site de cada skin. Teste: `src/lib/demos/__tests__/agenda-botoes.test.tsx` renderiza as 13 skins em todas as personalidades e falha se um link de contato sair sem classe.

| Skin | `agendar` | `zap` |
|---|---|---|
