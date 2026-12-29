/** "Montar uma demo, do começo ao fim". Passos na ordem em que se faz. */
export const PASSOS_LEAD: readonly string[] = [
  "Abra Leads e escreva o nome do comércio em Achar um lead pelo nome.",
  "Toque no nome dele. Leia o status e veja se há a faixa já contatou este lead. Se alguém da equipe já contatou, pergunte no Chat antes de continuar.",
  "Se aparecer Ainda não enriquecido e faltar telefone, toque em Enriquecer. Gasta 1 enriquecimento.",
  "Em Demo, toque em Criar demo. Se já existe uma, toque em Editar demo e pule para o passo 6.",
  "Toque no template do ramo do comércio. O editor abre.",
  "Aba Tema: escolha a personalidade em Variante e, se souber a cor do letreiro, a Cor do site. A prévia mostra o resultado.",
  "Aba Conteúdo: confira nome, endereço, telefone, WhatsApp e horários. Depois acerte os serviços e os preços.",
  "Aba Imagens: troque as fotos pelas do comércio. Onde não tiver, a foto de exemplo fica.",
  "Aba Estrutura: esconda as seções que ficaram sem informação de verdade.",
  "Se o template tem combinação, veja a que já veio. Não gostou? Toque em Outra combinação, e em Travar na seção que você quer manter. Original do template desfaz tudo.",
  "Ainda em Estrutura, veja Como o cliente agenda. Pelo site para quem reclama de responder mensagem, Pelo WhatsApp para quem gosta de conversar, Os dois na dúvida.",
  "Toque em Salvar e espere a faixa dizer Publicado.",
  "Faça a conferência final, logo abaixo.",
  "Volte para a ficha e toque em Gerar capturas. Atenção: lead novo com telefone, demo e capturas prontas pode receber mensagem automática da fila. Só faça isso com a demo conferida.",
];

export const PASSOS_AVULSA: readonly string[] = [
  "Abra Leads e procure o nome do comércio. Se ele estiver lá, siga o caminho do lead, acima.",
  "Abra Demos e toque em + Demo avulsa.",
  "Escolha o template do ramo, a personalidade e, se souber, a Cor do site.",
  "Cole o link do Google Maps, ou escreva o nome e a cidade, e toque em Buscar detalhes. Gasta 1 enriquecimento, ou nada se o comércio já for um lead.",
  "Se a tela pedir para conferir, compare o endereço com o do comércio certo. Se aparecer Já é lead, toque em Abrir ficha e siga por lá.",
  "Confira os campos. O que ficar em branco some da página.",
  "Toque em Criar e abrir no editor. O link já funciona a partir daqui.",
  "Siga os passos 7 a 13 do caminho do lead: Conteúdo, Imagens, Estrutura, combinação, como o cliente agenda, Salvar e conferência.",
  "Se for mandar fotos da página, abra a aba Capturas e toque em Gerar capturas.",
];

export const CONFERENCIA: readonly string[] = [
  "A faixa do editor diz Publicado, com a hora de agora.",
  "Toque em Abrir demo ↗ e leia a página inteira, do topo ao rodapé.",
  "Nome, telefone, WhatsApp, endereço e horário são os do comércio.",
  "Não sobrou texto, preço nem depoimento de exemplo que o comércio não confirme.",
  "O botão de WhatsApp, se houver, abre a conversa com o número certo.",
  "Toque em Marcar horário e vá até o último botão: ele abre o contato do comércio com o pedido escrito. Se a página mostra horários, confira se batem com o funcionamento.",
  "Nenhuma foto está cortada de um jeito estranho no celular. Use Celular na prévia.",
  "Em Demos, toque na pendência do cartão, se houver, e resolva o que ela lista.",
];

/** O que dá para personalizar, igual em todo template. */
export const PERSONALIZAR: readonly string[] = [
  "Textos: todos, na aba Conteúdo.",
  "Fotos: cada campo listado no template, na aba Imagens.",
  "Personalidade e Cor do site, na aba Tema.",
  "Combinação: o formato das seções e o acabamento, na aba Estrutura. Só nos templates que têm.",
  "Como o cliente agenda: pelo site, pelo WhatsApp ou pelos dois, na aba Estrutura.",
  "Ordem das seções e quais aparecem, na aba Estrutura. As marcadas como fixas não mudam.",
  "Fontes, cantos, animação e efeitos, na aba Tema. Nos templates marcados como tema fechado, fontes e cantos não mudam.",
];
