import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `advocacia-acervo` (base = variante `acervo`).
 *
 * Três regras de cópia valem para este arquivo e para ./variantes.ts:
 *
 * 1. **Serve para advogado sozinho e para escritório com vários** — o
 *    rodízio entrega qualquer variante a qualquer lead. Fala-se em
 *    "responsável" pela área, nunca em quantas pessoas trabalham ali.
 * 2. **Nada que identifique** — sem nome, formação, registro, cidade, ano de
 *    fundação ou endereço. O material bruto trazia dois sócios fictícios.
 * 3. **Provimento 205/2021** — as mesmas restrições de ./regras.ts.
 *
 * `preco`/`precoPrefixo` existem porque o contrato exige; a skin nunca os
 * desenha (`SkinDefinition.semPreco`).
 */
export function area(nome: string, descricao: string): DemoServico {
  return { nome, preco: "", precoPrefixo: "Sob consulta", descricao };
}

export const ADVOCACIA_EXEMPLO: DemoData = {
  nome: "Acervo",
  slogan: "Orientação jurídica em linguagem clara.",
  servicos: [
    area("Direito Civil", "Contratos, responsabilidade civil, cobranças e indenizações. Análise de documentos e condução de negociações."),
    area("Direito Trabalhista", "Verbas rescisórias, jornada, reconhecimento de vínculo e acordos. Orientação a empregados e empregadores."),
    area("Direito Empresarial", "Constituição e alteração de sociedades, contratos comerciais e relações societárias."),
    area("Família e Sucessões", "Divórcio, guarda, pensão alimentícia, inventários e partilha de bens, na via judicial ou extrajudicial."),
    area("Direito Imobiliário", "Compra e venda, locação, regularização de imóveis, usucapião e questões de condomínio."),
    area("Previdenciário", "Aposentadorias, benefícios por incapacidade, pensão por morte e revisão de benefícios do INSS."),
  ],
  depoimentos: [],
  secoes: {
    hero: {
      rotulo: "Advocacia",
      texto: "Atuação em Direito Civil, Trabalhista e Empresarial, com acompanhamento direto do responsável em cada processo.",
      cta: "Agendar uma consulta",
    },
    areas: {
      rotulo: "Áreas de atuação",
      titulo: "Atendimento a pessoas e empresas nas seguintes áreas do direito.",
    },
    escritorio: {
      rotulo: "O escritório",
      titulo: "Um escritório de porta aberta para quem precisa de orientação.",
      texto:
        "Atendemos pessoas e empresas em demandas judiciais e extrajudiciais, sempre com acompanhamento direto do responsável pelo caso.\n\nTrabalhamos com três compromissos. Explicar cada etapa em linguagem clara. Informar o andamento sem que o cliente precise pedir. E dizer com honestidade quando a via judicial não é o caminho indicado.\n\nO sigilo profissional é a base da relação: tudo o que nos é relatado permanece entre o cliente e o escritório, do primeiro contato ao encerramento do caso.",
      itens: [
        {
          titulo: "Trabalhista e previdenciário",
          subtitulo: "Responsável pela área",
          texto: "Estuda o caso, prepara as audiências e mantém o cliente informado em causas de trabalho e de benefícios.",
        },
        {
          titulo: "Civil, empresarial e imobiliário",
          subtitulo: "Responsável pela área",
          texto: "Analisa contratos, conduz negociações e acompanha processos de pessoas, empresas e imóveis.",
        },
      ],
    },
    metodo: {
      rotulo: "Como trabalhamos",
      titulo: "O caminho de um caso, do primeiro relato à conclusão.",
      texto: "Cada processo tem seu tempo, definido pelo Judiciário. O nosso trabalho é que você saiba, em cada etapa, onde o seu caso está.",
      itens: [
        { titulo: "Consulta inicial", texto: "Ouvimos o seu relato por inteiro, sem pressa, e identificamos quais documentos são necessários. A conversa termina com os caminhos possíveis explicados." },
        { titulo: "Análise de viabilidade", texto: "Estudamos documentos, legislação aplicável e entendimento dos tribunais. Se a via judicial não for indicada, dizemos isso com clareza." },
        { titulo: "Definição de estratégia", texto: "Apresentamos as alternativas (acordo, procedimento extrajudicial ou ação), com as implicações de cada uma. A decisão é sempre do cliente." },
        { titulo: "Protocolo", texto: "Redigimos a peça, reunimos as provas e protocolamos. Você recebe o número do processo e a orientação de como acompanhá-lo pelo portal do tribunal." },
        { titulo: "Acompanhamento", texto: "A cada movimentação relevante, entramos em contato e explicamos o que aconteceu. Audiências são preparadas com o cliente, com antecedência." },
        { titulo: "Conclusão e prestação de contas", texto: "Encerrado o caso, apresentamos por escrito o que foi decidido e devolvemos os documentos originais." },
      ],
    },
    artigos: {
      rotulo: "Artigos",
      titulo: "Conteúdo para quem precisa entender antes de decidir.",
      texto: "Temas tratados em textos de caráter educativo. Não substituem a análise individual de um caso.",
      itens: [
        { titulo: "O que muda na rescisão de contrato de trabalho", texto: "As modalidades de encerramento do contrato e as verbas devidas em cada uma." },
        { titulo: "Inventário extrajudicial: quando é possível", texto: "Os requisitos legais para fazer a partilha em cartório e a documentação exigida." },
        { titulo: "Direitos do comprador na compra de imóvel na planta", texto: "Prazos de entrega, atraso da construtora e o que o contrato precisa prever." },
      ],
    },
    duvidas: {
      rotulo: "Dúvidas",
      titulo: "Dúvidas de quem procura um advogado pela primeira vez.",
      itens: [
        { titulo: "Quanto custa uma consulta?", texto: "Os honorários são apresentados de forma individualizada, por escrito, após a análise do caso, observados os critérios da Tabela de Honorários da OAB. Não divulgamos valores nesta página, conforme o Código de Ética e Disciplina da profissão." },
        { titulo: "O atendimento pode ser online?", texto: "Sim. Realizamos consultas por videochamada e recebemos documentos em meio digital, com o mesmo sigilo do atendimento presencial. Algumas etapas, como a assinatura de procuração, podem exigir uma visita ao escritório." },
        { titulo: "O que devo levar na primeira consulta?", texto: "Documento de identidade, CPF e comprovante de endereço, além de tudo o que se relacione ao assunto: contratos, recibos, mensagens, carteira de trabalho, notificações ou intimações recebidas. Na dúvida, traga o material e organizamos juntos." },
        { titulo: "Quanto tempo demora um processo?", texto: "O prazo depende do tipo de ação, da vara e do próprio andamento do Judiciário, e não está sob controle do advogado. Quando houver estimativa para casos daquela natureza, ela é apresentada como estimativa." },
        { titulo: "Como acompanho o andamento do meu caso?", texto: "Entramos em contato a cada movimentação relevante, por telefone ou mensagem, e explicamos o que aconteceu em linguagem comum. Você também recebe o número do processo e a orientação para consultá-lo no portal do tribunal." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "Agendar uma consulta",
      texto: "Conte em poucas linhas o assunto e o melhor horário para o retorno. O que for relatado é tratado com sigilo profissional.",
      cta: "Escrever pelo WhatsApp",
    },
  },
  imagens: {
    hero: "/demos/advocacia/hero.svg",
    escritorio: "/demos/advocacia/escritorio.svg",
  },
  imagensAlt: {
    hero: "Gravura da deusa Têmis com a balança e a espada",
    escritorio: "Gravura de uma pena apoiada no tinteiro",
  },
};
