/**
 * Número que sobe do zero ao entrar na tela, escrevendo direto no nó de
 * texto. A versão anterior guardava o valor em estado do React: nove preços
 * contando ao mesmo tempo eram nove componentes renderizando a cada quadro,
 * em plena rolagem.
 *
 * O HTML do servidor traz o valor FINAL (quem chama renderiza `final`); a
 * contagem só é armada para o número que está abaixo da tela, e ele volta a
 * zero onde ninguém vê. `prefers-reduced-motion` não anima nada.
 *
 * Mexer em `Text.data` é seguro com o React dono do nó: ele só reescreve o
 * texto quando a PROP muda, e ao terminar (ou ao desmontar) o nó volta ao
 * valor que o React conhece. Se a prop mudou (preço editado ao vivo na
 * apresentação), o React já escreveu o novo quando a limpeza roda: por isso
 * só se desfaz o que saiu daqui.
 */
/**
 * Prende a caixa no tamanho do valor FINAL enquanto o número corre. "R$ 38.888"
 * é mais largo que "R$ 39.900" em fonte proporcional: sem isto a coluna do
 * preço alargava e estreitava no meio da contagem, o nome do carro ao lado
 * pulava de linha, e a página inteira subia e descia sob o dedo.
 */
function prenderCaixa(el: HTMLElement, no: Text): () => void {
  const caixa = getComputedStyle(el).display === "inline" && el.parentElement ? el.parentElement : el;
  const trecho = document.createRange();
  trecho.selectNodeContents(no);
  // jsdom não mede texto; lá não há caixa para pular.
  const linhas = trecho.getClientRects?.().length ?? 1;
  const { minHeight, minWidth, maxWidth, whiteSpace } = caixa.style;
  const { offsetWidth, offsetHeight } = caixa;
  caixa.style.minHeight = `${offsetHeight}px`;
  caixa.style.minWidth = caixa.style.maxWidth = `${offsetWidth}px`;
  if (linhas <= 1) caixa.style.whiteSpace = "nowrap";
  return () => {
    caixa.style.minHeight = minHeight;
    caixa.style.minWidth = minWidth;
    caixa.style.maxWidth = maxWidth;
    caixa.style.whiteSpace = whiteSpace;
  };
}

export function contarAoEntrar(
  el: HTMLElement,
  final: string,
  /** Texto no progresso `p` (0–1, já com a curva aplicada). */
  textoEm: (p: number) => string,
  { duracaoMs, limiar, curva }: { duracaoMs: number; limiar: number; curva: (t: number) => number },
): () => void {
  const no = [...el.childNodes].find((n): n is Text => n instanceof Text && n.data === final);
  if (!no || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  let raf = 0;
  let armada = false;
  let soltar = () => {};
  let escrito = final;
  const escrever = (texto: string) => {
    escrito = texto;
    no.data = texto;
  };
  const observador = new IntersectionObserver(
    ([entrada]) => {
      if (!armada) {
        if (entrada.isIntersecting || entrada.boundingClientRect.top < innerHeight) {
          observador.disconnect();
          return;
        }
        armada = true;
        soltar = prenderCaixa(el, no);
        escrever(textoEm(0));
        return;
      }
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      const t0 = performance.now();
      let quadro = 0;
      const passo = (agora: number) => {
        const t = Math.min(1, (agora - t0) / duracaoMs);
        // Quadro sim, quadro não: trocar o texto recalcula o layout do
        // cartão, e a 30 trocas por segundo ninguém vê a diferença.
        if (t === 1) escrever(final);
        else if (quadro++ % 2 === 0) escrever(textoEm(curva(t)));
        if (t < 1) raf = requestAnimationFrame(passo);
        else soltar();
      };
      raf = requestAnimationFrame(passo);
    },
    { threshold: limiar },
  );
  observador.observe(el);
  return () => {
    observador.disconnect();
    cancelAnimationFrame(raf);
    if (no.data === escrito) no.data = final;
    soltar();
  };
}
