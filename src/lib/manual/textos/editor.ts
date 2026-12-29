import type { AbaEditor } from "@/lib/demos/abasEditor";

import type { Verbete } from "../tipos";

const EDITOR = "src/app/leads/[id]/demo/editar/";

/** O que está sempre na tela do editor, fora das abas. */
export const EDITOR_GERAL: Verbete = {
  paraQue:
    "A prévia mostra a página como ela vai ficar, e as abas mudam cada parte. Nada vai ao ar até você tocar em Salvar. No celular, toque em Editar para abrir as abas.",
  acoes: [
    {
      nome: "Salvar",
      faz: "Grava e publica na hora. Quem tem o link já vê a versão nova.",
      efeitos: ["publica"],
    },
    {
      nome: "Tentar de novo",
      faz: "Aparece se o salvamento falhar. Salva o mesmo conteúdo outra vez.",
      efeitos: ["publica"],
    },
    {
      nome: "Gerar com IA",
      faz: "No celular aparece só IA. Propõe cor e textos, ou traduz os textos para o idioma da demo. Conta uma geração de IA, às vezes duas. Só muda a demo se você aplicar e salvar. Em demo avulsa, só traduz.",
      efeitos: ["cota"],
    },
    { nome: "Desktop", faz: "Mostra a prévia em tela de computador. Celular mostra em tela de celular." },
    { nome: "Abrir demo ↗", faz: "Abre a página publicada, como o cliente vê." },
    { nome: "Copiar link", faz: "Copia o link da demo." },
    { nome: "Apresentar", faz: "Abre a janela Apresentar. Usa a última versão salva." },
    {
      nome: "Excluir demo",
      faz: "Pede confirmação e apaga a demo e as imagens. O link para de funcionar.",
      efeitos: ["semVolta"],
    },
  ],
  notas: [
    "A faixa embaixo do título diz o estado: Ainda não publicada, Alterações não salvas, Salvando…, Publicado às (hora) ou Não salvou, com o motivo. O trabalho só terminou quando ela diz Publicado.",
    "Tocar num texto ou foto da prévia abre o campo certo.",
  ],
  fontes: [
    `${EDITOR}EditorClient.tsx`,
    `${EDITOR}EstadoSalvar.tsx`,
    "src/components/apresentar/BotaoApresentar.tsx",
  ],
};

/** Uma por aba. O tipo exige todas: aba nova sem verbete não compila. */
export const ABAS: Record<AbaEditor, Verbete> = {
  conteudo: {
    paraQue: "Todos os textos: os dados do negócio, os serviços, os depoimentos e cada seção da página.",
    acoes: [
      { nome: "+ Adicionar serviço", faz: "Cria um serviço no fim da lista. Remover serviço tira." },
      {
        nome: "+ Adicionar depoimento",
        faz: "Cria um depoimento. Use só depoimento de verdade. Remover depoimento tira.",
      },
      {
        nome: "+ Adicionar item",
        faz: "Nas seções com lista, cria mais um item. Remover item tira.",
      },
    ],
    notas: [
      "Toque no nome do grupo para abrir os campos dele.",
      "Nome, slogan e endereço apagados voltam ao texto do template quando você salva. Os outros dados do negócio, apagados, somem da página.",
      "Nos templates de lancheria com raio-x, os lanches, ingredientes e bebidas também se editam aqui.",
    ],
    fontes: [`${EDITOR}paineis.tsx`],
  },
  imagens: {
    paraQue: "As fotos da página. Cada campo é um lugar onde entra uma foto.",
    acoes: [
      {
        nome: "Trocar",
        faz: "Envia uma foto do seu aparelho para aquele lugar. Só vai ao ar depois de Salvar.",
      },
      {
        nome: "Remover",
        faz: "Apaga a foto enviada, e o lugar volta para a de exemplo. Vale na página publicada na hora, sem Salvar.",
        efeitos: ["publica", "semVolta"],
      },
      {
        nome: "Ponto principal",
        faz: "Aparece embaixo de cada foto enviada. Toque no que não pode sair da foto: o rosto, o farol, o prato. Todos os recortes passam a dar a volta ali, e a tela mostra quais são. Tirar o ponto volta ao recorte de sempre.",
      },
      {
        nome: "Trocar para um formato que mostre",
        faz: "Aparece quando o formato em uso não mostra aquela foto. Troca só o formato daquela seção.",
      },
      {
        nome: "Foto genérica",
        faz: "Usa fotos de exemplo onde você não enviou nenhuma. Placeholder gráfico usa desenhos.",
      },
    ],
    notas: [
      "Se a personalidade não usa um campo, a tela avisa ali mesmo. O capítulo dos templates também diz quais são.",
      "Alguns templates têm Texto alternativo: descreva a foto em uma frase, para quem não enxerga.",
    ],
    fontes: [`${EDITOR}paineis.tsx`, `${EDITOR}PontoPrincipal.tsx`],
  },
  tema: {
    paraQue: "O visual: template, personalidade, cores, fontes e efeitos.",
    acoes: [
      {
        nome: "Skin (template)",
        faz: "Troca o template inteiro. O que você escreveu e as fotos que enviou saem da tela, e numa avulsa também o nome e o contato. Escolha antes de começar a escrever.",
      },
      {
        nome: "Variante",
        faz: "Troca a personalidade: cores, desenho, textos de exemplo e ordem das seções. O que você escreveu, as fotos enviadas e os dados do negócio ficam.",
      },
      {
        nome: "Usar os textos de",
        faz: "Aparece quando a demo tem textos de outra personalidade. Troca pelos da atual e mantém o que você escreveu.",
      },
      {
        nome: "Cor do site",
        faz: "Leva o site inteiro para a cor do letreiro. Voltar às cores da personalidade desfaz.",
      },
      {
        nome: "Tirar de uma foto",
        faz: "Lê as cores de uma foto da fachada e mostra opções. A foto fica no seu aparelho.",
      },
      {
        nome: "País do negócio",
        faz: "Só na demo avulsa. Define o idioma e a moeda. Salva sozinho, sem o botão Salvar.",
        efeitos: ["publica"],
      },
    ],
    notas: [
      "Mais abaixo ficam cor dos botões, fontes, cantos, espaço entre seções, animação, efeito de fundo, luzes e cor da barra do navegador. Já vêm acertados para cada personalidade: mude só se o cliente pedir.",
      "Trocou o efeito? Olhe a prévia em Celular antes de salvar.",
    ],
    fontes: [`${EDITOR}paineis.tsx`, "src/components/demos/CorDoSite.tsx"],
  },
  estrutura: {
    paraQue: "O arranjo do site: a combinação, quais seções aparecem e em que ordem.",
    acoes: [
      {
        nome: "Outra combinação",
        faz: "Monta o site de outro jeito: formato das seções, acabamento e ordem. Textos, fotos e cores ficam. No celular, o painel recolhe e o site aparece inteiro. As setas voltam e avançam entre as que você já viu.",
      },
      {
        nome: "Travar",
        faz: "Segura aquela seção como está. A próxima combinação muda só o resto.",
      },
      {
        nome: "Usar a versão do dono",
        faz: "Aparece quando o dono escolheu uma versão na apresentação. Traz aquela combinação para o editor. Confira e salve.",
      },
      { nome: "Trocar só esta", faz: "Muda o formato de uma seção e deixa as outras como estão." },
      {
        nome: "Comparar três",
        faz: "Só em tela larga. Mostra três versões lado a lado. Um toque escolhe uma.",
      },
      {
        nome: "Original do template",
        faz: "Volta ao desenho padrão da personalidade, sem combinação.",
      },
      {
        nome: "Direção",
        faz: "O gosto do sorteio: Sóbria, Equilibrada ou Marcante. Cada template aceita as que combinam com ele.",
      },
      {
        nome: "Código",
        faz: "Copie para mandar por mensagem ou repetir a combinação em outra demo do mesmo template. Cole um código e toque em Usar.",
      },
      { nome: "Subir", faz: "A seta para cima. Troca a seção com a de cima." },
      { nome: "Descer", faz: "A seta para baixo. Troca a seção com a de baixo." },
      { nome: "Ocultar", faz: "Tira a seção da página sem apagar o texto. Exibir traz de volta." },
      { nome: "Animação ligada", faz: "Toque para desligar o movimento daquela seção." },
      {
        nome: "Como o cliente agenda",
        faz: "Pelo site: Marcar horário abre a agenda da página, e os botões de WhatsApp somem. Pelo WhatsApp: todo botão abre a conversa. Os dois: cada botão faz o que diz. Em lancheria o nome é Como o cliente pede; em advocacia, Como o cliente fala com vocês.",
      },
      {
        nome: "Botão de WhatsApp",
        faz: "O botão fixo no canto da página. Sem WhatsApp preenchido em Conteúdo, ele abre a conversa sem destinatário. Em Pelo site ele fica desligado.",
      },
    ],
    notas: [
      "Qual modo escolher? Pelo site para o dono que reclama de responder mensagem. Pelo WhatsApp para quem gosta de conversar. Os dois na dúvida.",
      "Trocar o modo troca também os textos de exemplo que falavam em mensagem. O que você escreveu fica como está: se ainda fala em WhatsApp, o campo avisa.",
      "Na página publicada nada é agendado sozinho. O cliente escolhe serviço, dia e hora, e o último botão, Confirmar pelo WhatsApp, manda o pedido pronto para o comércio. Sem WhatsApp, vira Ligar para confirmar.",
      "Os horários saem do funcionamento do comércio. Sem horário cadastrado, a página pergunta o dia e o período. Sem WhatsApp nem telefone, os botões da página ficam como estavam. Nos dois casos, o editor avisa embaixo da escolha. Barbearia, tatuagem, pet shop, estética e automotiva mostram os próximos horários na própria página.",
      "Demo que já existia continua como estava até alguém escolher um modo e salvar.",
      "A combinação só aparece nos templates que a têm. Nada vai ao ar até você tocar em Salvar. O capítulo Combinações diz quando sortear e quando travar.",
      "Por que ficou assim explica a combinação em poucas frases. Serve para conferir e para contar ao dono.",
      "Se você mudou a ordem das seções à mão, a sua ordem vale mais que a da combinação.",
      "Seção marcada como fixa não muda de lugar nem some.",
      "Esconda a seção que ficou só com texto de exemplo.",
    ],
    fontes: [
      `${EDITOR}paineis.tsx`,
      `${EDITOR}PainelComposicao.tsx`,
      `${EDITOR}CompararTres.tsx`,
      "src/lib/demos/agendaPor.ts",
    ],
  },
  simulacao: {
    paraQue:
      "O que acontece quando você usa Apresentar: agenda, pagamento, orçamento. Em branco, já funciona com o padrão do ramo. Só Como o cliente agenda e o horário digitado aparecem também na página publicada.",
    acoes: [
      {
        nome: "Como o cliente agenda",
        faz: "A mesma escolha da aba Estrutura. Mudou numa, mudou na outra.",
      },
      {
        nome: "No site, abre primeiro",
        faz: "Aparece quando o site tem mais de uma ferramenta, como agenda e orçamento. Diz qual os botões abrem.",
      },
      {
        nome: "Começar por um jeito pronto",
        faz: "Rápido confirma na hora. Com sinal confirma quando o cliente paga. Dono decide espera o dono.",
      },
      { nome: "Recursos", faz: "Liga e desliga cada parte da apresentação." },
      {
        nome: "Pedir o nome completo",
        faz: "O painel do dono mostra quem marcou pelo nome.",
      },
    ],
    notas: ["Vale depois de Salvar, na próxima apresentação que você abrir."],
    fontes: [`${EDITOR}PainelSimulacao.tsx`, "src/lib/demos/agendaPor.ts"],
  },
  capturas: {
    paraQue:
      "Só na demo avulsa. As fotos de tela da página, para mandar no WhatsApp. Na demo de lead, elas ficam na ficha.",
    acoes: [
      {
        nome: "Gerar capturas",
        faz: "Tira as fotos da versão salva. Leva alguns minutos e não gasta cota.",
      },
      { nome: "Refazer", faz: "Tira de novo. Use depois de mudar a demo." },
    ],
    notas: [
      "Prints de antes da mudança quer dizer que a combinação mudou depois das fotos de tela. Elas não se refazem sozinhas.",
    ],
    fontes: ["src/components/capturas/CapturasSecao.tsx"],
  },
};
