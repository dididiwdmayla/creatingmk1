/** A navalha aberta, encostada na ponta da última faixa raspada (`espuma`). */
export function Navalha() {
  return (
    <svg className="be-navalha" viewBox="0 0 96 210" aria-hidden="true" focusable="false">
      <path d="M8 4h26q10 0 10 12v70q0 14-12 14H20Q8 100 8 88Z" fill="#c4ccd0" />
      <path d="M8 4h10v96Q8 98 8 88Z" fill="#f7fafb" />
      <path d="M28 8h9q4 0 4 8v68q0 10-8 11h-5Z" fill="#98a3a9" />
      <path d="M24 98h12l6 26-9 4Z" fill="#98a3a9" />
      <path d="M30 112q14-8 24 6l34 74q3 14-9 14-8 0-12-8L28 130q-4-12 2-18Z" fill="var(--d-accent-3)" />
      <path d="M38 118q8 0 12 8l30 66" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
      <circle cx="37" cy="121" r="4.5" fill="#f7fafb" />
      <circle cx="78" cy="195" r="4" fill="#f7fafb" />
    </svg>
  );
}
