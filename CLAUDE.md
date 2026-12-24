@AGENTS.md

# Clone de material bruto (`skins-raw/`)

Ao converter uma skin nova (ver "Padrão para adicionar uma nova skin" em ARCHITECTURE.md), o clone do site original **vai para fora da árvore deste repositório** (ex.: `~/skins-raw/<nicho>/`). Se precisar clonar dentro da árvore mesmo assim, rode `rm -rf skins-raw/<nicho>/.git` **imediatamente após o clone** — um `.git` aninhado sem essa limpeza vira gitlink (`mode 160000`) se for adicionado ao índice por engano, e gitlinks quebram merge/rebase de quem clonar este repo depois. `skins-raw/` está no `.gitignore` e **nunca é commitada**: o repositório original serve só como referência de leitura durante a conversão, não faz parte do histórico deste projeto.

# Skins: nenhum objeto desenhado em tamanho grande

Cadeira, frasco, pente, navalha, prateleira, mascote: nada disso em SVG, CSS ou canvas como peça da página. **Objeto do ramo aparece em foto.** Teste rápido: sem a cor, "isso é um desenho de quê?"; se a resposta for um objeto, está errado.

- **Pode**: ícone de interface até 32 px; textura de superfície (couro, tecido, papel, metal) no fundo de um bloco; forma geométrica, linha, bloco de cor, recorte de foto; letra em SVG quando é o nome do negócio.
- **Exceção aprovada**: as ferramentas da `rolo`, na `barbearia-editorial`, só nela.
- **Medição**: `node scripts/qa-visual.mjs --so=desenho` reprova `<svg>` sem `<text>` acima de 96 px na `barbearia-editorial` e em toda skin nova; nas anteriores à regra, só lista. Desenho em CSS ou canvas ela não vê: olhe a captura.
