/**
 * Mola amortecida que persegue um ponto — o suficiente do `useSpring` para
 * os cursores personalizados. O laço só existe enquanto a mola se mexe:
 * mouse parado e mola assentada, nenhum quadro é pedido.
 */
export function criarMola(
  { rigidez, amortecimento, massa }: { rigidez: number; amortecimento: number; massa: number },
  aoMover: (x: number, y: number) => void,
) {
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let alvoX = 0;
  let alvoY = 0;
  let raf = 0;
  let antes = 0;
  let iniciada = false;

  const passo = (agora: number) => {
    // Passo fixo de 4ms: a integração fica estável em qualquer taxa de quadro.
    let resta = Math.min(64, agora - antes);
    antes = agora;
    for (; resta > 0; resta -= 4) {
      const dt = Math.min(4, resta) / 1000;
      vx += (((alvoX - x) * rigidez - vx * amortecimento) / massa) * dt;
      vy += (((alvoY - y) * rigidez - vy * amortecimento) / massa) * dt;
      x += vx * dt;
      y += vy * dt;
    }
    const parada =
      Math.abs(alvoX - x) + Math.abs(alvoY - y) < 0.1 && Math.abs(vx) + Math.abs(vy) < 1;
    if (parada) {
      x = alvoX;
      y = alvoY;
      vx = vy = 0;
    }
    aoMover(x, y);
    raf = parada ? 0 : requestAnimationFrame(passo);
  };

  return {
    seguir(novoX: number, novoY: number) {
      alvoX = novoX;
      alvoY = novoY;
      if (!iniciada) {
        // Primeiro movimento: nasce no ponteiro em vez de voar do canto.
        iniciada = true;
        x = novoX;
        y = novoY;
      }
      if (raf) return;
      antes = performance.now();
      raf = requestAnimationFrame(passo);
    },
    parar() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
