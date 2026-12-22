/**
 * Limites do texto gerado por IA para estética e unhas. Entram no prompt da
 * sugestão e no da tradução (`SkinDefinition.regrasTexto`). O que dá
 * credibilidade a esta skin é dizer quando NÃO fazer: a contraindicação e o
 * cuidado posterior moram na descrição de cada serviço e não podem sumir.
 */
export const ESTETICA_REGRAS_TEXTO = [
  "Não prometer nem sugerir resultado, prazo de resultado ou duração garantida.",
  "Não indicar tratamento, não diagnosticar e não afirmar que um procedimento cura ou resolve um problema.",
  "Não remover, encurtar nem suavizar contraindicação: a linha \"Contraindicação\" da descrição do serviço permanece, com todas as condições citadas.",
  "Manter a linha \"Depois\" da descrição do serviço, com o cuidado posterior ao procedimento.",
  "Se o nome do serviço mudar, não inventar contraindicação: escrever que ela é conferida na avaliação.",
  "Não inventar formação, registro profissional, anos de prática, número de atendimentos ou nota.",
  "O texto precisa servir para quem atende sozinho e para quem tem equipe.",
] as const;
