/**
 * Os seis frascos da lista de serviços (variante `frasco`). Decorativo: nome
 * e preço são texto de verdade, posto por cima no lugar do rótulo. Cada
 * forma é um contorno só; vidro, líquido e tampa saem dele.
 */
const FORMAS: readonly { corpo: string; tampa: readonly [x: number, y: number, l: number, a: number]; nivel: number; cor: string }[] = [
  // Ombro redondo, alto.
  { corpo: "M62 34h36v14c0 10 42 14 42 44v130c0 10-6 16-16 16H36c-10 0-16-6-16-16V92c0-30 42-34 42-44z", tampa: [56, 6, 48, 30], nivel: 104, cor: "#c9721c" },
  // Quadrado, de ombro reto.
  { corpo: "M66 44h28v18h42c8 0 12 4 12 12v148c0 10-6 16-16 16H28c-10 0-16-6-16-16V74c0-8 4-12 12-12h42z", tampa: [58, 14, 44, 32], nivel: 128, cor: "#1f7a74" },
  // Redondo, de colarinho.
  { corpo: "M66 30h28v32c34 8 56 36 56 84 0 56-20 92-46 92H56c-26 0-46-36-46-92 0-48 22-76 56-84z", tampa: [58, 4, 44, 28], nivel: 96, cor: "#a83246" },
  // Baixo e largo, de tampa larga.
  { corpo: "M26 74h108c12 0 18 8 18 18v128c0 12-8 18-18 18H26c-10 0-18-6-18-18V92c0-10 6-18 18-18z", tampa: [24, 40, 112, 36], nivel: 120, cor: "#5d7f22" },
  // Sino.
  { corpo: "M64 34h32v26c0 40 50 60 50 128v34c0 10-6 16-16 16H30c-10 0-16-6-16-16v-34c0-68 50-88 50-128z", tampa: [57, 8, 46, 28], nivel: 142, cor: "#7a4a9c" },
  // Facetado.
  { corpo: "M64 38h32v18l40 26 12 24v104l-14 28H26l-14-28V106l12-24 40-26z", tampa: [56, 10, 48, 30], nivel: 90, cor: "#b8431f" },
];

export function FrascoDeServico({ i }: { i: number }) {
  const { corpo, tampa, nivel, cor } = FORMAS[i % FORMAS.length];
  const id = `be-vidro-${i}`;
  return (
    <svg className="be-frasco" viewBox="0 0 160 240" aria-hidden="true" focusable="false">
      <clipPath id={id}>
        <path d={corpo} />
      </clipPath>
      <path d={corpo} fill="#f4f8e2" />
      <g clipPath={`url(#${id})`}>
        <path d={`M-10 ${nivel}q45-9 90 0t90 0V250H-10z`} fill={cor} />
        <path d={`M-10 ${nivel}q45 9 90 0t90 0`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
        <path d="M22 60v170" stroke="#fff" strokeOpacity=".45" strokeWidth="9" strokeLinecap="round" />
      </g>
      <path d={corpo} fill="none" stroke="#12301f" strokeWidth="4" strokeLinejoin="round" />
      <rect x={tampa[0]} y={tampa[1]} width={tampa[2]} height={tampa[3]} rx="4" fill="#12301f" />
    </svg>
  );
}
