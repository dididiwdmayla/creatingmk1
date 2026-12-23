import type { Falas } from "@/lib/simulacao/falas";
import type { ConfigTriagem, Lugar } from "@/lib/simulacao/modulos/triagem";
import { preencher } from "@/lib/simulacao/texto";

export const nomeDoLugar = (lugar: Lugar, { cidade }: ConfigTriagem, f: Falas["tri"]): string =>
  lugar !== "aqui" ? f[lugar] : cidade ? preencher(f.aqui, { cidade }) : f.aquiMesmo;
