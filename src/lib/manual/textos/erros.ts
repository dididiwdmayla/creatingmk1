/**
 * "Quando algo dá errado". O teste exige um verbete para cada código de erro do
 * sistema e confere que cada mensagem entre aspas existe no código.
 */
export interface ErroDoManual {
  /** O começo ou o miolo da mensagem, como aparece na tela. */
  mensagem: string;
  /** Quando a mensagem é montada com partes que mudam: como ela se lê inteira. */
  naTela?: string;
  fazer: string;
  /** Códigos de erro que esta entrada cobre. */
  codigos?: readonly string[];
}

export const ERROS: readonly ErroDoManual[] = [
  {
    mensagem: "Falha de rede. Verifique sua conexão.",
    fazer: "A internet caiu ou oscilou. Espere um pouco e repita. No editor, use Tentar de novo: o que você escreveu continua na tela.",
    codigos: ["network_error"],
  },
  {
    mensagem: "Sessão ausente ou inválida",
    fazer: "Você saiu, ou a sua senha foi trocada. Copie o que não foi salvo, entre de novo e repita.",
    codigos: ["unauthorized"],
  },
  {
    mensagem: "Ação restrita ao administrador.",
    fazer: "Só o admin faz isso. Peça no Chat.",
    codigos: ["forbidden"],
  },
  {
    mensagem: "Limite",
    naTela: "Limite diário (ou semanal, ou mensal) de buscas atingido",
    fazer: "Você chegou ao seu limite do dia, da semana ou do mês. A mensagem diz quando ele volta. Se for urgente, peça ao admin para aumentar.",
    codigos: ["user_quota_exceeded"],
  },
  {
    mensagem: "Teto mensal atingido para",
    fazer: "A equipe toda chegou ao máximo do mês naquele tipo de consulta. Avise o admin. Continue pelo que não gasta cota.",
    codigos: ["quota_exceeded"],
  },
  {
    mensagem: "O Google não respondeu agora. Tente de novo em alguns minutos.",
    fazer: "Espere alguns minutos e tente mais uma vez. A tentativa que falhou pode ter contado na cota, então não repita em sequência.",
    codigos: ["places_error"],
  },
  {
    mensagem: "O Google recusou o pedido. Não adianta repetir: avise o admin.",
    fazer: "Pare e avise o admin. Preencha os campos à mão enquanto isso.",
  },
  {
    mensagem: "Cole um link do Google Maps, ou escreva o nome e a cidade.",
    fazer: "O texto de Buscar detalhes não serviu. No Google Maps, abra o comércio, toque em Compartilhar e copie o link. Nada foi gasto.",
    codigos: ["entrada_invalida"],
  },
  {
    mensagem: "O Google não achou esse comércio.",
    fazer: "O link ou o nome não levou a um comércio. Confira o nome e a cidade, ou copie o link de novo. Se não der, preencha à mão.",
    codigos: ["not_found"],
  },
  {
    mensagem: "Configuração ou entrada inválida",
    fazer: "Algum campo tem um valor que não é aceito, e a mensagem diz qual. Corrija e repita.",
    codigos: ["validation_error"],
  },
  {
    mensagem: "Falha na geração com IA",
    fazer: "Tente mais uma vez. Se falhar de novo, escreva o texto à mão. Cada tentativa conta na sua cota.",
    codigos: ["ai_error"],
  },
  {
    mensagem: "IA indisponível",
    fazer: "A IA está desligada. Avise o admin e siga escrevendo à mão.",
    codigos: ["ai_unavailable"],
  },
  {
    mensagem: "Geração indisponível",
    fazer: "As capturas estão desligadas. Avise o admin. A demo funciona sem elas.",
    codigos: ["capturas_unavailable", "dispatch_error"],
  },
  {
    mensagem: "Não salvou.",
    fazer: "Leia o motivo ao lado e toque em Tentar de novo. Não feche a página: o que você fez só existe nela.",
  },
  {
    mensagem: "Transição de status inválida",
    fazer: "Alguém mudou o status antes de você. Recarregue a ficha e veja como ele está.",
    codigos: ["invalid_transition"],
  },
  {
    mensagem: "Já há uma execução da automação rodando",
    fazer: "Espere ela terminar e tente de novo. Só o admin vê esta.",
    codigos: ["conflict"],
  },
  {
    mensagem: "Você não está na conversa da equipe. Peça ao admin para entrar.",
    fazer: "Mande uma mensagem direta para o admin.",
  },
  {
    mensagem: "Erro interno.",
    fazer: "Algo falhou no Radar. Recarregue a página e tente uma vez. Se continuar, mande ao admin o nome da tela, o que você tocou e a hora.",
    codigos: ["internal_error"],
  },
];
