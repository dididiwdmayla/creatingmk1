import type { ReactNode } from "react";

/**
 * As ferramentas do `rolo`, deitadas, com a ponta de trabalho à esquerda.
 * São desenho da skin, não conteúdo: no hero elas ficam em pé dentro dos
 * bolsos e, nos serviços, presas uma por linha (a fila recomeça no sétimo).
 */
const ACO = "#dfe4e4";
const SOMBRA = "#8d989b";
const TINTA = "#1d2325";
const MADEIRA = "#7a3b1a";
const MADEIRA_CLARA = "#a65a2c";

const dentes = Array.from({ length: 44 }, (_, i) => {
  const largo = i < 20;
  const x = largo ? 14 + i * 8 : 174 + (i - 20) * 5.4;
  return `M${x} 28v28h${largo ? 4.6 : 2.6}V28Z`;
}).join("");

const DESENHOS: ReactNode[] = [
  // Tesoura
  <g key="tesoura" fill="none" strokeLinecap="round">
    <path d="M4 36 178 20l14 14-10 8Z" fill={ACO} />
    <path d="M4 37 176 32l16 10-16 12Z" fill={SOMBRA} />
    <path d="M180 32q30 4 48 20" stroke={ACO} strokeWidth="9" />
    <path d="M180 42q30-6 48-22" stroke={SOMBRA} strokeWidth="9" />
    <ellipse cx="258" cy="54" rx="27" ry="13" stroke={ACO} strokeWidth="7" />
    <ellipse cx="258" cy="18" rx="27" ry="13" stroke={SOMBRA} strokeWidth="7" />
    <path d="M287 14q14-5 22-10" stroke={SOMBRA} strokeWidth="6" />
    <circle cx="182" cy="37" r="5" fill={TINTA} />
  </g>,
  // Pente
  <g key="pente" fill={TINTA}>
    <path d="M8 22q0-10 10-10h284q10 0 10 10v8H8Z" />
    <path d="M8 28v24q0 6 5 6V28ZM307 28v30q5 0 5-6V28Z" />
    <path d={dentes} />
    <path d="M20 17h280" stroke="#fff" strokeOpacity=".28" strokeWidth="2.5" />
  </g>,
  // Pincel de barba
  <g key="pincel">
    <path d="M6 14q62-14 104 6v32q-42 20-104 6-9-22 0-44Z" fill="#f2ead8" />
    <path d="M14 22h90M10 30h94M9 38h95M11 46h93M16 53h84" stroke="#b9a787" strokeWidth="1.6" />
    <path d="M62 12q30 0 48 8v32q-18 8-48 8 10-24 0-48Z" fill="#54402b" />
    <path d="M108 16h20v40h-20z" fill={ACO} />
    <path d="M116 16h5v40h-5z" fill={SOMBRA} />
    <path d="M128 20q20-6 34 4 14 8 30 4 60-20 104 0 14 8 0 16-44 20-104 0-16-4-30 4-14 10-34 4Z" fill={MADEIRA} transform="translate(0 -1)" />
    <path d="M202 25q46-12 86 2" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" />
  </g>,
  // Navalha
  <g key="navalha">
    <path d="M6 8h132q12 0 12 10v14l-12 10H14Q4 42 4 30Z" fill={ACO} />
    <path d="M4 30h146v2l-12 10H14Q4 42 4 30Z" fill="#fff" />
    <path d="M6 8h132q8 0 10 6H8Z" fill={SOMBRA} />
    <path d="M144 16l28 10v10l-26-4Z" fill={SOMBRA} />
    <path d="M160 20q80-10 138 18 12 6 8 14-6 8-20 4-60-20-126-14-12-2-10-12 2-8 10-10Z" fill={MADEIRA_CLARA} />
    <path d="M170 26q66-6 122 18" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
    <circle cx="169" cy="31" r="4" fill={ACO} />
    <circle cx="292" cy="49" r="3.5" fill={ACO} />
  </g>,
  // Pinça
  <g key="pinca">
    <path d="M6 33 118 12q80-8 178 14 14 4 14 8H288Q200 18 124 24L8 37Z" fill={ACO} />
    <path d="M6 39 118 60q80 8 178-14 14-4 14-12H288Q200 54 124 48L8 35Z" fill={SOMBRA} />
    <path d="M150 17l6-1M164 16l6-1M178 16l6 0M150 55l6 1M164 56l6 1M178 56l6 0" stroke={TINTA} strokeWidth="3" strokeLinecap="round" />
  </g>,
  // Trincha de pigmento
  <g key="trincha">
    <path d="M4 20q30-8 62-8v48q-32 0-62-8 6-16 0-32Z" fill={TINTA} />
    <path d="M12 26h50M14 34h48M14 42h48M10 50h52" stroke="#4d5a5e" strokeWidth="2" />
    <path d="M66 10h30v52H66z" fill={SOMBRA} />
    <path d="M66 10h30v8H66z" fill={ACO} />
    <path d="M96 22q20-2 34 6h150l26 4q8 4 0 8l-26 4H130q-14 8-34 6Z" fill="#b8402a" />
    <path d="M134 32h146" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
  </g>,
];

export function Ferramenta({ indice }: { indice: number }) {
  return (
    <svg className="be-ferramenta" viewBox="0 0 316 72" aria-hidden="true" focusable="false">
      {DESENHOS[indice % DESENHOS.length]}
    </svg>
  );
}
