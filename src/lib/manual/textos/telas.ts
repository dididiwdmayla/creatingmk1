import type { Verbete } from "../tipos";

/**
 * O que cada tela faz, à mão. O nome da tela vem do menu; aqui vai o que o
 * código não sabe dizer: para que serve e o que cada botão causa.
 *
 * As chaves são as rotas do App Router. O teste reprova página sem verbete,
 * verbete sem página e botão com nome que não existe em `fontes`.
 */
export interface VerbeteTela extends Verbete {
  /** Só para tela fora do menu; no menu, o nome é o do item. */
  nome?: string;
  /** Âncora da tela no manual. */
  id: string;
  soAdmin?: true;
}

const APP = "src/app/(app)/";

export const TELAS: Record<string, VerbeteTela> = {
  "/hoje": {
    id: "tela-hoje",
    paraQue:
      "O começo do dia. Mostra os leads novos desde a sua última visita, quem está sem responder, as demos prontas que ninguém enviou e quem abriu a demo e não respondeu, com o aviso Testou o agendamento em quem mexeu na agenda.",
    acoes: [
      {
        nome: "WhatsApp",
        faz: "Abre a conversa com a mensagem pronta e registra que você contatou. O status não muda sozinho: marque na ficha.",
      },
      { nome: "Demo", faz: "Abre a demo do lead em outra aba." },
      { nome: "Ficha", faz: "Abre a ficha do lead." },
      {
        nome: "Contatar mesmo assim",
        faz: "Aparece quando outra pessoa da equipe já contatou o lead. Combine antes de confirmar.",
      },
    ],
    fontes: [`${APP}hoje/page.tsx`],
  },
  "/mundo": {
    id: "tela-mundo",
    paraQue:
      "Mostra em que países é uma boa hora para contatar agora, para o nicho escolhido.",
    acoes: [
      {
        nome: "Buscar mais em",
        faz: "Vem seguido do nome do país. Leva para Leads com o país e o nicho já preenchidos. Só gasta quando você tocar em Buscar lá.",
      },
    ],
    notas: [
      "Tocar num país com leads abre a lista dos que ainda não foram contatados. Tocar num país com buscar leva direto para a busca.",
    ],
    fontes: [`${APP}mundo/page.tsx`],
  },
  "/": {
    id: "tela-painel",
    paraQue:
      "Os números do mês: custo projetado, uso de cada cota, contatos, respostas e fechamentos. É só leitura.",
    acoes: [{ nome: "Ver todas →", faz: "Abre Demos." }],
    fontes: [`${APP}page.tsx`],
  },
  "/leads": {
    id: "tela-leads",
    paraQue:
      "A lista de todos os comércios que já temos. Também é onde se faz uma busca nova no Google.",
    acoes: [
      {
        nome: "Achar um lead pelo nome",
        faz: "Procura só no que já temos. Não precisa acertar acento nem maiúscula. Use sempre antes de buscar ou de criar uma demo.",
      },
      {
        nome: "Procurar em todos",
        faz: "Aparece quando há filtro ligado durante a procura. Desliga os filtros e procura na lista inteira.",
      },
      {
        nome: "Buscar",
        faz: "Procura comércios novos no Google e guarda como leads. Cada página de resultado conta uma busca, e a primeira vez numa região conta também uma consulta de região.",
        efeitos: ["cota"],
      },
      {
        nome: "Enriquecer os primeiros",
        faz: "Marcado antes de Buscar, já traz telefone, site e nota dos primeiros leads. Cada lead conta um enriquecimento.",
        efeitos: ["cota"],
      },
      { nome: "Agrupar por busca", faz: "Separa a lista pela busca que trouxe cada lead." },
      { nome: "★ Favoritos", faz: "Mostra só os marcados com a estrela." },
      { nome: "+ notas", faz: "Escreve uma nota curta no lead." },
      {
        nome: "descartar",
        faz: "Tira o lead do caminho e da fila de envio. Dá para desfazer em restaurar.",
      },
      {
        nome: "✨ Analisar com IA",
        faz: "Dentro de uma busca, resume o grupo. Conta uma geração de IA. Regenerar conta outra.",
        efeitos: ["cota"],
      },
      {
        nome: "🧩 Gerar demos em lote",
        faz: "Dentro de uma busca, cria e publica a demo de vários leads de uma vez, todas com o mesmo template. Criar é de graça. O que gasta é Gerar textos com IA, que aparece depois e é opcional: uma geração por lead, às vezes duas.",
        efeitos: ["publica", "cota"],
      },
      {
        nome: "📸 Gerar capturas do grupo",
        faz: "Tira as fotos de tela de todas as demos do grupo. Não gasta cota. Lead novo com telefone, demo e capturas prontas pode entrar na fila de envio automático.",
        efeitos: ["fila"],
      },
    ],
    notas: [
      "Os quatro botões com um a quatro riscos mudam quantos leads cabem por linha. Com quatro, no celular, o status vira um símbolo, e a legenda aparece acima da lista.",
      "Tocar no nome do lead abre a ficha.",
    ],
    fontes: [
      `${APP}leads/page.tsx`,
      "src/components/LeadCard.tsx",
      "src/components/capturas/CapturasLoteAcao.tsx",
    ],
  },
  "/leads/[id]": {
    id: "tela-ficha",
    nome: "Ficha do lead",
    paraQue:
      "Tudo sobre um comércio: contato, horário, mensagem, demo, capturas, visitas e status.",
    acoes: [
      {
        nome: "Enriquecer",
        faz: "Busca telefone, site e nota no Google. Conta um enriquecimento.",
        efeitos: ["cota"],
      },
      {
        nome: "buscar horários",
        faz: "Busca o horário de funcionamento. Conta no total do mês da equipe, não no seu limite.",
        efeitos: ["cota"],
      },
      {
        nome: "Chamar no WhatsApp",
        faz: "Abre a conversa com o texto da caixa e registra que você contatou. O lead sai da fila automática. O status não muda sozinho.",
      },
      { nome: "voltar à frase da vez", faz: "Desfaz o que você editou na mensagem." },
      {
        nome: "Traduzir com IA",
        faz: "Para lead de outro país. Traduz as frases daquele template e guarda para os próximos.",
        efeitos: ["cota"],
      },
      { nome: "Criar demo", faz: "Abre a escolha do template. Nada é publicado ainda." },
      { nome: "Editar demo", faz: "Abre o editor da demo que já existe." },
      { nome: "Apresentar", faz: "Abre a janela Apresentar, descrita mais abaixo." },
      { nome: "Copiar link", faz: "Copia o link da demo para mandar ao cliente." },
      {
        nome: "Gerar capturas",
        faz: "Tira as fotos de tela da demo, em celular e computador. Leva alguns minutos e não gasta cota. Lead novo com telefone, demo e capturas prontas pode entrar na fila de envio automático.",
        efeitos: ["fila"],
      },
      {
        nome: "Refazer",
        faz: "Tira as fotos de novo. Use depois de mudar uma demo que já tinha capturas: elas não se atualizam sozinhas.",
        efeitos: ["fila"],
      },
      {
        nome: "Marcar como contactado",
        faz: "Avança o status. O caminho é novo, contactado, respondeu, fechado, e não existe botão para voltar.",
        efeitos: ["status", "semVolta"],
      },
      {
        nome: "Marcar como respondeu",
        faz: "O cliente respondeu.",
        efeitos: ["status", "semVolta"],
      },
      {
        nome: "Marcar como fechado",
        faz: "Encerra o lead. É o status final, e quem marca fica como vendedor.",
        efeitos: ["status", "semVolta"],
      },
      { nome: "Descartar lead", faz: "Tira do caminho e da fila. Restaurar lead desfaz." },
      {
        nome: "Número sem WhatsApp",
        faz: "Tira o lead da fila de envio. Número tem WhatsApp desfaz.",
      },
      {
        nome: "Adicionar à fila",
        faz: "Passa o lead na frente na fila de envio automático. Só sai se tiver demo, capturas e telefone. Tirar da fila manual desfaz.",
        efeitos: ["fila"],
      },
    ],
    notas: [
      "Prints de antes da mudança aparece quando a combinação da demo mudou depois das capturas. Toque em Refazer se for mandar as fotos.",
      "A faixa com o nome de alguém e já contatou este lead é o selo de contato. Ela existe para duas pessoas não falarem com o mesmo comércio.",
      "Precificação sugere um preço para a região. O índice de uma cidade nova é calculado por IA na primeira vez e conta no total do mês da equipe.",
      "Visitas à demo mostra quando alguém de fora abriu o link, por quanto tempo e até onde rolou. As nossas aberturas não entram. Testou o agendamento quer dizer que a pessoa abriu a agenda da página; até confirmar, que ela chegou ao último botão. O que ela escolheu não fica guardado.",
    ],
    fontes: [
      `${APP}leads/[id]/LeadDetailClient.tsx`,
      "src/components/capturas/CapturasSecao.tsx",
      "src/components/apresentar/BotaoApresentar.tsx",
    ],
  },
  "/leads/[id]/demo/escolher": {
    id: "tela-escolher",
    nome: "Escolher o template",
    paraQue: "Aparece depois de Criar demo. Toque no template do ramo do comércio.",
    acoes: [
      {
        nome: "✨ Começar com sugestões de IA",
        faz: "Marcado antes de escolher, o editor abre com uma proposta de cor e texto para você aplicar ou descartar. Conta uma geração de IA, às vezes duas.",
        efeitos: ["cota"],
      },
    ],
    notas: ["Toque leve muda só cor e fonte. Equilibrado muda também o slogan e as descrições. Completo reescreve tudo."],
    fontes: ["src/app/leads/[id]/demo/escolher/EscolherSkinClient.tsx"],
  },
  "/buscas": {
    id: "tela-buscas",
    paraQue: "As buscas já feitas. Cada uma é um grupo de leads.",
    acoes: [
      { nome: "leads", faz: "Abre Leads só com os daquela busca." },
      {
        nome: "tornar recorrente",
        faz: "Repete a busca toda madrugada. Gasta a cota do mês da equipe a cada noite. Toque de novo para desligar.",
        efeitos: ["cota"],
      },
      {
        nome: "+ mensagem do grupo",
        faz: "Escreve a mensagem de WhatsApp daquele grupo. Onde você puser {nome} entra o nome do lead, e em {demo}, o link da demo. Vazio, vale a mensagem geral.",
      },
    ],
    fontes: [`${APP}buscas/page.tsx`],
  },
  "/demos": {
    id: "tela-demos",
    paraQue: "Todas as demos, de lead e avulsas. Avulsa é a demo sem lead por trás.",
    acoes: [
      { nome: "+ Demo avulsa", faz: "Abre a janela Nova demo avulsa, descrita mais abaixo." },
      { nome: "Editar", faz: "Abre o editor." },
      { nome: "Abrir demo ↗", faz: "Abre a página como o cliente vê." },
      { nome: "Copiar link", faz: "Copia o link da demo." },
      { nome: "Apresentar", faz: "Abre a janela Apresentar." },
      {
        nome: "pendência",
        faz: "Mostra o que falta na demo: foto ainda genérica, telefone, horário, Instagram. Quando não falta nada, aparece Pronta pra enviar.",
      },
      {
        nome: "Excluir",
        faz: "Pede confirmação e apaga a demo e as imagens. O link para de funcionar. Numa avulsa, apaga tudo.",
        efeitos: ["semVolta"],
      },
      {
        nome: "Apagar todas",
        faz: "Só o admin vê. Apaga as demos de um grupo inteiro.",
        efeitos: ["semVolta"],
      },
    ],
    notas: [
      "Prints de antes da mudança avisa que a combinação mudou depois das capturas daquela demo. Refaça na ficha ou no editor.",
    ],
    fontes: [
      `${APP}demos/page.tsx`,
      "src/components/SeloProntidao.tsx",
      "src/components/apresentar/BotaoApresentar.tsx",
    ],
  },
  "/demos-avulsas/[id]/editar": {
    id: "tela-editor-avulsa",
    nome: "Editor da demo avulsa",
    paraQue:
      "É o mesmo editor da demo de lead, com duas diferenças: tem a aba Capturas e o campo País do negócio na aba Tema. Veja O editor, mais abaixo.",
    acoes: [],
    fontes: [],
  },
  "/leads/[id]/demo/editar": {
    id: "tela-editor-lead",
    nome: "Editor da demo do lead",
    paraQue: "Onde se monta a demo de um lead. Veja O editor, mais abaixo.",
    acoes: [],
    fontes: [],
  },
  "/mensagens": {
    id: "tela-mensagens",
    paraQue:
      "As conversas da equipe. Equipe é de todos. As outras são só dos dois: ninguém mais lê, nem o admin.",
    acoes: [
      { nome: "Enviar", faz: "Manda a mensagem. Link de uma tela do Radar vira link que abre com um toque." },
      {
        nome: "Participantes",
        faz: "Mostra quem está na conversa Equipe. Só o admin vê Pôr e Tirar.",
      },
    ],
    notas: [
      "O número ao lado de Chat, no menu, soma o que você ainda não leu. Abrir a conversa marca como lido.",
      "Mensagem enviada não se edita nem se apaga.",
    ],
    fontes: [
      "src/components/mensagens/Conversa.tsx",
      "src/components/mensagens/ConversaEquipe.tsx",
    ],
  },
  "/config": {
    id: "tela-config",
    soAdmin: true,
    paraQue:
      "Os ajustes de tudo. Só o admin abre: para as outras pessoas, o item leva de volta ao Painel.",
    acoes: [],
    fontes: [],
  },
  "/manual": {
    id: "tela-manual",
    paraQue: "Esta página. Diz o que cada tela faz e o que mudou.",
    notas: [
      "No começo de O que mudou (e no fim do Config) aparece qual versão está no ar: a data, a hora e um código curto.",
    ],
    acoes: [
      { nome: "Copiar manual inteiro", faz: "Copia todo o texto, para colar em outro lugar." },
      {
        nome: "Editar combinados",
        faz: "Só o admin vê. Muda o texto dos Combinados da equipe.",
      },
    ],
    fontes: ["src/components/manual/CopiarManual.tsx", "src/components/manual/Combinados.tsx"],
  },
};

/** As palavras da casa. Quem chega não conhece nenhuma. */
export const PALAVRAS: readonly string[] = [
  "Lead: um comércio que pode virar cliente. Tem uma ficha no Radar.",
  "Demo: o site de exemplo que montamos para mostrar ao comércio. Tem um link que qualquer pessoa abre.",
  "Demo avulsa: a demo de um comércio que não está em Leads.",
  "Template, ou skin: o modelo de site de um ramo.",
  "Personalidade, ou variante: um dos visuais prontos de um template.",
  "Enriquecer: buscar telefone, site e nota do comércio no Google.",
  "Capturas: fotos de tela da demo, para mandar no WhatsApp.",
  "Fila de envio: a lista de leads que recebem a primeira mensagem sozinhos, sem ninguém tocar em nada.",
  "Cota: quantas consultas pagas cada pessoa e a equipe podem fazer.",
];

/** Janelas que abrem por cima de uma tela, e o que está em todas elas. */
export const JANELAS: readonly (VerbeteTela & { nome: string })[] = [
  {
    id: "topo",
    nome: "O topo de toda tela",
    paraQue: "Fica sempre visível, junto do menu de baixo.",
    acoes: [
      { nome: "Trocar de tema", faz: "O símbolo ao lado de Sair. Muda as cores do Radar só para você." },
      { nome: "Sair", faz: "Encerra a sua sessão neste aparelho." },
    ],
    notas: ["Quem tem meta de prospecção vê o progresso numa faixa acima do topo."],
    fontes: ["src/components/Nav.tsx", "src/components/TemaSeletor.tsx"],
  },
  {
    id: "janela-avulsa",
    nome: "Nova demo avulsa",
    paraQue: "Abre em Demos, no botão + Demo avulsa. Cria uma demo sem lead.",
    acoes: [
      {
        nome: "Buscar detalhes",
        faz: "Preenche os campos com os dados do Google. Aceita qualquer link do Google Maps, ou o nome e a cidade. Conta um enriquecimento. Se o comércio já for um lead, usa os dados que temos e não gasta nada.",
        efeitos: ["cota"],
      },
      {
        nome: "Abrir ficha",
        faz: "Aparece com o aviso Já é lead. Quase sempre é melhor montar a demo pela ficha.",
      },
      {
        nome: "Combinação",
        faz: "Só nos templates que têm combinação. Própria (recomendado) dá um arranjo só daquela demo. Original do template usa o desenho padrão.",
      },
      {
        nome: "Buscar no Google mesmo assim",
        faz: "Ignora o lead e consulta o Google. Conta um enriquecimento.",
        efeitos: ["cota"],
      },
      {
        nome: "Criar e abrir no editor",
        faz: "Cria a demo e abre o editor. O link já passa a funcionar.",
        efeitos: ["publica"],
      },
    ],
    notas: [
      "Só o nome é obrigatório. Campo deixado em branco some da página: não aparece o texto de exemplo.",
      "A busca não traz fotos.",
    ],
    fontes: [
      "src/components/demos/NovaDemoAvulsaDialog.tsx",
      "src/components/demos/AvisoJaExiste.tsx",
    ],
  },
  {
    id: "janela-apresentar",
    nome: "Apresentar",
    paraQue:
      "Mostra a demo funcionando ao vivo para o dono do comércio: um celular é o cliente no site, e o outro é o painel do dono. Usa a última versão salva. O que os dois celulares fazem não muda a demo.",
    acoes: [
      {
        nome: "Como o cliente agenda",
        faz: "A mesma escolha do editor: Pelo site, Pelo WhatsApp ou Os dois. Troque ali na porta do comércio: grava na demo, e a página publicada muda junto.",
        efeitos: ["publica"],
      },
      { nome: "Atendente do site", faz: "A conversa do cliente abre dentro do próprio site." },
      {
        nome: "WhatsApp de verdade",
        faz: "A conversa vai para um WhatsApp real que responde sozinho. Em Os dois, só o botão do WhatsApp sai da página; Marcar horário abre a agenda do site. Fica desligado em Pelo site e para quem não tem número cadastrado.",
      },
      { nome: "Testar agora", faz: "Confere se o WhatsApp de verdade está respondendo." },
      {
        nome: "Compartilhar",
        faz: "Manda o link do painel do dono. Ele abre sem login. Também dá para apontar a câmera para o QR.",
      },
      { nome: "Abrir o site aqui", faz: "Este celular vira o do cliente." },
      { nome: "Usar um celular só", faz: "A mesma tela troca entre o site e o painel. Funciona sem internet." },
      {
        nome: "Recomeçar do zero",
        faz: "Apaga o que aconteceu na apresentação e começa outra. Use se a demo mudou depois de abrir.",
        efeitos: ["semVolta"],
      },
      {
        nome: "Encerrar apresentação",
        faz: "Os links da apresentação param de valer. A demo continua no ar.",
        efeitos: ["semVolta"],
      },
    ],
    notas: [
      "Qual modo escolher? Pelo site para o dono que reclama de responder mensagem. Pelo WhatsApp para quem gosta de conversar. Os dois na dúvida.",
      "No painel do dono, a aba Ajustes tem a mesma escolha. Ele troca, e os botões do site mudam no outro celular na hora. Vale só naquela apresentação.",
      "Cada horário do painel diz de onde veio: pelo site, pela conversa ou por você. É uma agenda só: horário tomado por um lado some do outro.",
      "No painel do dono, a aba Site deixa ele trocar foto, preço e aviso e ver no site na hora. Vale só naquela apresentação.",
      "Na mesma aba, A cara do seu site mostra três versões com o nome e as fotos dele. Ele toca em uma e o site muda no outro celular. Nada é publicado: depois, no editor, aparece O dono escolheu esta versão. Só nos templates que têm combinação.",
    ],
    fontes: ["src/components/apresentar/JanelaApresentar.tsx", "src/lib/demos/agendaPor.ts"],
  },
];

/**
 * Os painéis da tela Config, na ordem dela. A chave é o id do registro
 * (`components/config/registro.ts`); o teste confere os dois lados e o título.
 */
export const PAINEIS_DA_CONFIG: Record<string, { titulo: string; faz: string }> = {
  usuarios: { titulo: "Usuários", faz: "Cria pessoa, liga, desliga, redefine senha e exclui." },
  "cotas-usuarios": {
    titulo: "Cotas por usuário",
    faz: "O limite de cada pessoa por dia, semana e mês.",
  },
  "metas-usuarios": {
    titulo: "Metas por integrante",
    faz: "Quantas prospecções se espera de cada um. Não bloqueia nada.",
  },
  "numero-apresentacao": {
    titulo: "WhatsApp das apresentações",
    faz: "O número que responde sozinho quando cada pessoa apresenta.",
  },
  "recursos-apresentacao": {
    titulo: "Recursos da apresentação",
    faz: "O que o cliente lê ao lado de cada recurso no fim da apresentação.",
  },
  "contexto-comercial": {
    titulo: "Contexto comercial",
    faz: "O que a IA pode afirmar ao rascunhar uma resposta.",
  },
  "fila-envio": {
    titulo: "Fila de envio",
    faz: "Liga e pausa o envio automático e mostra o que vai sair.",
  },
  "respostas-pendentes": {
    titulo: "Respostas pendentes",
    faz: "O que os leads responderam, com um rascunho para revisar e usar.",
  },
  automacao: {
    titulo: "Automação",
    faz: "Monta demos sozinha durante a madrugada. As que ela faz esperam aprovação antes de entrar na fila.",
  },
  "leads-sem-vestigio": {
    titulo: "Leads sem vestígio",
    faz: "Acha leads antigos que podem ter sido contatados sem registro. Excluir em definitivo não tem volta.",
  },
  busca: { titulo: "Busca", faz: "Nicho e região usados quando a busca é feita em branco." },
  "mensagem-padrao": {
    titulo: "Mensagem padrão",
    faz: "O texto de WhatsApp usado quando não há outro.",
  },
  "operacao-diaria": {
    titulo: "Operação diária",
    faz: "Depois de quantos dias sem resposta o lead volta em Hoje, e quantas buscas podem ser recorrentes.",
  },
  "composicao-demos": {
    titulo: "Composição das demos",
    faz: "Liga ou desliga o arranjo próprio de toda demo nova, e escolhe a direção de quem nasce sozinha. Demo que já existe não muda.",
  },
  "como-o-cliente-agenda": {
    titulo: "Como o cliente agenda",
    faz: "O jeito com que toda demo nova nasce: Pelo site, Pelo WhatsApp ou Os dois. Em cada demo dá para trocar depois. Demo que já existe não muda.",
  },
  "tetos-sku": { titulo: "Tetos mensais por SKU", faz: "O máximo da equipe por mês em cada tipo de consulta." },
  "precos-cambio": { titulo: "Preços e câmbio", faz: "Os valores usados para projetar o custo." },
  precificacao: { titulo: "Precificação", faz: "As regras do preço sugerido na ficha." },
  "janelas-contato": {
    titulo: "Faixas de contato por família",
    faz: "Os horários bons para contatar cada tipo de comércio.",
  },
  "paises-prospeccao": { titulo: "Países candidatos (tela Mundo)", faz: "Os países que aparecem em Mundo." },
  frases: {
    titulo: "Frases de prospecção por skin",
    faz: "As mensagens que se revezam no WhatsApp, por template.",
  },
};
