/**
 * O SINAL DE INTERESSE da página pública: a pessoa abriu a agenda, e se tocou
 * em confirmar. Nunca o que ela escolheu ou escreveu. A folha avisa por um
 * evento da janela, e o rastreio da visita manda junto do que já mandava.
 */
export const SINAIS_AGENDA = ["abriu", "confirmou"] as const;
export type SinalAgenda = (typeof SINAIS_AGENDA)[number];

export const EVENTO_AGENDA = "radar-agenda";

export const avisarAgenda = (sinal: SinalAgenda): void => {
  window.dispatchEvent(new CustomEvent(EVENTO_AGENDA, { detail: sinal }));
};

/** Como o sinal aparece para a equipe. */
export const ROTULO_SINAL: Record<SinalAgenda, string> = {
  abriu: "Testou o agendamento",
  confirmou: "Testou o agendamento até confirmar",
};

/** "Confirmou" nunca volta a ser só "abriu". */
export const maiorSinal = (antes: SinalAgenda | undefined, novo: SinalAgenda | undefined): SinalAgenda | undefined =>
  antes === "confirmou" ? antes : (novo ?? antes);
