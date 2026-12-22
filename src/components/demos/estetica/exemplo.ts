import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `estetica-estudio-nove` (base = variante `dia`).
 *
 * Regras de cópia, válidas também para ./variantes.ts:
 *
 * 1. **Serve para quem atende sozinho e para quem tem equipe**: o rodízio
 *    entrega qualquer variante a qualquer lead do nicho.
 * 2. **Nada que identifique**: sem nome, registro, cidade, telefone ou
 *    endereço. O material bruto trazia um estúdio e duas pessoas fictícias.
 * 3. **Nada que o lead não disse**: saíram anos de prática, total de
 *    atendimentos, nota e política de cancelamento.
 * 4. **Contraindicação e cuidado posterior ficam na `descricao` do próprio
 *    serviço**, um por linha. Numa lista à parte, reordenar ou apagar um
 *    serviço deixaria a contraindicação errada ao lado do serviço errado.
 */
interface Procedimento {
  nome: string;
  para: string;
  contra: string;
  depois: string;
  valor: 99 | 199 | 499 | 999;
  /** Duração primeiro, depois os itens inclusos. */
  destaques: string[];
}

const servico =
  (categoria: string) =>
  ({ nome, para, contra, depois, valor, destaques }: Procedimento): DemoServico => ({
    nome,
    categoria,
    preco: "",
    precoPrefixo: "A partir de",
    precoValor: valor,
    descricao: `${para}\nContraindicação: ${contra}\nDepois: ${depois}`,
    destaques,
  });

const PELE: Procedimento[] = [
  {
    nome: "Limpeza de pele profunda",
    para: "Para poros obstruídos, comedões e textura irregular.",
    contra: "adiar com herpes ativa, ferida aberta ou dermatite em crise.",
    depois: "evitar ácidos por 48 h e reaplicar FPS 50 ao longo do dia.",
    valor: 199,
    destaques: ["90 min", "Anamnese", "Extração manual", "Máscara calmante", "Fotoproteção"],
  },
  {
    nome: "Design de sobrancelha com henna",
    para: "Para disfarçar pequenas falhas e definir o desenho.",
    contra: "não fazer sobre pele lesionada ou com reação recente a pigmentos.",
    depois: "manter a região seca nas primeiras 12 h e não esfregar.",
    valor: 99,
    destaques: ["45 min", "Mapeamento facial", "Remoção com pinça", "Aplicação personalizada"],
  },
  {
    nome: "Depilação com cera quente",
    para: "Remoção pela raiz em áreas do rosto ou do corpo.",
    contra: "adiar sobre pele sensibilizada por sol, ácidos ou procedimentos recentes.",
    depois: "evitar calor, atrito e exposição solar por 24 h.",
    valor: 99,
    destaques: ["40 min", "Higienização", "Cera descartável", "Gel calmante"],
  },
  {
    nome: "Massagem relaxante",
    para: "Para tensão muscular leve e pausa de recuperação física.",
    contra: "não indicada durante febre, trombose ou inflamação aguda.",
    depois: "hidratar-se e evitar treino intenso nas duas horas seguintes.",
    valor: 199,
    destaques: ["60 min", "Avaliação breve", "Manobras de relaxamento", "Óleo neutro"],
  },
  {
    nome: "Drenagem linfática manual",
    para: "Para sensação de inchaço e retenção leve, mediante avaliação.",
    contra: "infecção ativa, trombose ou insuficiência cardíaca descompensada.",
    depois: "beber água e observar a resposta do corpo nas 24 h seguintes.",
    valor: 199,
    destaques: ["60 min", "Avaliação", "Manobras manuais", "Orientação de rotina"],
  },
];

const UNHAS: Procedimento[] = [
  {
    nome: "Alongamento em fibra de vidro",
    para: "Alongamento leve, com curvatura construída sob medida.",
    contra: "não aplicar sobre micose, inflamação ou lâmina ungueal lesionada.",
    depois: "fazer manutenção entre 18 e 25 dias e não usar a unha como ferramenta.",
    valor: 199,
    destaques: ["180 min", "Preparo técnico", "Estrutura em fibra", "Esmaltação em gel"],
  },
  {
    nome: "Esmaltação em gel",
    para: "Cor uniforme e brilho em camadas finas, curadas em cabine.",
    contra: "adiar com alergia conhecida a acrilatos ou lesão ao redor da unha.",
    depois: "remover somente com quem aplicou e não puxar o produto.",
    valor: 99,
    destaques: ["75 min", "Preparo de cutícula", "Base em gel", "Cor e finalização"],
  },
  {
    nome: "Blindagem",
    para: "Para unhas naturais finas que precisam de proteção mecânica leve.",
    contra: "não aplicar sobre descolamento, micose ou trauma recente.",
    depois: "retornar entre 18 e 21 dias para manutenção ou remoção segura.",
    valor: 99,
    destaques: ["90 min", "Nivelamento", "Camada estrutural", "Acabamento transparente ou nude"],
  },
  {
    nome: "Nail art autoral",
    para: "Desenhos próprios para o formato e o comprimento das suas unhas.",
    contra: "depende de base ungueal saudável e de compatibilidade com o gel.",
    depois: "usar luvas com produtos de limpeza e hidratar as cutículas todos os dias.",
    valor: 199,
    destaques: ["120 min", "Conversa sobre o desenho", "Composição original", "Selagem em gel"],
  },
];

export const ESTETICA_EXEMPLO: DemoData = {
  nome: "Estética e Unhas",
  slogan: "Unhas: proporções. Pele: precisão.",
  servicos: [...PELE.map(servico("Pele e corpo")), ...UNHAS.map(servico("Unhas"))],
  depoimentos: [],
  secoes: {
    hero: {
      rotulo: "Pele, corpo e unhas com hora marcada",
      texto:
        "Tempo, preço e cuidado posterior definidos antes de começar. Técnica limpa para pele e corpo, desenho sob medida para as unhas.",
      cta: "Consultar agenda",
    },
    credenciais: {
      rotulo: "Rotina",
      titulo: "Antes de tocar, conferir.",
      itens: [
        { titulo: "Avaliação antes do procedimento", subtitulo: "Ficha", texto: "Histórico e contraindicações conferidos antes do preparo." },
        { titulo: "Descartáveis abertos à vista", subtitulo: "Abertura", texto: "O que é de uso individual entra novo na bancada." },
        { titulo: "Instrumental esterilizado", subtitulo: "Ciclo", texto: "Peças metálicas permanecem embaladas até o atendimento." },
        { titulo: "Orientação por escrito", subtitulo: "Pós", texto: "Cuidados, retorno e sinais de atenção ficam registrados." },
      ],
    },
    servicos: {
      rotulo: "Serviços",
      titulo: "Protocolos com escopo definido.",
      texto: "Cada atendimento informa duração, valor inicial, etapas e cuidado posterior antes da reserva.",
      cta: "Consultar um serviço",
    },
    unhas: {
      rotulo: "Unhas",
      titulo: "Curvatura, espessura e brilho sob medida.",
      texto: "A estrutura começa na leitura da unha natural. Gel e fibra entram em camadas finas, com ápice, laterais e acabamento verificados antes da cor.",
      itens: [
        { titulo: "Gel curado", texto: "Camada fina, nivelamento contínuo e brilho concentrado." },
        { titulo: "Fibra de vidro", texto: "Trama leve para construir comprimento, eixo e curvatura." },
        { titulo: "Retorno", texto: "18 a 25 dias" },
        { titulo: "Construção", texto: "Sob medida" },
        { titulo: "Remoção", texto: "Sem arrancar" },
      ],
    },
    protocolo: {
      rotulo: "Atendimento",
      titulo: "Da avaliação ao cuidado posterior.",
      texto: "O procedimento muda; a ordem, não.",
      itens: [
        { titulo: "Avaliação e registro", texto: "Pele, unha ou área corporal são observadas antes de definir produto, pressão e tempo." },
        { titulo: "Execução calibrada", texto: "Higienização, preparo e técnica seguem a sequência e a duração definidas na avaliação." },
        { titulo: "Orientação posterior", texto: "Cuidados, sinais de atenção e intervalo seguro ficam registrados antes da saída." },
        { titulo: "Retorno e conferência", texto: "A evolução é comparada ao registro inicial e o próximo passo é ajustado quando necessário." },
      ],
    },
    galeria: {
      rotulo: "Bancada",
      titulo: "Matéria, instrumento e calor em quadro aberto.",
      texto: "Uma seleção curta do que entra em contato com produto, pele e unha.",
      itens: [
        { titulo: "Pinça técnica", texto: "Apreensão precisa" },
        { titulo: "Frasco âmbar", texto: "Ativo protegido da luz" },
        { titulo: "Cabine de LED", texto: "Cura em tempo controlado" },
        { titulo: "Pincel de nail art", texto: "Linha e composição à mão" },
        { titulo: "Espátula técnica", texto: "Pressão localizada" },
        { titulo: "Cera preparada", texto: "Ponto de trabalho conferido" },
      ],
    },
    equipe: {
      rotulo: "Quem atende",
      titulo: "Duas especialidades, uma bancada em comum.",
      texto: "Quem avalia é quem executa e acompanha.",
      itens: [
        { titulo: "Esteticista", subtitulo: "Pele e corpo", texto: "Limpeza de pele, sobrancelha, depilação, massagem e drenagem." },
        { titulo: "Nail designer", subtitulo: "Unhas", texto: "Fibra de vidro, esmaltação em gel, blindagem e nail art." },
      ],
    },
    precos: {
      rotulo: "Preços",
      titulo: "Faixas claras antes da avaliação.",
      texto: "Valores de partida para reservar sem orçamento surpresa. O valor final é confirmado antes do preparo.",
      itens: [
        { titulo: "Tamanho da área", texto: "Depilação e massagem variam conforme a região atendida." },
        { titulo: "Aplicação ou manutenção", texto: "Retorno dentro do intervalo costuma pedir menos tempo de bancada." },
        { titulo: "Remoção anterior", texto: "Produto de outra aplicação precisa sair com segurança antes da nova." },
      ],
    },
    duvidas: {
      rotulo: "Dúvidas",
      titulo: "Perguntas que mudam a decisão.",
      itens: [
        { titulo: "Preciso fazer avaliação antes de agendar?", texto: "A avaliação acontece no início do primeiro horário. Casos específicos podem ser conversados por mensagem antes do agendamento." },
        { titulo: "Quando é melhor adiar o horário?", texto: "Com febre, ferida aberta, herpes ativa, micose, pele queimada de sol ou uso recente de ácidos. Avise ao marcar: remarcar é mais seguro do que insistir." },
        { titulo: "A limpeza profunda deixa marcas?", texto: "Pode haver vermelhidão leve por algumas horas. Extrações são feitas apenas onde há indicação, sem insistir em lesões inflamadas." },
        { titulo: "Quanto dura a esmaltação em gel?", texto: "Varia com o crescimento da unha, a rotina das mãos e o contato frequente com produtos químicos. O intervalo de retorno é combinado no atendimento." },
        { titulo: "Fibra de vidro enfraquece a unha?", texto: "O maior risco está na remoção por arrancamento. Por isso, manutenção e retirada são feitas por quem aplica, com o produto certo." },
        { titulo: "Posso fazer drenagem no pós-operatório?", texto: "Somente com liberação escrita do cirurgião e após avaliação. A intensidade segue a fase da recuperação." },
        { titulo: "Os materiais de unha são esterilizados?", texto: "Instrumentais metálicos passam por limpeza, embalagem individual e autoclave. Lixas e palitos são descartáveis e de uso único." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "Conte o que você precisa antes de escolher o horário.",
      texto: "Diga o procedimento, a região e se há alergia ou tratamento em andamento.",
      cta: "Conversar pelo WhatsApp",
    },
  },
  imagens: Object.fromEntries(
    [
      "hero",
      "protocolo",
      "unhas-1",
      "unhas-2",
      ...[1, 2, 3, 4, 5, 6].map((n) => `galeria-${n}`),
      "equipe-1",
      "equipe-2",
    ].map((slot) => [slot, `/demos/estetica/${slot}.svg`]),
  ),
  imagensAlt: {
    hero: "Alicate, palito, lixa e bloco polidor alinhados sobre a bancada",
    protocolo: "Frasco âmbar, conta-gotas, pote de creme e disco de algodão",
    "unhas-1": "Gel transparente curado sobre placa de metal",
    "unhas-2": "Feixe de fibra de vidro apoiado em um bloco branco",
    "galeria-1": "Pinça de aço de ponta fina",
    "galeria-2": "Frasco âmbar com conta-gotas",
    "galeria-3": "Cabine branca de LED para cura de gel",
    "galeria-4": "Pincel fino de nail art com cabo escuro",
    "galeria-5": "Espátula metálica de extração com duas pontas",
    "galeria-6": "Aquecedor branco com cera âmbar pronta para uso",
    "equipe-1": "Jaleco pendurado",
    "equipe-2": "Avental com pincéis no bolso",
  },
};
