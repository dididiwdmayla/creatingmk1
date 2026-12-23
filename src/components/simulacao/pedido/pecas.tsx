import type { Falas } from "@/lib/simulacao/falas";
import type { Pedido } from "@/lib/simulacao/modulos/pedido";

/** "Entregue" para quem recebe em casa; "Retirado" para quem busca. */
export const nomeDoStatus = ({ status, modo }: Pick<Pedido, "status" | "modo">, f: Falas["ped"]) =>
  status === "entregue" && modo === "retirada" ? f.retirado : f.status[status];
