import type { AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { getTheme } from "@/lib/demos/registry";
import type { DemoData, LeadDemo, SkinDefinition, Theme } from "@/lib/demos/types";
import type { Lead } from "@/lib/leads/types";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { minutosDaVista, montarVista } from "@/lib/simulacao/aVista";
import { dadosPublicos, type DadosPublicos } from "@/lib/simulacao/publico";

/**
 * A agenda do site na página pública desta demo, ou `undefined` quando não há
 * botão a abrir. A rota pública e o harness de QA usam a mesma conta.
 *
 * A skin que veio pronta com o próprio carrinho (sem `agenda` no registro) já
 * termina no WhatsApp sozinha.
 */
export function agendaDaPagina(
  skin: SkinDefinition,
  agenda: AgendaNaSkin | undefined,
  {
    demo,
    lead,
    data,
    theme,
    idioma,
    moeda,
    nome,
  }: {
    demo: Partial<Pick<LeadDemo, "themeId" | "simulacao">>;
    lead?: Pick<Lead, "horarios">;
    data: DemoData;
    theme: Theme;
    idioma: string;
    moeda: string;
    nome: string;
  },
): DadosPublicos | undefined {
  if (!agenda || !skin.agenda) return undefined;
  return dadosPublicos(
    {
      nicho: skin.nicho,
      skinId: skin.id,
      variante: getTheme(skin, demo.themeId).id,
      data,
      idioma,
      moeda,
      simulacao: demo.simulacao,
      faixasReais: lead?.horarios?.faixas,
      fusoDoLead: lead?.horarios?.utcOffsetMinutes,
      generico: microcopiaSimulacao(idioma).atendimento,
      negocio: data.nome || nome,
      semPreco: skin.semPreco,
      restrito: !!skin.regrasTexto?.length,
    },
    aparenciaDoTema(theme),
  );
}

/** Os próximos horários vão à página, nas skins que os desenham. */
export function comAgendaAVista(
  skin: SkinDefinition,
  agenda: AgendaNaSkin | undefined,
  publica: DadosPublicos | undefined,
  agora: number = Date.now(),
): { agenda?: AgendaNaSkin; publica?: DadosPublicos } {
  if (!agenda || !publica || !skin.agendaAVista || !publica.config.modulos.includes("agendamento")) {
    return { agenda, publica };
  }
  const vista = montarVista({
    config: publica.config.agendamento!,
    horas: publica.saida.horas && publica.fuso,
    idioma: publica.idioma,
    palavras: microcopiaSimulacao(publica.idioma),
    agora,
  });
  return {
    agenda: { ...agenda, vista },
    publica: { ...publica, ...(vista.dias.length > 0 && { aVista: minutosDaVista(vista) }) },
  };
}
