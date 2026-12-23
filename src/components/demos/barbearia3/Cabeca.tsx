/**
 * A cabeça vista de trás, onde o cliente vê a altura do degradê. O cabelo é
 * um desenho só; o que se move é a máscara, por CSS, conforme a opção.
 * Medidas em unidades do viewBox (400 × 430).
 */
function fios(): string {
  // Sorteio com semente fixa: servidor e navegador desenham o mesmo cabelo.
  let n = 7;
  const sorteio = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let d = "";
  for (let i = 0; i < 520; i++) {
    const x = 78 + sorteio() * 244;
    const y = 20 + sorteio() * 300;
    const inclina = (x - 200) * 0.05;
    d += `M${x.toFixed(0)} ${y.toFixed(0)}l${inclina.toFixed(1)} ${(8 + sorteio() * 12).toFixed(0)}`;
  }
  return d;
}
const FIOS = fios();

export function Cabeca() {
  return (
    <svg viewBox="0 0 400 430" aria-hidden="true" className="bb-cabeca">
      <defs>
        <linearGradient id="bb-corte-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".49" stopColor="#fff" />
          <stop offset=".525" stopColor="#a8a8a8" />
          <stop offset=".555" stopColor="#4d4d4d" />
          <stop offset=".59" stopColor="#0a0a0a" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="bb-corte-m" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="430">
          <rect className="bb-corte" x="0" y="-400" width="400" height="1200" fill="url(#bb-corte-g)" />
        </mask>
        <clipPath id="bb-corte-c">
          <path d="M200 16C116 16 74 78 76 160c1 44 8 78 24 110 8 20 14 34 22 44 24 12 132 12 156 0 8-10 14-24 22-44 16-32 23-66 24-110C326 78 284 16 200 16Z" />
        </clipPath>
      </defs>
      <g className="bb-pele">
        <path d="M132 290c0 40-2 62-14 74C96 380 40 384 14 430H386c-26-46-82-50-104-66-12-12-14-34-14-74Z" />
        <path d="M80 182c-22-10-32 8-27 34 4 24 16 42 32 40ZM320 182c22-10 32 8 27 34-4 24-16 42-32 40Z" />
        <path d="M200 16C116 16 74 78 76 160c1 44 8 78 24 110 8 20 14 34 22 44 24 12 132 12 156 0 8-10 14-24 22-44 16-32 23-66 24-110C326 78 284 16 200 16Z" />
      </g>
      <path className="bb-nuca" d="M176 330c4 14 4 28 2 40M224 330c-4 14-4 28-2 40M66 200c-6 6-4 24 6 36M334 200c6 6 4 24-6 36" />
      <g mask="url(#bb-corte-m)">
        <g clipPath="url(#bb-corte-c)">
          <rect className="bb-pelo" x="60" y="0" width="280" height="340" />
          <path className="bb-fio" d={FIOS} />
        </g>
      </g>
      <path className="bb-capa" d="M14 430c26-46 72-52 100-62 30 26 142 26 172 0 28 10 74 16 100 62Z" />
      <path className="bb-regua" d="M22 262H378" />
    </svg>
  );
}
