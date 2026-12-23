import type { Intencao } from "../atendente/entender";

/**
 * O que cliente escreve de verdade, do jeito que escreve. A agenda dos testes
 * está numa terça, 6 de janeiro de 2026, às 10h, numa barbearia aberta de
 * segunda a sábado, das 9h às 18h.
 *
 * `diz`: o que a resposta tem de conter. `opcoes`: quantos botões ela traz.
 */
export interface FraseEsperada {
  frase: string;
  intencoes: Intencao[];
  diz?: RegExp;
  opcoes?: number;
  /** Tem de começar por este horário. */
  primeira?: RegExp;
}

export const FRASES: FraseEsperada[] = [
  // Agendar
  { frase: "tem horário amanhã?", intencoes: ["agendar"], diz: /^Amanhã, tenho/, opcoes: 3, primeira: /^Amanhã/ },
  { frase: "tem horario amanha", intencoes: ["agendar"], diz: /^Amanhã, tenho/, opcoes: 3 },
  { frase: "Tem hr pra hj??", intencoes: ["agendar"], diz: /^Hoje, tenho/, opcoes: 3, primeira: /^Hoje/ },
  { frase: "tem vaga hoje a tarde", intencoes: ["agendar"], opcoes: 3, primeira: /^Hoje, 1[2-7]/ },
  { frase: "queria marcar um horario", intencoes: ["agendar"], opcoes: 3 },
  { frase: "quero agendar", intencoes: ["agendar"], opcoes: 3 },
  { frase: "da pra marcar pra sabado de manha?", intencoes: ["agendar"], diz: /^Sábado/, opcoes: 3, primeira: /10 de jan/ },
  { frase: "consegue me encaixar hoje?", intencoes: ["agendar"], opcoes: 3 },
  { frase: "tem horario as 15h amanha?", intencoes: ["agendar"], primeira: /^Amanhã, 15:00/, opcoes: 3 },
  { frase: "amanhã 15:00 ta livre?", intencoes: ["agendar"], primeira: /^Amanhã, 15:00/, opcoes: 3 },
  { frase: "marca pra mim quinta as 3 da tarde", intencoes: ["agendar"], primeira: /8 de jan\., 15:00/, opcoes: 3 },
  { frase: "tem horario domingo?", intencoes: ["agendar"], diz: /^Domingo não abrimos/, opcoes: 3 },
  { frase: "quero cortar o cabelo sexta", intencoes: ["agendar"], diz: /^Sexta-feira/, opcoes: 3 },
  { frase: "tem horaro amnha", intencoes: ["agendar"], diz: /^Amanhã/, opcoes: 3 },
  { frase: "qro agenda um corte", intencoes: ["agendar"], opcoes: 3 },
  { frase: "vc tem horário livre depois de amanhã?", intencoes: ["agendar"], diz: /^Quinta-feira/, opcoes: 3 },
  { frase: "tem algum horário essa semana?", intencoes: ["agendar"], opcoes: 3 },
  { frase: "semana que vem tem vaga?", intencoes: ["agendar"], opcoes: 3, primeira: /1[2-7] de jan/ },
  { frase: "amanhã de manhã", intencoes: ["agendar"], opcoes: 3, primeira: /^Amanhã, (9|10|11):/ },
  { frase: "barba hoje", intencoes: ["agendar"], opcoes: 3 },
  // Preço
  { frase: "quanto é o corte", intencoes: ["preco"], diz: /Corte: R\$\s45,00/ },
  { frase: "qto ta o corte?", intencoes: ["preco"], diz: /Corte: R\$\s45,00/ },
  { frase: "quanto custa a barba", intencoes: ["preco"], diz: /Barba: R\$\s35,00/ },
  { frase: "qual o valor do corte + barba", intencoes: ["preco"], diz: /Corte \+ barba: R\$\s70,00/ },
  { frase: "quanto fica corte e barba?", intencoes: ["preco"], diz: /Corte \+ barba: R\$\s70,00/ },
  { frase: "Quais os preços?", intencoes: ["preco"], diz: /45,00[\s\S]*35,00[\s\S]*70,00/ },
  { frase: "me passa a tabela de preco", intencoes: ["preco"], diz: /45,00/ },
  { frase: "vcs cobram quanto", intencoes: ["preco"], diz: /45,00/ },
  { frase: "qnto custa barbaa", intencoes: ["preco"], diz: /Barba: R\$\s35,00/ },
  { frase: "preço da sobrancelha", intencoes: ["preco"], diz: /Sobrancelha: esse valor é combinado/ },
  { frase: "valor corte infantil?", intencoes: ["preco"], diz: /^Corte infantil: R\$\s40,00/ },
  // Onde
  { frase: "onde fica", intencoes: ["onde"], diz: /Rua das Flores, 120/ },
  { frase: "qual o endereço?", intencoes: ["onde"], diz: /Rua das Flores, 120/ },
  { frase: "me manda a localizacao", intencoes: ["onde"], diz: /Rua das Flores/ },
  { frase: "onde vcs ficam", intencoes: ["onde"], diz: /Rua das Flores/ },
  { frase: "como faço pra chegar ai?", intencoes: ["onde"], diz: /Rua das Flores/ },
  { frase: "manda o end", intencoes: ["onde"], diz: /Rua das Flores/ },
  { frase: "aonde é", intencoes: ["onde"], diz: /Rua das Flores/ },
  { frase: "qual enderço", intencoes: ["onde"], diz: /Rua das Flores/ },
  // Funcionamento
  { frase: "vcs abrem sábado", intencoes: ["funcionamento"], diz: /^Sábado abrimos: 9:00–18:00/ },
  { frase: "abre domingo?", intencoes: ["funcionamento"], diz: /^Domingo não abrimos/ },
  { frase: "ta aberto agora?", intencoes: ["funcionamento"], diz: /abertos agora, até 18:00/ },
  { frase: "tão abertos?", intencoes: ["funcionamento"], diz: /abertos agora/ },
  { frase: "que horas vcs fecham hoje", intencoes: ["funcionamento"], diz: /^Hoje abrimos: 9:00–18:00/ },
  { frase: "até que horas atende", intencoes: ["funcionamento"], diz: /18:00/ },
  { frase: "qual o horario de funcionamento", intencoes: ["funcionamento"], diz: /Seg–Sáb: 9:00–18:00[\s\S]*Dom: fechado/ },
  { frase: "atende no sabado?", intencoes: ["funcionamento"], diz: /^Sábado abrimos/ },
  { frase: "abrem que horas amanha", intencoes: ["funcionamento"], diz: /^Amanhã abrimos/ },
  { frase: "vcs trabalham de domingo", intencoes: ["funcionamento"], diz: /^Domingo não abrimos/ },
  { frase: "funcionam no fim de semana?", intencoes: ["funcionamento"], diz: /Sábado abrimos[\s\S]*Domingo não abrimos/ },
  // Serviços
  { frase: "quais serviços vcs fazem", intencoes: ["servicos"], opcoes: 5 },
  { frase: "o que vocês fazem?", intencoes: ["servicos"], opcoes: 5 },
  { frase: "vcs fazem barba?", intencoes: ["servicos"], diz: /Barba: R\$\s35,00/ },
  // Conversa
  { frase: "oi", intencoes: ["saudacao"], diz: /Barbearia do Teste/, opcoes: 3 },
  { frase: "Oiii bom diaa", intencoes: ["saudacao"], opcoes: 3 },
  { frase: "boa tarde, tudo bem?", intencoes: ["saudacao"], opcoes: 3 },
  { frase: "obrigado!", intencoes: ["obrigado"], diz: /Por nada/ },
  { frase: "vlw", intencoes: ["obrigado"], diz: /Por nada/ },
  // Duas coisas de uma vez
  { frase: "oi, quanto é o corte e onde fica?", intencoes: ["preco", "onde"], diz: /45,00[\s\S]*Rua das Flores/ },
  { frase: "bom dia, qual o valor da barba e tem horario amanha?", intencoes: ["preco", "agendar"], diz: /35,00[\s\S]*Amanhã/, opcoes: 3 },
  { frase: "Boa noite! tem horario pra hoje?", intencoes: ["agendar"], diz: /^Hoje/, opcoes: 3 },
  // Mexer no que já existe (aqui, sem nada marcado)
  { frase: "quero desmarcar", intencoes: ["cancelar"], diz: /Não encontrei horário marcado/, opcoes: 3 },
  { frase: "preciso mudar o horario", intencoes: ["remarcar"], diz: /Não encontrei/, opcoes: 3 },
  { frase: "nao vou conseguir ir amanha", intencoes: ["cancelar"], diz: /Não encontrei/ },
  { frase: "que horas é o meu?", intencoes: ["meuHorario"], diz: /Não encontrei/ },
  // O que é de gente
  { frase: "quero falar com alguém", intencoes: ["pessoa"], diz: /Vou chamar alguém da equipe/ },
  { frase: "me liga", intencoes: ["pessoa"], diz: /Vou chamar alguém/ },
  { frase: "vcs garantem que fica bom?", intencoes: ["promessa"], diz: /não dá para falar de resultado/ },
  { frase: "quanto tempo dura", intencoes: ["promessa"], diz: /não dá para falar de resultado nem de prazo/ },
  { frase: "faz desconto?", intencoes: ["promessa"], diz: /Vou chamar alguém/ },
  { frase: "vcs tem vaga de emprego?", intencoes: [], diz: /Vou chamar alguém/ },
  { frase: "meu cachorro sumiu", intencoes: [], diz: /Vou chamar alguém/ },
  { frase: "qual a senha do wifi", intencoes: [], diz: /Vou chamar alguém/ },
  { frase: "asdfgh", intencoes: [], diz: /Vou chamar alguém/ },
];
