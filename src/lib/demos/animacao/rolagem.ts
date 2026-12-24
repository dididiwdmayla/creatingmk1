/**
 * BARRAMENTO DE ROLAGEM: um listener de scroll/resize e um quadro para a
 * página inteira, no lugar de um par desses por componente.
 *
 * O problema que ele resolve não é o número de listeners, é a ORDEM das
 * leituras e escritas. Uma demo monta de três a seis componentes que
 * reagem à rolagem (LED, camada de efeito, barra do navegador, menu,
 * parallax), e cada um lia caixas (`getBoundingClientRect`) e em seguida
 * escrevia estilo. Com todos no mesmo quadro, a escrita de um sujava o
 * documento antes da leitura do próximo, e o navegador recalculava estilo
 * e layout uma vez POR COMPONENTE em vez de uma vez por quadro.
 *
 * Aqui o quadro tem duas fases fixas: primeiro todo mundo LÊ, depois todo
 * mundo ESCREVE. `ler` nunca escreve no DOM e `escrever` nunca lê layout —
 * é o contrato inteiro.
 *
 * Parou de rolar, parou tudo: não existe laço de `requestAnimationFrame`.
 */
export interface AssinanteDeRolagem {
  /** Só leitura de layout (`getBoundingClientRect`, `scrollY`...). */
  ler?: () => void;
  /** Só escrita (estilo, atributo, estado do React). */
  escrever?: () => void;
}

const assinantes = new Set<AssinanteDeRolagem>();
let raf = 0;

function quadro() {
  raf = 0;
  // Cópia: um assinante pode se desligar durante a própria escrita.
  const lista = [...assinantes];
  for (const a of lista) a.ler?.();
  for (const a of lista) if (assinantes.has(a)) a.escrever?.();
}

function agendar() {
  if (!raf) raf = requestAnimationFrame(quadro);
}

/**
 * Passa a acompanhar rolagem e resize. NÃO chama na hora: quem precisa do
 * valor inicial chama a própria medição na montagem. Devolve o desligar.
 */
export function assinarRolagem(assinante: AssinanteDeRolagem): () => void {
  if (assinantes.size === 0) {
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar, { passive: true });
  }
  assinantes.add(assinante);
  return () => {
    if (!assinantes.delete(assinante) || assinantes.size > 0) return;
    window.removeEventListener("scroll", agendar);
    window.removeEventListener("resize", agendar);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
}
