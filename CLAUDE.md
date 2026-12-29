@AGENTS.md

# Clone de material bruto (`skins-raw/`)

Ao converter uma skin nova (ver "Padrão para adicionar uma nova skin" em ARCHITECTURE.md), o clone do site original **vai para fora da árvore deste repositório** (ex.: `~/skins-raw/<nicho>/`). Se precisar clonar dentro da árvore mesmo assim, rode `rm -rf skins-raw/<nicho>/.git` **imediatamente após o clone** — um `.git` aninhado sem essa limpeza vira gitlink (`mode 160000`) se for adicionado ao índice por engano, e gitlinks quebram merge/rebase de quem clonar este repo depois. `skins-raw/` está no `.gitignore` e **nunca é commitada**: o repositório original serve só como referência de leitura durante a conversão, não faz parte do histórico deste projeto.

# Skins: nenhum objeto desenhado em tamanho grande

Cadeira, frasco, pente, navalha, prateleira, mascote: nada disso em SVG, CSS ou canvas como peça da página. **Objeto do ramo aparece em foto.** Teste rápido: sem a cor, "isso é um desenho de quê?"; se a resposta for um objeto, está errado.

- **Pode**: ícone de interface até 32 px; textura de superfície (couro, tecido, papel, metal) no fundo de um bloco; forma geométrica, linha, bloco de cor, recorte de foto; letra em SVG quando é o nome do negócio.
- **Exceção aprovada**: as ferramentas da `rolo`, na `barbearia-editorial`, só nela.
- **Medição**: `node scripts/qa-visual.mjs --so=desenho` reprova `<svg>` sem `<text>` acima de 96 px na `barbearia-editorial` e em toda skin nova; nas anteriores à regra, só lista. Desenho em CSS ou canvas ela não vê: olhe a captura.

# Skins: toda skin nova ou refeita nasce com composição

Duas demos da mesma personalidade não podem parecer irmãs. A skin declara os **formatos** de cada seção e os **acabamentos** que aceita, e o motor monta uma combinação para cada comércio (ARCHITECTURE.md, "Composição das demos").

- **Quando a linguagem deixa**: um HTML só, com formatos que se misturam entre as personalidades.
- **Quando cada personalidade é uma folha própria**: formatos dentro dela, na mesma ideia. Nunca de uma para outra.
- **Como fazer**: `docs/receita-composicao.md`.
- **Medição**: `node scripts/qa-composicao.mjs --skin=<id>`, sem achado. E olhe as folhas (`--so=folhas`, e `--cinza` a 120 px: se não dá para distinguir dois formatos, são um só).
- Regra de composição fica presa a `data-cp-*`: demo publicada não muda. Prova: `node scripts/qa-identica.mjs --base=<árvore da branch padrão com build>`.

# Skins: todo botão de contato tem classe, e os textos têm duas versões

O cliente agenda pelo site, pelo WhatsApp ou pelos dois (`LeadDemo.agendaPor`; ARCHITECTURE.md, "Como o cliente agenda"). Toda skin nova ou refeita já nasce pronta para os três.

- **Botões**: todo link que leva ao contato recebe `{...marcaDoBotao(agenda, href, "secao.slot")}`. É de agendar, a não ser que o texto padrão mande **conversar** no WhatsApp: aí o slot entra em `botoesZap`. O botão flutuante e a linha "WhatsApp" do contato são sempre `"zap"`. Nunca adivinhe pelo texto.
- **Textos**: `src/components/demos/<skin>/agenda.ts` traz, por personalidade, a versão "site" do que fala em mensagem ou WhatsApp, no tom dela e dentro das `regrasTexto`. Não prometa que o horário já está marcado: na página pública quem confirma é o comércio.
- **Sem sobra**: em "Pelo site" os botões de WhatsApp somem. Nenhuma caixa vazia, linha ou espaço pode ficar no lugar.
- **Medição**: `npx vitest run src/lib/demos/__tests__/agenda-botoes.test.tsx src/lib/demos/__tests__/agenda-textos.test.ts` e `node scripts/qa-agenda.mjs --skin=<id>`, sem falha.

# Manual do Radar (`/manual`): em dia no mesmo PR

Todo PR que muda o que o usuário vê (tela, componente, editor, skin) atualiza o capítulo em `src/lib/manual/textos/` **e** acrescenta uma entrada no topo de `mudancas.ts`, no mesmo PR.

- Escreva para quem usa: o que muda no trabalho da pessoa, com o nome exato do botão. Frase curta.
- O repositório é público: nada de segredo, nome de variável, cliente, telefone ou estratégia de venda. O que é particular vai em "Combinados da equipe", na própria tela.
- Templates, personalidades, seções, abas, limites e itens do menu **não se escrevem à mão**: saem do código.
- **Medição**: `node scripts/manual-em-dia.mjs` (roda em todo PR) e o teste em `src/lib/manual/__tests__/`. Mudança que ninguém percebe passa com a linha `Manual: nada muda para quem usa` numa mensagem de commit.
