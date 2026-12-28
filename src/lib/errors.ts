/**
 * Erros de domínio do app. Cada um mapeia para um HTTP status fixo em
 * src/lib/http.ts (o contrato de rotas do ARCHITECTURE.md).
 */

export class ValidationError extends Error {
  readonly code = "validation_error";

  constructor(readonly problemas: string[]) {
    super(`Configuração ou entrada inválida: ${problemas.join("; ")}`);
    this.name = "ValidationError";
  }
}

/**
 * O que a pessoa digitou não serve, e a mensagem já é o texto da tela: diz o
 * que fazer, sem o prefixo técnico de `ValidationError`. 400.
 */
export class EntradaInvalidaError extends Error {
  readonly code = "entrada_invalida";

  constructor(message: string) {
    super(message);
    this.name = "EntradaInvalidaError";
  }
}

export class UnauthorizedError extends Error {
  readonly code = "unauthorized";

  constructor(message = "Sessão ausente ou inválida. Faça login em /login.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  readonly code = "forbidden";

  constructor(message = "Ação restrita ao administrador.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  readonly code = "not_found";

  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

/**
 * O recurso está ocupado por outra operação em curso — hoje, a trava da
 * automação do estoque (duas execuções nunca rodam juntas). 409.
 */
export class ConflictError extends Error {
  readonly code = "conflict";

  constructor(
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ConflictError";
  }
}

export class InvalidTransitionError extends Error {
  readonly code = "invalid_transition";

  constructor(
    readonly de: string,
    readonly para: string,
  ) {
    super(`Transição de status inválida: "${de}" → "${para}".`);
    this.name = "InvalidTransitionError";
  }
}
