/**
 * Os itens do menu, na ordem da tela. O menu desenha esta lista, e o manual a
 * lê: item novo aqui sem verbete em `lib/manual/textos/telas.ts` reprova no
 * teste do manual.
 *
 * `barra` é a barra de baixo; `topo`, o cabeçalho. O Manual fica no topo porque
 * a barra já tem oito itens: um nono deixaria ~43px para cada um num celular.
 */
export interface ItemMenu {
  href: string;
  label: string;
  lugar: "barra" | "topo";
}

export const MENU: readonly ItemMenu[] = [
  { href: "/hoje", label: "Hoje", lugar: "barra" },
  { href: "/mundo", label: "Mundo", lugar: "barra" },
  { href: "/", label: "Painel", lugar: "barra" },
  { href: "/leads", label: "Leads", lugar: "barra" },
  { href: "/buscas", label: "Buscas", lugar: "barra" },
  { href: "/demos", label: "Demos", lugar: "barra" },
  { href: "/mensagens", label: "Chat", lugar: "barra" },
  { href: "/config", label: "Config", lugar: "barra" },
  { href: "/manual", label: "Manual", lugar: "topo" },
];
