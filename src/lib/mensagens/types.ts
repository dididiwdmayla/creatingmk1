export const MENSAGENS_COLLECTION = "mensagens";

export const MENSAGEM_TEXTO_MAX = 2000;

/**
 * Uma mensagem privada entre dois usuários (coleção /mensagens, um doc por
 * mensagem, ID = UUID). Texto simples, sem anexos. `lidaEm` é carimbada
 * quando o DESTINATÁRIO abre a conversa (GET com ?com= marca as recebidas).
 *
 * Privacidade: mensagem só é visível para deUserId e paraUserId — as rotas
 * escopam TODA leitura pela sessão, sem exceção para admin (papel dá
 * gestão de usuários, não acesso a conversa alheia).
 */
export interface Mensagem {
  /** Também é o ID do doc. */
  id: string;
  deUserId: string;
  paraUserId: string;
  texto: string;
  criadaEm: string;
  /** Ausente = ainda não lida pelo destinatário. */
  lidaEm?: string;
}

/** Resumo de uma conversa para a lista da página /mensagens. */
export interface ConversaResumo {
  comUserId: string;
  ultimaMensagem?: Mensagem;
  /** Mensagens recebidas DESTE usuário ainda sem lidaEm. */
  naoLidas: number;
}

/**
 * A conversa da EQUIPE: uma só, com todo usuário ativo que o admin não tirou.
 * Mora em coleção própria de propósito: nenhuma leitura de `/mensagens` a
 * alcança, e nenhum código dela lê conversa de dois.
 */
export const MENSAGENS_EQUIPE_COLLECTION = "mensagensEquipe";
/** O estado da conversa, num doc só: é o que o número do menu lê. */
export const EQUIPE_COLLECTION = "equipe";
export const EQUIPE_DOC = "conversa";

export interface MensagemEquipe {
  id: string;
  deUserId: string;
  texto: string;
  criadaEm: string;
}

export interface EstadoEquipe {
  /** Quem o admin tirou. Guarda os de FORA: usuário novo já nasce dentro. */
  fora: string[];
  /** Não lidas de cada um. Sobe no envio, zera quando a pessoa abre. */
  naoLidas: Record<string, number>;
  ultimaMensagem?: MensagemEquipe;
}

export interface ParticipanteEquipe {
  id: string;
  nome: string;
  participa: boolean;
}

/** A linha "Equipe" na lista de conversas. */
export interface ResumoEquipe {
  participa: boolean;
  naoLidas: number;
  ultimaMensagem?: MensagemEquipe;
}
