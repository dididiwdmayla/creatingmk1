import type { NivelIA } from "@/lib/ai/nivel";
import type { TemaApp } from "@/lib/tema";
import type { PaineisConfigAbertos, PreferenciasListas } from "./preferencias";

export const USUARIOS_COLLECTION = "usuarios";

export const PAPEIS = ["admin", "membro"] as const;

export type Papel = (typeof PAPEIS)[number];

/**
 * Limites individuais de cota (buscas/enriquecimentos/gerações de IA), três
 * janelas independentes por tipo. Campo ausente = sem limite naquela
 * janela. Nunca editável pelo próprio usuário — só via rota admin
 * (atualizarUsuario/PATCH /api/usuarios/[id]).
 */
export interface LimitesUsuario {
  buscasDia?: number;
  buscasSemana?: number;
  buscasMes?: number;
  enriquecimentosDia?: number;
  enriquecimentosSemana?: number;
  enriquecimentosMes?: number;
  geracoesIADia?: number;
  geracoesIASemana?: number;
  geracoesIAMes?: number;
}

export const CAMPOS_LIMITE_USUARIO = [
  "buscasDia",
  "buscasSemana",
  "buscasMes",
  "enriquecimentosDia",
  "enriquecimentosSemana",
  "enriquecimentosMes",
  "geracoesIADia",
  "geracoesIASemana",
  "geracoesIAMes",
] as const satisfies readonly (keyof LimitesUsuario)[];

/**
 * Meta de prospecção por integrante (opcional, dia/semana — sem mês: é
 * indicador de ritmo, não teto de custo). "Prospecção" reaproveita o
 * contador `buscas` de usage_users (cada busca executada é uma prospecção
 * nova) — mesma convenção de fuso/semana das cotas individuais
 * (America/Sao_Paulo, semana começa na segunda). Nunca bloqueia nada.
 */
export interface MetasUsuario {
  prospeccoesDia?: number;
  prospeccoesSemana?: number;
}

export const CAMPOS_META_USUARIO = [
  "prospeccoesDia",
  "prospeccoesSemana",
] as const satisfies readonly (keyof MetasUsuario)[];

/**
 * Um usuário do app (coleção /usuarios). O seed inicial (primeiro login
 * após a migração) cria o admin — com a APP_PASSWORD atual como senha — e
 * dois membros SEM senha (o admin define via /config). Usuário sem
 * senhaHash ou com ativo=false não consegue logar.
 */
export interface Usuario {
  /** Também é o ID do doc: "admin"/"membro-1"/"membro-2" no seed, UUID nos criados depois. */
  id: string;
  /** Nome de login (único, comparado sem caixa). */
  nome: string;
  papel: Papel;
  ativo: boolean;
  /** "pbkdf2:{iterações}:{saltHex}:{hashHex}" — ausente = senha não definida. */
  senhaHash?: string;
  /**
   * Versão de sessão: entra no token assinado do cookie; redefinir senha,
   * desativar ou trocar o papel incrementa e derruba as sessões antigas
   * DESTE usuário (sem estado de sessão no banco).
   */
  sessao: number;
  /**
   * Última vez que ESTE usuário carregou a fila do dia (/hoje). O delta de
   * "leads novos" é por usuário: novos = criados depois deste carimbo.
   * Atualizado pelo próprio GET /api/hoje.
   */
  ultimaVisitaEm?: string;
  /** Cotas individuais de buscas/enriquecimentos/gerações de IA. Ausente = sem limite algum. */
  limites?: LimitesUsuario;
  /** Meta de prospecção (dia/semana), definida pelo admin. Ausente = sem meta. */
  metas?: MetasUsuario;
  /**
   * Última posição do slider da calculadora de precificação (700–10.000,
   * BRL) — self-service, atualizado pelo próprio PUT /api/precificacao/slider
   * a cada mudança. Ausente = ainda não mexeu no slider.
   */
  ultimoPrecoBaseSlider?: number;
  /**
   * Último nível de intervenção da IA escolhido na Forja ("toque-leve" |
   * "equilibrado" | "completo") — self-service, atualizado a cada geração
   * (checkbox do passo de escolha ou botão "Gerar com IA" do editor).
   * Ausente = ainda não escolheu (a UI cai no padrão de ./ai/nivel.ts).
   */
  ultimoNivelIA?: NivelIA;
  /**
   * Faixa fixa de progresso de metas (topo do app) minimizada por este
   * usuário — self-service, persistido para sobreviver entre sessões e
   * dispositivos. Ausente = expandida (padrão).
   */
  metaFaixaMinimizada?: boolean;
  /**
   * Id da entrada mais nova de "O que mudou" que este usuário já viu no
   * `/manual`: é a última visita dele. Ausente = nunca abriu.
   */
  manualVistoAte?: string;
  /**
   * Preferências das LISTAS longas (/leads e /buscas): grupos dobrados por
   * tela e o modo compacto dos leads — self-service, gravado pelo próprio
   * PUT /api/preferencias/listas. É o que faz a compactação sobreviver a
   * recarga, deep link e troca de aparelho, em vez de morrer na
   * querystring da página. Ausente = PREFERENCIAS_LISTAS_PADRAO.
   */
  preferenciasListas?: PreferenciasListas;
  /**
   * Ids dos painéis ABERTOS da /config — self-service, gravado pelo próprio
   * PUT /api/preferencias/paineis. Guarda os abertos porque a página nasce
   * com TUDO fechado (um cabeçalho com resumo por painel); ausente ou vazio
   * = nenhum aberto, que é o padrão. Ver "Painéis colapsáveis da /config".
   */
  paineisConfigAbertos?: PaineisConfigAbertos;
  /**
   * Tema da PLATAFORMA escolhido por ESTE usuário (ver lib/tema.ts) —
   * self-service, atualizado pelo próprio PUT /api/tema. É o que torna a
   * escolha pessoal em vez de global: cada integrante tem o seu, sobre a
   * mesma base compartilhada. Ausente = TEMA_PADRAO.
   */
  tema?: TemaApp;
  /**
   * WhatsApp Business que responde nas apresentações deste usuário, só
   * dígitos com DDI (ver "WhatsApp de verdade" no ARCHITECTURE.md). Definido
   * pelo admin em /config. Ausente = a opção aparece desligada.
   */
  numeroApresentacao?: string;
  criadoEm: string;
  atualizadoEm: string;
}

/** Usuário sem o hash — o único formato que as rotas devolvem ao cliente. */
export type UsuarioPublico = Omit<Usuario, "senhaHash"> & { temSenha: boolean };

export function publico(usuario: Usuario): UsuarioPublico {
  const { senhaHash, ...resto } = usuario;
  return { ...resto, temSenha: Boolean(senhaHash) };
}
