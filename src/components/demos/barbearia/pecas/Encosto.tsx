/**
 * O encosto da cadeira (`cadeira`), visto de frente: apoio de cabeça, couro em
 * capitonê, braços de porcelana e a borda do assento. O nome do negócio é o
 * apoio de pé, logo abaixo (./NomeFundido.tsx).
 */
export function Encosto() {
  return (
    <svg className="be-encosto" viewBox="0 0 390 236" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="be-gomo" cx=".5" cy=".36" r=".62">
          <stop offset="0" stopColor="#b8434a" />
          <stop offset=".45" stopColor="#8c2830" />
          <stop offset="1" stopColor="#4a0f16" />
        </radialGradient>
        <linearGradient id="be-rolo-couro" x2="0" y2="1">
          <stop offset="0" stopColor="#6d1a22" />
          <stop offset=".3" stopColor="#b03c44" />
          <stop offset=".65" stopColor="#7d212a" />
          <stop offset="1" stopColor="#3a0b11" />
        </linearGradient>
        <linearGradient id="be-aro" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#9aa6ac" />
          <stop offset=".6" stopColor="#5c686e" />
          <stop offset="1" stopColor="#d5dbde" />
        </linearGradient>
        <linearGradient id="be-louca" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#e6e0d5" />
          <stop offset="1" stopColor="#a69c90" />
        </linearGradient>
        <path id="be-losango" d="M25 0 50 29 25 58 0 29Z" fill="url(#be-gomo)" />
        <pattern id="be-capitone" width="50" height="58" patternUnits="userSpaceOnUse" x="20" y="8">
          <rect width="50" height="58" fill="#38090f" />
          <use href="#be-losango" />
          <use href="#be-losango" x="-25" y="-29" />
          <use href="#be-losango" x="25" y="-29" />
          <use href="#be-losango" x="-25" y="29" />
          <use href="#be-losango" x="25" y="29" />
          <g fill="#c4555c" stroke="#2c0a0e" strokeWidth="1.5">
            <circle cx="25" cy="0" r="4" />
            <circle cx="25" cy="58" r="4" />
            <circle cx="0" cy="29" r="4" />
            <circle cx="50" cy="29" r="4" />
          </g>
        </pattern>
      </defs>
      <path d="M176 34h8v30h-8zM206 34h8v30h-8z" fill="url(#be-aro)" />
      <rect x="133" y="2" width="124" height="38" rx="19" fill="url(#be-rolo-couro)" stroke="url(#be-aro)" strokeWidth="3" />
      <path d="M92 196Q70 96 104 66q14-12 91-12t91 12q34 30 12 130Z" fill="url(#be-capitone)" stroke="url(#be-aro)" strokeWidth="5" />
      <path d="M14 150q0-18 20-18h52q16 0 16 18v10q0 10-12 10H40v36H22v-38q-8-4-8-18Z" fill="url(#be-aro)" />
      <path d="M376 150q0-18-20-18h-52q-16 0-16 18v10q0 10 12 10h50v36h18v-38q8-4 8-18Z" fill="url(#be-aro)" />
      <rect x="6" y="122" width="102" height="26" rx="13" fill="url(#be-louca)" />
      <rect x="282" y="122" width="102" height="26" rx="13" fill="url(#be-louca)" />
      <rect x="42" y="176" width="306" height="50" rx="24" fill="url(#be-rolo-couro)" stroke="#2c0a0e" strokeWidth="2" />
      <path d="M62 224h266v7q0 5-6 5H68q-6 0-6-5Z" fill="url(#be-aro)" />
    </svg>
  );
}
