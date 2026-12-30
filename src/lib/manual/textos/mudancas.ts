/**
 * "O que mudou", do mais novo para o mais antigo. Entrada nova vai NO TOPO.
 *
 * Cada uma diz o que muda no trabalho de quem usa, não o que foi feito no
 * código. O `id` nunca muda nem se repete: é por ele que o Radar sabe até onde
 * cada pessoa já leu. `capitulo` é a âncora de um capítulo ou de um título.
 */
export interface Mudanca {
  id: string;
  /** AAAA-MM-DD */
  data: string;
  titulo: string;
  texto: string;
  capitulo: string;
}

export const MUDANCAS: readonly [Mudanca, ...Mudanca[]] = [
  {
    id: "combinacao-barbearia-brasileira",
    data: "2026-12-30",
    titulo: "A Barbearia Brasileira também tem combinação",
    texto:
      "Demo nova desse template já nasce com um arranjo só dela: são oito aberturas em cada personalidade. Dá para mostrar duas barbearias da mesma rua sem que uma lembre a outra. Demo que já existia não mudou de desenho.",
    capitulo: "combinacoes",
  },
  {
    id: "barbearias-primeira-tela",
    data: "2026-12-30",
    titulo: "Nas barbearias, o nome e os botões aparecem inteiros",
    texto:
      "Em celular pequeno, alguns desenhos cortavam o nome comprido ou deixavam o botão embaixo do WhatsApp. Agora o nome cabe inteiro e o botão principal já aparece na primeira tela. Na personalidade Folhinha, ele subiu para cima do calendário.",
    capitulo: "combinacoes",
  },
  {
    id: "como-o-cliente-agenda",
    data: "2026-12-29",
    titulo: "O cliente pode agendar pelo próprio site",
    texto:
      "Na aba Estrutura, escolha em Como o cliente agenda: Pelo site, Pelo WhatsApp ou Os dois. A mesma escolha está na janela Apresentar e no painel do dono. Demo nova nasce em Os dois. Demo que já existia só muda se você escolher.",
    capitulo: "aba-estrutura",
  },
  {
    id: "cara-do-site",
    data: "2026-12-28",
    titulo: "O dono escolhe a cara do site",
    texto:
      "Na apresentação, a aba Site do painel do dono mostra três versões do site dele. Ele toca em uma e o outro celular muda na hora. Depois, no editor, toque em Usar a versão do dono e salve.",
    capitulo: "janela-apresentar",
  },
  {
    id: "combinacao-barbearia-sul",
    data: "2026-12-28",
    titulo: "A Barbearia Sul também tem combinação",
    texto:
      "Demo nova desse template já nasce com um arranjo só dela, sem sair da ideia da personalidade. O capítulo Combinações lista os formatos de cada template e diz quando sortear, travar e voltar ao original.",
    capitulo: "combinacoes",
  },
  {
    id: "ponto-principal",
    data: "2026-12-28",
    titulo: "A foto não perde mais o assunto",
    texto:
      "Na aba Imagens, embaixo de cada foto enviada, abra Ponto principal e toque no rosto, no farol ou no prato. Todos os recortes passam a dar a volta ali. Vale para todos os templates.",
    capitulo: "aba-imagens",
  },
  {
    id: "combinacao",
    data: "2026-12-28",
    titulo: "Cada demo pode ter uma cara própria",
    texto:
      "Nos templates com combinação, demo nova já nasce com um arranjo só dela. Na aba Estrutura, toque em Outra combinação até gostar, e em Travar para segurar uma seção. Demo que já existia não mudou.",
    capitulo: "aba-estrutura",
  },
  {
    id: "versao-no-ar",
    data: "2026-12-28",
    titulo: "Dá para ver qual versão está no ar",
    texto:
      "Aparece no começo de O que mudou e no fim do Config: No ar: versão de, a data, a hora e um código curto. Se uma novidade não apareceu, confira ali se a data é de depois dela.",
    capitulo: "tela-manual",
  },
  {
    id: "nome-inteiro-automotiva",
    data: "2026-12-28",
    titulo: "Nome comprido não quebra mais no meio",
    texto:
      "No template automotivo, palavras como Garagem saíam partidas no celular. O tamanho do título agora se ajusta à largura do nome, nas quatro personalidades. Demos já publicadas mudam sozinhas.",
    capitulo: "templates",
  },
  {
    id: "manual",
    data: "2026-12-28",
    titulo: "O manual mora no Radar",
    texto:
      "Leia aqui antes de começar um trabalho. O que entrou desde a sua última visita vem marcado como novo, e o número aparece ao lado de Manual, no topo da tela.",
    capitulo: "telas",
  },
  {
    id: "salvar-sem-duvida",
    data: "2026-12-28",
    titulo: "O editor diz sempre se a demo está salva",
    texto:
      "A faixa embaixo do título mostra Alterações não salvas, Salvando… e Publicado às 14:32, no celular e no computador. Se der erro, aparece em vermelho com o botão Tentar de novo.",
    capitulo: "editor",
  },
  {
    id: "subir-descer",
    data: "2026-12-28",
    titulo: "Botões para mudar a ordem das seções",
    texto:
      "Na aba Estrutura, cada seção tem as setas de subir e descer. Não precisa mais arrastar.",
    capitulo: "aba-estrutura",
  },
  {
    id: "conversa-equipe",
    data: "2026-12-28",
    titulo: "Conversa da equipe no Chat",
    texto:
      "Equipe fica no topo do Chat, com todo mundo dentro. Cole ali o link de uma tela do Radar e ele vira um link que abre com um toque.",
    capitulo: "tela-mensagens",
  },
  {
    id: "janelas-inteiras",
    data: "2026-12-28",
    titulo: "Janelas e Chat cabem na tela",
    texto:
      "No computador, a janela Nova demo avulsa abria com o começo cortado, e o campo de escrever do Chat ficava atrás do menu. Os dois aparecem inteiros agora.",
    capitulo: "janela-avulsa",
  },
  {
    id: "status-na-lista",
    data: "2026-12-28",
    titulo: "Status escrito e busca por nome em Leads",
    texto:
      "O status de cada lead aparece escrito na lista. O campo Achar um lead pelo nome procura no que já temos, sem gastar cota.",
    capitulo: "tela-leads",
  },
  {
    id: "buscar-detalhes",
    data: "2026-12-28",
    titulo: "Buscar detalhes aceita qualquer link do Google Maps",
    texto:
      "Cole o link do celular, do computador ou de Compartilhar, ou escreva nome e cidade. Se o comércio já for um lead, a tela avisa e nada é gasto.",
    capitulo: "janela-avulsa",
  },
  {
    id: "fotos-por-personalidade",
    data: "2026-12-28",
    titulo: "Fotos próprias em cada personalidade da Automotiva Reflexo",
    texto:
      "Trocar a personalidade troca também as fotos de exemplo. A foto que você enviou fica.",
    capitulo: "templates",
  },
  {
    id: "cor-do-site",
    data: "2026-12-27",
    titulo: "Cor do site",
    texto:
      "Na aba Tema, escolha a cor do letreiro do comércio e o site inteiro acompanha. Dá para tirar a cor de uma foto da fachada.",
    capitulo: "aba-tema",
  },
  {
    id: "trocar-personalidade",
    data: "2026-12-27",
    titulo: "Trocar a personalidade agora troca os textos",
    texto:
      "Os textos de exemplo e a ordem das seções mudam junto com o desenho. O que você escreveu, as fotos enviadas e os dados do negócio ficam.",
    capitulo: "aba-tema",
  },
  {
    id: "aba-site-do-dono",
    data: "2026-12-27",
    titulo: "Aba Site no painel do dono",
    texto:
      "Durante a apresentação, o dono troca foto, preço e aviso pelo celular dele e vê no site na hora. A demo salva não muda.",
    capitulo: "janela-apresentar",
  },
];
