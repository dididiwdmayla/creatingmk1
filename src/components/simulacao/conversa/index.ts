import { comoChamar } from "@/lib/simulacao/clientes";
import { falasDe } from "@/lib/simulacao/falas";
import type { ConfigConversa, EstadoConversa, Mensagem } from "@/lib/simulacao/modulos/conversa";

import type { Recado, TelaModulo } from "../comum";
import { previaDe } from "./Conversa";
import { FolhaConversa } from "./Folha";
import { PainelConversa } from "./Painel";

function novas(antes: EstadoConversa, depois: EstadoConversa, serve: (m: Mensagem) => boolean): Mensagem[] {
  const conhecidas = new Set(antes.mensagens.map((m) => m.id));
  return depois.mensagens.filter((m) => !conhecidas.has(m.id) && serve(m));
}

function recado(titulo: string, m: Mensagem, config: ConfigConversa, extra: Partial<Recado>): Recado {
  return { id: m.id, titulo, texto: previaDe(m, [], falasDe(config.idioma).app), ...extra };
}

/** O aplicativo de mensagens: a conversa do cliente, a lista do negócio e os avisos. */
export const telaConversa: TelaModulo<"conversa"> = {
  Folha: FolhaConversa,
  Painel: PainelConversa,
  chegou(antes, { config, estado }, { sessao }) {
    const nova = novas(antes.estado, estado, (m) => m.de === "cliente").at(-1);
    if (!nova) return undefined;
    // Com o automático dando conta, o dono não precisa ser interrompido a
    // cada mensagem: só na primeira, e quando a vez é dele.
    const importa =
      antes.estado.mensagens.length === 0 || estado.modo === "pessoa" || (!!estado.chamou && !antes.estado.chamou);
    return recado(comoChamar(sessao), nova, config, { mensagem: true, discreto: !importa });
  },
  respondeu(antes, { config, estado }) {
    // O que já saiu no aplicativo de verdade não desce de novo aqui.
    const nova = novas(antes.estado, estado, (m) => m.de !== "cliente" && !m.via).at(-1);
    return (
      nova &&
      recado(falasDe(config.idioma).app.nome, nova, config, {
        mensagem: true,
        paraTodos: true,
        esperaMs: nova.atraso ?? 0,
      })
    );
  },
};
