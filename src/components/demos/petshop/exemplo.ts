import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da skin de pet shop (base = variante `escolha`).
 *
 * Regras de cópia, valem aqui e em ./variantes.ts:
 *
 * 1. **Nada que o lead não disse**: sem nota, quantidade de pets, anos de casa,
 *    nome de pessoa, veterinário, câmera, aplicativo, táxi ou promessa de método.
 * 2. **Serve para quem trabalha sozinho e para casa com equipe.** `equipe` fala
 *    de função, nunca de quantas pessoas são.
 * 3. **No máximo uma frase bem-humorada por página.**
 * 4. Preços na escada 99/199/499/999, sempre "a partir de"; são ponto de partida
 *    para o operador. A tosa avulsa é a higiênica (99); a completa só vem com o
 *    banho (199), senão um dos dois sairia de graça na soma.
 * 5. A galeria não inventa nome de bicho: a legenda só existe se o operador
 *    escrever.
 * 6. `numeros` e `depoimentos` nascem vazios. `hero.itens` também: é onde
 *    voltam os fatos curtos que uma demo antiga tenha editado.
 */
const CATALOGO: readonly (readonly [nome: string, precoValor: number])[] = [
  ["Banho", 99],
  ["Tosa higiênica", 99],
  ["Banho e tosa", 199],
  ["Patas e unhas", 99],
  ["Hidratação", 99],
  ["Escovação", 99],
];

/** O mesmo catálogo nas quatro variantes; a descrição é a voz de cada uma. */
export function servicos(descricoes: readonly string[]): DemoServico[] {
  return CATALOGO.map(([nome, precoValor], i) => ({
    nome,
    preco: "",
    precoPrefixo: "a partir de",
    precoValor,
    descricao: descricoes[i],
  }));
}

export const PETSHOP_EXEMPLO: DemoData = {
  nome: "Focinho Feliz",
  slogan: "Banho e tosa para cachorro e gato.",
  servicos: servicos([
    "Lava, seca e escova.",
    "Barriga e região íntima.",
    "Banho completo e corte do pelo todo.",
    "Corte das unhas e aparo do pelo entre os dedos.",
    "Para pelo seco, sem brilho ou que embola fácil.",
    "Tira o pelo solto e desfaz os nós.",
  ]),
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Quem vem hoje? Toque na foto.",
      cta: "Marcar horário",
      ctaSecundaria: "Ver serviços e preços",
      itens: [],
    },
    faixa: {
      itens: [{ titulo: "Cães e gatos" }, { titulo: "Do porte pequeno ao grande" }, { titulo: "Com hora marcada" }],
    },
    numeros: { itens: [] },
    servicos: {
      rotulo: "Serviços",
      titulo: "O que ele precisa?",
      texto: "O valor final depende do porte e da pelagem.",
      cta: "Continuar",
    },
    pedido: {
      rotulo: "Marcar horário",
      titulo: "Confira e mande",
      texto: "O que você já marcou está aqui. Diga o porte e mande. Dia e hora a gente combina na conversa.",
      cta: "Mandar no WhatsApp",
    },
    comoFunciona: {
      rotulo: "Como funciona",
      titulo: "O dia do banho",
      itens: [
        { titulo: "Chegada", texto: "Você conta como ele é: idade, medos, alergia e o corte que quer." },
        { titulo: "Banho", texto: "Molha, ensaboa e enxágua até a água sair limpa." },
        { titulo: "Secagem e tosa", texto: "Pelo seco e escovado primeiro, tesoura depois." },
        { titulo: "Saída", texto: "Você confere o corte antes de levar." },
      ],
    },
    depoimentos: { rotulo: "Depoimentos", titulo: "Quem já trouxe" },
    equipe: {
      rotulo: "Quem cuida",
      titulo: "Cuidado em cada parte",
      itens: [
        { titulo: "Recepção", texto: "Recebe, ouve o que você quer e anota." },
        { titulo: "Banho", texto: "Cuida da água, do shampoo e da orelha." },
        { titulo: "Tosa", texto: "Acerta o comprimento e o acabamento." },
        { titulo: "Entrega", texto: "Mostra como ficou e devolve na guia." },
      ],
    },
    diferenciais: {
      rotulo: "Bom saber",
      titulo: "Antes de marcar",
      itens: [
        { titulo: "Ele tem medo?", texto: "De água, de secador ou de estranhos: conte na mensagem." },
        { titulo: "Pelo embolado", texto: "Mande uma foto. O nó muda o tempo e o tipo de tosa." },
        { titulo: "Alergia ou pele sensível", texto: "Diga o que ele não pode usar." },
        { titulo: "O preço", texto: "O valor é combinado com você antes de começar." },
      ],
    },
    galeria: { rotulo: "Fotos", titulo: "Pelo em dia", itens: [] },
    ctaFinal: {
      titulo: "Vamos marcar?",
      texto: "Mande o dia que fica bom. O horário a gente combina na conversa.",
      cta: "Marcar horário",
    },
    contato: {
      rotulo: "Contato",
      titulo: "Fale com a gente",
      cta: "Chamar no WhatsApp",
      ctaSecundaria: "Traçar rota",
      texto: "Todos os direitos reservados.",
    },
  },
  imagensAlt: {
    hero: "Cachorro de pelo claro, limpo e escovado, olhando para a câmera",
    "servico-1": "Cachorro pequeno molhado dentro da banheira",
    "servico-2": "Cachorro de pé na mesa de tosa",
    "servico-3": "Tesoura aparando o pelo de um cachorro branco",
    "servico-4": "Mão de luva segurando a pata de um cachorro",
    "equipe-1": "Cachorro no banco do carro, chegando",
    "equipe-2": "Cachorro de pelo molhado visto de perto",
    "equipe-3": "Tosadora de costas cuidando de um cachorro branco",
    "equipe-4": "Pessoa de avental brincando com um cachorro no gramado",
    "galeria-1": "Spitz branco com a língua para fora",
    "galeria-2": "Cachorro cinza de orelhas em pé, de boca aberta",
    "galeria-3": "Gato de olhos azuis",
    "galeria-4": "Golden de pelo escovado",
    "galeria-5": "Gato cinza de olhos cor de laranja",
    "galeria-6": "Filhote marrom sentado",
  },
  imagens: Object.fromEntries(
    [
      "hero",
      ...["servico-1", "servico-2", "servico-3", "servico-4"],
      ...["equipe-1", "equipe-2", "equipe-3", "equipe-4"],
      ...["galeria-1", "galeria-2", "galeria-3", "galeria-4", "galeria-5", "galeria-6"],
    ].map((slot) => [slot, `/demos/petshop/${slot}.svg`]),
  ),
};
