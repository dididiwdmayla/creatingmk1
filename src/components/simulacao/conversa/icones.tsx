import type { ReactNode } from "react";

/** Os ícones do aplicativo, um traço só. Desenhados aqui, para ele. */
function Icone({ children, tamanho = 24 }: { children: ReactNode; tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** A marca: duas falas que se cruzam. Quadradas, para não lembrar nenhuma outra. */
export function Marca({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 2h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8l-5 4V5a3 3 0 0 1 1-3Z" fill="var(--m-marca)" />
      <path d="M20 8.6A3 3 0 0 1 22 11.4V22l-4.6-3.4H11a3 3 0 0 1-2.8-2H15a5 5 0 0 0 5-5Z" fill="var(--m-marca2)" />
    </svg>
  );
}

export const Voltar = () => <Icone><path d="M15 5l-7 7 7 7" /></Icone>;
export const Fechar = () => <Icone tamanho={20}><path d="M6 6l12 12M18 6L6 18" /></Icone>;
export const Emoji = () => (
  <Icone><circle cx="12" cy="12" r="8.6" /><path d="M8.6 14.2c1.8 2.3 5 2.3 6.8 0M9.2 9.7v.1M14.8 9.7v.1" /></Icone>
);
export const Mais = () => <Icone><path d="M12 5v14M5 12h14" /></Icone>;
export const Camera = () => (
  <Icone><path d="M4 8.4h3.2L8.8 6h6.4l1.6 2.4H20V19H4Z" /><circle cx="12" cy="13.2" r="3.2" /></Icone>
);
export const Foto = () => (
  <Icone><rect x="4" y="5" width="16" height="14" rx="1.5" /><path d="M4.5 16.5l4.6-4.4 3.6 3.2 2.6-2.2 4.2 3.6M15.4 9v.1" /></Icone>
);
export const Microfone = () => (
  <Icone><rect x="9" y="3.6" width="6" height="10.4" rx="3" /><path d="M5.6 11.6a6.4 6.4 0 0 0 12.8 0M12 18v2.6" /></Icone>
);
export const Enviar = () => <Icone><path d="M12 19V5M6 11l6-6 6 6" /></Icone>;
export const Lixeira = () => <Icone><path d="M5 7h14M9.5 7V4.8h5V7M7 7l.8 12.2h8.4L17 7" /></Icone>;
export const Lugar = () => (
  <Icone><path d="M12 20.6s-6.4-5.8-6.4-10.4a6.4 6.4 0 0 1 12.8 0c0 4.6-6.4 10.4-6.4 10.4Z" /><circle cx="12" cy="10.2" r="2.2" /></Icone>
);
export const Etiqueta = () => (
  <Icone><path d="M4 12.4V5h7.4l8.4 8.4-7.4 7.4ZM8 9v.1" /></Icone>
);
export const Relogio = () => <Icone><circle cx="12" cy="12" r="8.4" /><path d="M12 7.4V12l3 2.2" /></Icone>;
export const Globo = () => (
  <Icone><circle cx="12" cy="12" r="8.4" /><path d="M3.8 12h16.4M12 3.6c5 5.2 5 11.6 0 16.8M12 3.6c-5 5.2-5 11.6 0 16.8" /></Icone>
);
export const Lista = () => <Icone tamanho={20}><path d="M4 7h16M4 12h16M4 17h16" /></Icone>;
export const Responder = () => <Icone tamanho={20}><path d="M9.6 6L4 11.4l5.6 5.4M4.4 11.4H14a6 6 0 0 1 6 6" /></Icone>;
export const Baixo = () => <Icone><path d="M6 9.6l6 6 6-6" /></Icone>;
export const Tocar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z" /></svg>
);
export const Pausar = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></svg>
);
