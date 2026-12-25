/**
 * Padrão inicial por skin, aprovado antes de virar código. O critério é
 * sempre o mesmo trio, na ordem em que uma conversa de prospecção anda:
 *
 *   1. IDENTIDADE  — o hero, a primeira impressão da marca (toda skin tem).
 *   2. OFERTA      — a seção que mostra o que o negócio vende.
 *   3. PROVA/FECHO — depoimento, galeria ou o passo que fecha a venda.
 *
 * Ficaram DE FORA as seções de passagem (`faixa` do petshop,
 * `marquee` da tatuagem) e as que só fazem sentido em movimento: um print
 * parado delas não diz nada a quem recebe.
 *
 * Isto é só o DEFAULT. O doc `/config/app` sobrescreve por skin, editável
 * em /interno/capturas sem deploy.
 *
 * Mora num `.mjs` para o laço de captura (scripts/capturas.mjs, que não
 * compila TypeScript) poder cair AQUI quando não houver Firestore para
 * responder /api/config — é o que mantém o motor exercitável sem banco,
 * pelo mesmo motivo que /interno/demo-qa existe.
 */
export const ANCORAS_PADRAO = /** @type {Record<string, string[]>} */ ({
  "automotiva-reflexo": ["hero", "servicos", "resultado"],
  "advocacia-acervo": ["hero", "areas", "metodo"],
  "estetica-estudio-nove": ["hero", "servicos", "unhas"],
  "lancheria-2": ["hero", "cardapio", "contato"],
  "barbearia-editorial": ["hero", "servicos", "equipe"],
  "barbearia2-sul": ["hero", "servicos", "galeria"],
  // `depoimentos` nasce vazia.
  "barbearia-brasileira": ["hero", "servicos", "agendamentoRapido"],
  // `depoimento` nasce vazia.
  "imobiliaria-curada": ["hero", "imoveis", "anunciar"],
  "lancheria-chapa-burger": ["hero", "cardapio", "contato"],
  // "estoque" saiu: o estoque de nove carros é a seção mais alta da página
  // no celular (o caso ruim da moldura de captura); "destaque" mostra um
  // carro só e lê melhor numa conversa (aprovado em
  // docs/plano-multimarcas.md §5/§9 item 6).
  "multimarcas-vortice": ["hero", "destaque", "simulador"],
  // `depoimentos` nasce vazio nesta skin; o pedido de horário é o passo que fecha.
  "petshop-focinho-feliz": ["hero", "servicos", "pedido"],
  "tatuagem-editorial": ["hero", "portfolio", "investimento"],
  // Sem "portfolio": é galeria rolável com altura calculada em JS,
  // recomputada a cada resize (chega a passar de 11000px no celular) —
  // nenhum congelamento de CSS a segura, e o motor reprova em vez de gerar
  // imagem errada (ver "Estado da última rodada" acima). "investimento" no
  // lugar dela.
  "tatuagem-pigmento-vivo": ["hero", "investimento", "estilos"],
});
