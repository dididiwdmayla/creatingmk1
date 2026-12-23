/**
 * O som de "chegou agendamento": duas notas geradas na hora, sem arquivo a
 * baixar (funciona sem rede). O navegador só deixa soar depois de um toque;
 * por isso `ativar` tem de ser chamado dentro de um.
 */

let contexto: AudioContext | undefined;

function nota(ctx: AudioContext, frequencia: number, inicio: number, duracao: number): void {
  const oscilador = ctx.createOscillator();
  const volume = ctx.createGain();
  oscilador.type = "triangle";
  oscilador.frequency.value = frequencia;
  volume.gain.setValueAtTime(0.0001, inicio);
  volume.gain.exponentialRampToValueAtTime(0.5, inicio + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  oscilador.connect(volume).connect(ctx.destination);
  oscilador.start(inicio);
  oscilador.stop(inicio + duracao + 0.05);
}

/** Dentro de um toque: libera o áudio. `false` = este navegador não toca. */
export async function ativarSom(): Promise<boolean> {
  try {
    contexto ??= new AudioContext();
    await contexto.resume();
    return contexto.state === "running";
  } catch {
    return false;
  }
}

/** Toca se o som já foi liberado; senão fica quieto. Nunca lança. */
export function tocarChegada(): void {
  const ctx = contexto;
  if (!ctx) return;
  // O iOS suspende o áudio quando a tela apaga ou o app vai para trás.
  void ctx
    .resume()
    .then(() => {
      nota(ctx, 880, ctx.currentTime, 0.35);
      nota(ctx, 1318.5, ctx.currentTime + 0.13, 0.6);
    })
    .catch(() => {});
}

/** Uma nota só: chegou mensagem numa conversa que já está acontecendo. */
export function tocarMensagem(): void {
  const ctx = contexto;
  if (!ctx) return;
  void ctx
    .resume()
    .then(() => nota(ctx, 740, ctx.currentTime, 0.22))
    .catch(() => {});
}

export function vibrar(): void {
  try {
    navigator.vibrate?.([90, 60, 140]);
  } catch {
    // Sem permissão ou sem motor: a animação já avisou.
  }
}
