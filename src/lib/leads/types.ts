import type { LeadCapturas } from "@/lib/demos/capturas/estado";
import type { SinalAgenda } from "@/lib/demos/sinalAgenda";
import type { EnvioCanal, LeadDemo } from "@/lib/demos/types";
import type { DetalhesLugar, FaixaHorario } from "@/lib/places/client";

export const LEADS_COLLECTION = "leads";

export const LEAD_STATUSES = ["novo", "contactado", "respondeu", "fechado"] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** O nome de cada status na tela. */
export const ROTULO_STATUS: Record<LeadStatus, string> = {
  novo: "Novo",
  contactado: "Contactado",
  respondeu: "Respondeu",
  fechado: "Fechado",
};

/**
 * Transições válidas: novo → contactado → respondeu → fechado,
 * e contactado → fechado direto (não respondeu, desisti).
 */
export const VALID_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  novo: ["contactado"],
  contactado: ["respondeu", "fechado"],
  respondeu: ["fechado"],
  fechado: [],
};

export interface Lead {
  /** Também é o ID do doc em /leads — dedupe natural entre buscas. */
  placeId: string;
  nome: string;
  endereco?: string;
  location?: { lat: number; lng: number };
  status: LeadStatus;
  /** Contexto da última busca que retornou este lead. */
  busca?: {
    nicho: string;
    subNicho?: string;
    regiao: string;
    em: string;
    /**
     * Idioma-alvo (BCP-47) da região geocodificada — ver "Idioma da IA na
     * demo": a sugestão de tema/textos do Gemini usa este idioma (default
     * "pt-BR"). Ausente em leads de antes da feature ou sem busca.
     */
    idioma?: string;
  };
  /** IDs de /buscas em que o lead apareceu — só cresce, nunca é sobrescrito. */
  buscaId?: string[];
  /**
   * O Google retornou ALGUMA URL para o lugar (busca qualificada ou
   * enriquecimento). Na busca qualificada é sempre definitivo: o campo foi
   * pedido no mask, então ausência de websiteUri = false. undefined =
   * desconhecido (busca básica sem enriquecer).
   */
  temSite?: boolean;
  siteUrl?: string;
  /**
   * Classificação da URL (src/lib/site-proprio.ts): true = site próprio;
   * false = SEM site próprio — ou não tem URL nenhuma, ou a URL é rede
   * social/WhatsApp/agregador (lead quente do mesmo jeito); undefined
   * (ausente no doc) = desconhecido. Filtro "Site próprio" usa este campo.
   */
  siteProprio?: boolean;
  /** Da busca qualificada (telefones no Text Search). undefined = desconhecido. */
  temTelefone?: boolean;
  telefone?: string;
  /** Base do link wa.me — o botão WhatsApp funciona sem enriquecer. */
  telefoneIntl?: string;
  /**
   * O número não tem WhatsApp — descoberto ao tentar enviar (a fila confirma
   * `invalido`) ou marcado à mão na ficha. Tira o lead da fila de envio para
   * sempre, sem descartá-lo: o lead continua na base, com demo e capturas,
   * porque o número pode ser corrigido depois. Ausente = false; reversível
   * pela ficha, que é onde se conserta um erro de marcação.
   */
  telefoneInvalido?: boolean;
  /** Anotação curta editável direto no card da lista. */
  notas?: string;
  favorito?: boolean;
  /** Descarte suave: não deleta; vai pro fim da lista com listra. Reversível. */
  descartado?: boolean;
  /**
   * SELEÇÃO DELIBERADA DO OPERADOR para a fila de envio — "adicionar à fila",
   * na ficha. Ausente = false; reversível pela mesma ficha.
   *
   * O que ela FURA são os filtros de POLÍTICA: `nichosPermitidos` e a ordem
   * natural (dentro do mesmo nível de janela, o manual vem antes do FIFO por
   * `criadoEm` — ver `ordenarCandidatos` em `lib/fila/selecao.ts`).
   *
   * O que ela NÃO FURA são os filtros FÍSICOS — demo, captura pronta,
   * telefone, fuso. Esses não são regra, são a AUSÊNCIA da coisa que seria
   * enviada: sem captura não existe `printUrl` e o ciclo quebra no aparelho.
   * Um lead marcado sem essas peças aparece na fila como PENDENTE, com o
   * motivo visível (ver `MOTIVOS_FISICOS` em `lib/fila/estado.ts`), e nunca é
   * entregue por `/api/fila/proximo`.
   *
   * Também não fura o resto da peneira estrutural (`status`,
   * `contactadoForaDaFila`, `descartado`, `telefoneInvalido`): ali não falta
   * peça, houve decisão. `descartado` em especial NÃO pode ser furado — a
   * única ação do balão da fila é justamente descartar, e um descarte que o
   * manual atropelasse não removeria nada.
   */
  filaManual?: boolean;
  enriquecido: boolean;
  detalhes?: DetalhesLugar & { enriquecidoEm: string; enriquecidoPor?: string };
  /**
   * Horário de funcionamento estruturado (SKU detailsProHours, tier Pro,
   * contador PRÓPRIO — separado de `detalhes`/`enriquecido`). Chamado junto
   * do enriquecimento quando o lead ainda não tinha nenhum dos dois; leads
   * já enriquecidos ANTES desta feature buscam via botão dedicado
   * ("buscar horários"). Ausente = nunca buscado (nem tentado, nem falhou).
   */
  horarios?: {
    faixas: FaixaHorario[];
    utcOffsetMinutes?: number;
    obtidoEm: string;
  };
  /**
   * Configuração da demo personalizada (Forja de Demos): skin, tema e
   * overrides de conteúdo. O upsert da busca nunca toca neste campo.
   */
  demo?: LeadDemo;
  contato?: {
    primeiroContatoEm?: string;
    /** Usuário que marcou o lead como contactado (métricas por usuário). */
    primeiroContatoPor?: string;
    respondeuEm?: string;
    fechadoEm?: string;
    /**
     * Vendedor do fechamento — default o usuário que marcou "fechado";
     * admin pode ajustar depois (ver ajustarVendidoPor). Base do card
     * "Fechamentos do mês" por usuário.
     */
    fechadoPor?: string;
  };
  /**
   * Selo "já contatou este lead": carimbado ao CLICAR no botão WhatsApp,
   * independente do fluxo de status (`contato` acima) — primeiro clique
   * prevalece, nunca sobrescrito. Visível em card/ficha/hoje pra evitar
   * contato duplicado entre colegas.
   */
  seloContato?: {
    userId: string;
    em: string;
    /**
     * De onde o selo veio quando NÃO foi um clique nem uma confirmação da
     * fila: `"reconciliacao"` = marcado pela reconciliação do painel "Fila
     * de envio" (envio provável, nunca confirmado — ver
     * `lib/fila/reconciliacao.ts`); `"revisao"` = o operador conferiu, na
     * lista de revisão da fila, que a mensagem saiu (`lib/fila/revisao.ts`).
     * Ausente = o caminho normal.
     */
    origem?: "reconciliacao" | "revisao";
  };
  /**
   * Histórico de disparos pelo WhatsApp (ficha e /hoje) — cada clique no
   * botão soma uma entrada aqui, ao contrário de `seloContato` (só o
   * primeiro). Guarda a hora LOCAL do lead no momento do disparo — só o
   * REGISTRO por enquanto, para comparar taxa de resposta por janela no
   * futuro (nenhuma análise ainda). Ver `registrarSeloContato` em repo.ts e
   * `horarioLocalNoDisparo` em `lib/leads/janelaContato.ts`.
   */
  registrosEnvio?: RegistroEnvioContato[];
  /**
   * Visitas à demo pública (/demo/{placeId}) — só cresce, uma entrada por
   * carregamento com um `?t=` de envio válido (URL sem token, de "Copiar
   * link"/"Abrir demo", nunca gera entrada). `interna` = o navegador tinha
   * cookie de sessão válido (provável preview de alguém do time, não o
   * lead) — ver registrarVisitaDemo em repo.ts. `duracaoSegundos` e
   * `scrollPercent` chegam depois, via beacon no unload da página
   * (POST /api/demo-visita), e podem nunca chegar (aba fechada à força,
   * navegador sem sendBeacon).
   */
  demoVisitas?: DemoVisita[];
  /**
   * Última geração de capturas da demo (prints de prospecção) — estado,
   * horário de geração e a referência das imagens no Storage. Escrito pela
   * rota que enfileira e pelo workflow que roda o motor; ver
   * "Capturas por âncora de seção" em ARCHITECTURE.md. Ausente = nunca
   * gerou.
   */
  capturas?: LeadCapturas;
  /**
   * O LEAD FIXO DE TESTE — alvo estável do disparo de teste da fila
   * (`lib/fila/leadTeste.ts`). Ausente = lead normal.
   *
   * Ele não é um negócio real, então não pode entrar em NENHUM agregado:
   * penetração de site por nicho/cidade, métricas do painel, rollup por
   * integrante, listagens, /hoje, /mundo, /demos e o pool da fila de envio
   * o excluem na origem. Um lead de teste somado à penetração envenena, em
   * silêncio, um número que é usado como argumento de venda.
   *
   * Também nunca entra no pool da fila real: o alvo do teste é escolhido na
   * tela, e um lead de teste elegível à noite mandaria mensagem de verdade.
   */
  leadDeTeste?: boolean;
  /**
   * O operador REPROVOU a demo que a automação do estoque fez para este
   * lead (`decidirAprovacaoDemo`). Marca do LEAD, não da demo, de propósito:
   * o planejador nunca mais o escolhe, mesmo que a demo seja apagada depois
   * — senão o lead voltaria a "sem demo" e a automação refaria a mesma demo
   * toda noite. Ausente = nunca reprovado.
   */
  automacaoReprovada?: { em: string; por?: string };
  /**
   * A demo que a automação fez para este lead VENCEU sem ser enviada e foi
   * apagada pela varredura da execução diária (`lib/automacao/varredura.ts`).
   * Mesma ideia de `automacaoReprovada`: marca do LEAD, para o planejador
   * nunca mais escolhê-lo — sem isto ele voltaria a "sem demo" e a
   * automação refaria a demo na noite seguinte, para sempre. O lead
   * continua disponível para demo manual. Ausente = nunca expirou.
   */
  automacaoExpirada?: {
    /** Quando a demo foi apagada. */
    em: string;
    /** `demo.criadoEm` da demo apagada — o relógio do prazo. */
    demoCriadaEm: string;
    skinId: string;
    /** A aprovação no instante da exclusão (aprovada e não enviada também vence). */
    aprovacao?: "pendente" | "aprovada" | "reprovada";
    /** A execução da automação cuja varredura apagou. */
    execucaoId: string;
    /**
     * A limpeza do Storage (capturas e uploads da demo) ainda não terminou.
     * Gravado NA MESMA transação que apaga a demo e limpo depois que os
     * arquivos saem — se a função morrer ou o Storage falhar no meio, a
     * próxima varredura tenta de novo. Nada pago ou órfão sobra.
     */
    storagePendente?: boolean;
  };
  criadoEm: string;
  atualizadoEm: string;
}

/**
 * Um disparo pelo WhatsApp — ver `Lead.registrosEnvio`. Ausência de
 * `horaLocalLead`/`diaSemanaLocalLead` = fuso do lead desconhecido naquele
 * momento (sem utcOffsetMinutes do enriquecimento nem país derivável do
 * endereço) — melhor faltar o dado do que gravar hora local errada.
 */
export interface RegistroEnvioContato {
  /** Instante UTC do disparo (ISO). */
  em: string;
  /** Hora local do lead no disparo, "HH:MM" (24h). */
  horaLocalLead?: string;
  /** Dia da semana local do lead no disparo (0=domingo…6=sábado). */
  diaSemanaLocalLead?: number;
  /** Mesmo sentido de `seloContato.origem`: ausente = clique ou confirmação da fila. */
  origem?: "reconciliacao" | "revisao";
}

/** Uma visita registrada à demo pública do lead — ver `Lead.demoVisitas`. */
export interface DemoVisita {
  id: string;
  /** Início da visita (ISO). */
  em: string;
  interna: boolean;
  /**
   * `geradoEm` do envio (LeadDemo.envios) cujo token esta visita consumiu —
   * ausente se a URL não trazia um token reconhecido (ex.: token de antes
   * de uma exclusão/recriação da demo).
   */
  envioEm?: string;
  /** Canal do envio correspondente (ver `envioEm`) — mesma ausência-condição. */
  canal?: EnvioCanal;
  duracaoSegundos?: number;
  /** 0–100, maior profundidade de scroll atingida na visita. */
  scrollPercent?: number;
  /** Abriu a agenda do site, ou chegou a confirmar. Nunca o que escolheu. */
  agenda?: SinalAgenda;
  /**
   * Geolocalização por IP dos cabeçalhos `x-vercel-ip-*` (só em produção na
   * Vercel — ausente em dev/self-host). Puramente INFORMATIVO na timeline
   * da ficha, nunca usado pra classificar `interna` (ver requestEhInterna
   * em app/demo/[leadId]/page.tsx). Ausente = nenhum cabeçalho chegou.
   */
  geo?: {
    pais?: string;
    regiao?: string;
    cidade?: string;
  };
}
