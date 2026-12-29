import { ATRIBUTO_ABRE, ATRIBUTO_MINUTO } from "./marcaAgenda";
import type { ToqueNoSite } from "@/lib/simulacao/itens";
import type { ModuloId } from "@/lib/simulacao/tipos";

/** O que o botão tocado diz: a mensagem que ele levaria, o serviço ao lado e o horário. */
export function toqueDoLink(link: HTMLAnchorElement): ToqueNoSite {
  const [, busca = ""] = (link.getAttribute("href") ?? "").split("?");
  const pronta = new URLSearchParams(busca).get("text") ?? "";
  const minuto = link.getAttribute(ATRIBUTO_MINUTO);
  const abre = link.getAttribute(ATRIBUTO_ABRE) as ModuloId | null;
  return {
    mensagem: `${pronta} ${link.textContent ?? ""}`.slice(0, 4000),
    entorno: (link.closest("li,article")?.textContent ?? "").slice(0, 2000),
    pronta: pronta.slice(0, 1000),
    ...(minuto && { minuto: Number(minuto) }),
    ...(abre && { abre }),
  };
}
