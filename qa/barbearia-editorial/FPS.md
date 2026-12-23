# Portão de qualidade por CÉLULA (variante × modo de cor) — `barbearia-editorial`, efeito `grao`

A linha `nenhum` é a referência: a página sem efeito, na primeira variante. Modo que reprova é desabilitado SOZINHO (ver `SkinVariante.modosDeCorReprovados`) — a variante inteira nunca é.

# Portão de qualidade dos efeitos — celular 390×844 (dpr 2), CPU 4×, intensidade 3, rolando a página inteira

Mediana de 5 cargas independentes por célula; rolagem contínua a 1800 px/s até o fim da página (teto de 9000ms). Veredito: **45 fps** em TODO modo de cor — e só isso reprova. A superfície repintada é reportada junto e MARCADA (⚠) acima de **+40 Mpx/s** sobre a referência `nenhum`, sem reprovar.

## fps (mediana)

| variante | tema | fixa | transicao | iridescente | arco-iris |
|---|---|---|---|---|---|
| `nenhum` | 60.0 | 60.0 | 60.0 | 60.0 | 60.0 |
| `couro` | 60.0 | 60.0 | 60.0 | 60.0 | 60.0 |
| `vapor` | 56.2 | 55.9 | 56.6 | 57.0 | 57.0 |
| `pente` | 60.0 | 60.0 | 60.0 | 59.6 | 60.0 |
| `frasco` | 60.0 | 60.0 | 60.0 | 60.0 | 60.0 |

## superfície repintada (Mpx/s, rolando)

| variante | tema | fixa | transicao | iridescente | arco-iris |
|---|---|---|---|---|---|
| `nenhum` | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| `couro` | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| `vapor` | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| `pente` | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| `frasco` | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |

## veredito

Todas as células passam o piso de 45 fps.

**Limite da instrumentação:** LayerTree não retornou eventos de pintura nesta execução. Os zeros de Mpx/s não demonstram ausência de repintura. O veredito usa somente FPS durante rolagem ativa.

