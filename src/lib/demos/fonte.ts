import type { Lead } from "@/lib/leads/types";

import { montarDemoDataAvulsa } from "./avulsas/identidade";
import { montarDemoData } from "./montar";
import type { DemoData, LeadDemo, SkinDefinition } from "./types";
import { exemploDaSkin } from "./variantes";

/**
 * O conteúdo EFETIVO de uma demo salva — a única bifurcação entre as duas
 * famílias: com lead, a camada `dadosDoLead` entra no meio; sem ele, a
 * identidade em branco toma o lugar dela (nada de texto de template se
 * passando por dado do negócio). Usada pela página pública e pela sessão de
 * apresentação, que precisam enxergar exatamente os mesmos serviços.
 *
 * A camada 1 é o exemplo da VARIANTE escolhida (skin sem variantes devolve
 * o `demoDataExemplo` de sempre) — ver ./variantes.ts.
 */
export function dadosEfetivos(
  skin: SkinDefinition,
  demo: Pick<LeadDemo, "themeId" | "dados" | "composicao" | "agendaPor">,
  lead: Lead | undefined,
): DemoData {
  const exemplo = exemploDaSkin(skin, demo.themeId, demo.composicao, demo.agendaPor);
  return lead
    ? montarDemoData(exemplo, lead, demo.dados, skin.id)
    : montarDemoDataAvulsa(exemplo, demo.dados, skin.id);
}
