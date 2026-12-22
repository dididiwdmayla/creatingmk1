import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { ESTETICA_EXEMPLO } from "./exemplo";
import { ESTETICA_SECOES } from "./secoes";
import { AZULEJO, DIA, LEQUE, TOALHA } from "./themes";

/**
 * As variantes da `estetica-estudio-nove`: quatro negócios, não quatro cores.
 * Paleta e fonte moram em ./themes.ts e o desenho em ./desenhos/; aqui ficam
 * a ordem das seções e a cópia própria, por cima do exemplo base.
 *
 * A quantidade de itens por seção e os slots são os MESMOS em todas, por
 * contrato. A cópia obedece às regras de ./exemplo.ts.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: DIA,
    nome: "Dia — Bancada em Papel Pautado",
    descricao:
      "Papel pautado, instrumento medido e âmbar. Fichas de serviço em grade, faixa de higiene logo na abertura. Conversão fiel do material bruto; é o default.",
    fundo: "claro",
    ordem: ["hero", "credenciais", "servicos", "unhas", "protocolo", "galeria", "equipe", "precos", "duvidas", "contato"],
  },
  {
    theme: LEQUE,
    nome: "Leque — Mostruário de Cores",
    descricao:
      "Rosa de esmalte e um mostruário que se abre em leque sob o nome. Cada serviço é uma ponta pintada, numa cartela que corre para o lado no celular.",
    fundo: "claro",
    ordem: ["hero", "servicos", "galeria", "unhas", "precos", "credenciais", "protocolo", "equipe", "duvidas", "contato"],
    slogan: "Escolha o seu cuidado. O resto é com a gente.",
    textos: {
      hero: { rotulo: "Pele, corpo e unhas", texto: "Do desenho da sobrancelha à cor da unha: cada atendimento com hora marcada, valor inicial à vista e cuidado explicado.", cta: "Marcar meu horário" },
      servicos: { titulo: "Puxe uma cor do leque.", texto: "Cada ponta é um serviço, com duração, valor inicial, quando adiar e o que fazer depois.", cta: "Perguntar sobre um serviço" },
      galeria: { rotulo: "Mesa", titulo: "O que fica em cima da mesa.", texto: "Ferramenta limpa, produto certo e luz na medida." },
      unhas: { titulo: "Por baixo da cor, estrutura.", texto: "Antes do esmalte vem a leitura da unha natural. Gel e fibra entram em camadas finas, conferidas de lado, de frente e contra a luz." },
      precos: { titulo: "De quanto a gente parte.", texto: "O valor final é combinado antes de abrir o primeiro frasco." },
      credenciais: { rotulo: "Cuidados", titulo: "Bonito é ser bem cuidado." },
      protocolo: { titulo: "Do oi ao retorno.", texto: "O serviço muda. O cuidado, não." },
      equipe: { titulo: "Mãos para cada parte.", texto: "Quem começa o atendimento vai com você até o fim." },
      duvidas: { titulo: "Antes de marcar, pergunte." },
      contato: { titulo: "Qual vai ser o próximo cuidado?", texto: "Conte o que você quer fazer e se há alergia ou tratamento em andamento.", cta: "Chamar no WhatsApp" },
    },
  },
  {
    theme: AZULEJO,
    nome: "Azulejo — Sala Revestida",
    descricao:
      "O nome assentado em azulejos, uma letra por peça, sobre verde-piscina com rejunte à vista. Serviços em xadrez de peças coloridas. Direto e muito visível.",
    fundo: "claro",
    ordem: ["hero", "protocolo", "servicos", "credenciais", "unhas", "precos", "galeria", "duvidas", "equipe", "contato"],
    slogan: "Tudo limpo, tudo à vista, tudo no lugar.",
    textos: {
      hero: { rotulo: "Estética corporal, facial e unhas", texto: "Um lugar claro para cuidar da pele, do corpo e das unhas, com etapas explicadas e hora marcada.", cta: "Reservar horário" },
      protocolo: { titulo: "Quatro peças, sempre nesta ordem.", texto: "Nenhuma etapa começa antes de a anterior estar firme." },
      servicos: { titulo: "Cada serviço, uma peça.", texto: "O que inclui, quando adiar e como cuidar depois. O valor inicial está em cada peça.", cta: "Tirar uma dúvida" },
      credenciais: { rotulo: "Higiene", titulo: "Limpeza que se vê." },
      unhas: { titulo: "Unha também é construção.", texto: "Base conferida, camada fina, acabamento nivelado. O brilho é a última etapa." },
      precos: { titulo: "Valores de partida.", texto: "O orçamento é fechado na avaliação, antes de começar." },
      galeria: { rotulo: "Ferramentas", titulo: "Seis peças da bancada.", texto: "O que usamos, limpo e separado por atendimento." },
      duvidas: { titulo: "Perguntas de quem vem pela primeira vez." },
      equipe: { titulo: "Quem recebe você.", texto: "A mesma pessoa avalia, atende e orienta." },
      contato: { titulo: "Falta só o seu horário.", texto: "Escreva o serviço, a região e se há alergia ou tratamento em andamento.", cta: "Escrever no WhatsApp" },
    },
  },
  {
    theme: TOALHA,
    nome: "Toalha — Algodão e Pausa",
    descricao:
      "Azul-profundo e uma toalha pendurada com o nome no centro. Serviços empilhados como toalhas dobradas, tudo no eixo e com respiro. Calma, para quem vende pausa.",
    fundo: "escuro",
    ordem: ["hero", "equipe", "servicos", "protocolo", "unhas", "credenciais", "galeria", "precos", "duvidas", "contato"],
    slogan: "Chegue com pressa. Saia sem ela.",
    textos: {
      hero: { rotulo: "Cuidado para pele, corpo e mãos", texto: "Um horário reservado só para você, com avaliação no começo e orientação na saída.", cta: "Reservar um horário" },
      equipe: { titulo: "Quem está aqui para cuidar", texto: "O atendimento é acompanhado do começo ao fim pela mesma pessoa." },
      servicos: { titulo: "Escolha a sua pausa", texto: "Tempo reservado, valor inicial e os cuidados de antes e depois de cada atendimento.", cta: "Conversar sobre um serviço" },
      protocolo: { titulo: "Como o tempo passa aqui", texto: "Sem correria entre uma etapa e outra." },
      unhas: { rotulo: "Mãos", titulo: "Mãos sem pressa", texto: "A estrutura é feita em camadas finas, no formato da sua unha, com o tempo que cada camada pede." },
      credenciais: { rotulo: "Cuidados", titulo: "O que já está pronto quando você chega" },
      galeria: { rotulo: "Prateleira", titulo: "Na prateleira", texto: "Cada coisa limpa, guardada e pronta para o próximo horário." },
      precos: { titulo: "Para reservar com calma", texto: "Valores de partida. O total é confirmado antes de começar." },
      duvidas: { titulo: "Se ficou alguma pergunta" },
      contato: { titulo: "Vamos separar o seu horário", texto: "Conte do que você precisa e se há alergia, gestação ou tratamento em andamento.", cta: "Reservar pelo WhatsApp" },
    },
  },
];

export const ESTETICA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...ESTETICA_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        secoes: Object.fromEntries(
          Object.entries(ESTETICA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/estetica/${d.theme.id}.jpg`,
    },
    ESTETICA_SECOES,
  ),
);
