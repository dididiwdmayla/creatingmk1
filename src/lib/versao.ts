/**
 * Qual publicação está no ar: "No ar: versão de 28/12 às 05:43 · 02c326f".
 * Serve para quem fez o merge ver se a Vercel publicou — um build que falha
 * deixa a versão anterior no ar, sem nenhum sinal na tela.
 *
 * Os dois valores são gravados no BUILD (`env` em next.config.ts). Sem o
 * commit, que só a Vercel informa, é "versão local".
 */
export function linhaDaVersao(
  commit: string | undefined = process.env.VERSAO_COMMIT,
  em: string | undefined = process.env.VERSAO_EM,
): string {
  if (!commit || !em) return "versão local";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(em))
      .map(({ type, value }) => [type, value]),
  );
  return `No ar: versão de ${p.day}/${p.month} às ${p.hour}:${p.minute} · ${commit.slice(0, 7)}`;
}
