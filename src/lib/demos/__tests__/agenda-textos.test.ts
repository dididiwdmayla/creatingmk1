import { describe, expect, it } from "vitest";

import { frasesDoPet } from "@/components/demos/petshop/frases";
import { montarPromptSugestao } from "@/lib/ai/sugestao";
import type { Lead } from "@/lib/leads/types";

import { avisoDeWhatsapp, faltaParaAgendar } from "../agendaNaPagina";
import { getSkin, SKINS } from "../registry";
import type { DemoData, SkinDefinition } from "../types";
import { agendaDaVariante, exemploDaSkin } from "../variantes";

const TODAS = SKINS.flatMap((skin) => skin.themePresets.map((p) => [`${skin.id}/${p.id}`, skin, p.id] as const));

/** Tudo o que manda o cliente para uma conversa: canal, verbo ou promessa de resposta. */
const MANDA_ESCREVER =
  /whats|\bzap\b|mensage[mn]|\bmand(e|a|ar)\b|\bescrev[ae]|na conversa|\bconversar\b|chamar|\bresposta\b|\bresponde(mos)?\b|\brecado\b|\bligu?e?r?\b/i;

/** Lidos um a um: falam de outra coisa, e não de como marcar. */
const PODE = [
  /contratos, recibos, mensagens/, // advocacia: documentos que se levam
  /por telefone ou mensagem/, // advocacia: como o escritório avisa do andamento
  /responde às dúvidas do cliente/, // advocacia: quem conduz o caso
  /a gente liga antes de mexer/, // automotiva: a oficina é que liga
  /conversar com o seu banco/, // multimarcas
  /leva ao dono e volta com a resposta/, // imobiliária: a proposta
  /Resposta do banco/, // multimarcas
  /O depois responde/, // pigmento: antes e depois
  /manda na casa/, // petshop: o gato
];

function textos(skin: SkinDefinition, id: string, modo?: "site" | "ambos"): [string, string][] {
  const ex: DemoData = exemploDaSkin(skin, id, undefined, modo);
  const zap = agendaDaVariante(skin, id)?.botoesZap ?? [];
  const saida: [string, string][] = [["slogan", ex.slogan ?? ""]];
  for (const [secao, s] of Object.entries(ex.secoes ?? {})) {
    if (s.oculta) continue;
    for (const campo of ["rotulo", "titulo", "texto", "cta", "ctaSecundaria"] as const) {
      if (s[campo] && !zap.includes(`${secao}.${campo}`)) saida.push([`${secao}.${campo}`, s[campo]]);
    }
    s.itens?.forEach((it, i) => {
      for (const campo of ["titulo", "subtitulo", "detalhe", "texto"] as const) {
        const valor = it[campo];
        if (valor) saida.push([`${secao}.${i}.${campo}`, valor]);
      }
    });
  }
  return saida.filter(([, t]) => t);
}

describe("agendando pelo site, nenhum texto manda escrever", () => {
  it.each(TODAS)("%s", (_, skin, id) => {
    const sobra = textos(skin, id, "ambos").filter(([, t]) => MANDA_ESCREVER.test(t) && !PODE.some((p) => p.test(t)));
    expect(sobra).toEqual([]);
  });

  it.each(TODAS)("%s: 'Pelo site' e 'Os dois' dizem a mesma coisa, e sem modo nada muda", (_, skin, id) => {
    expect(textos(skin, id, "site")).toEqual(textos(skin, id, "ambos"));
    const { exemplo } = skin.variantes?.find((v) => v.id === id) ?? { exemplo: skin.demoDataExemplo };
    expect(exemploDaSkin(skin, id)).toBe(exemplo);
    expect(exemploDaSkin(skin, id, undefined, "whatsapp")).toBe(exemplo);
  });

  it("os textos novos cabem onde os antigos cabiam", () => {
    for (const [nome, skin, id] of TODAS) {
      const antes = new Map(textos(skin, id));
      for (const [slot, texto] of textos(skin, id, "ambos")) {
        const antigo = antes.get(slot);
        if (!antigo || antigo === texto) continue;
        const teto = /cta/i.test(slot) ? Math.max(antigo.length, 24) : Math.max(antigo.length * 1.35, 60);
        expect(texto.length, `${nome} ${slot}: ${texto}`).toBeLessThanOrEqual(teto);
        expect(texto, `${nome} ${slot}`).not.toMatch(/—|!/);
      }
    }
  });
});

describe("petshop: o pedido à vista, nos sete idiomas", () => {
  it.each(["pt-BR", "en", "es", "fr", "de", "it", "nl"])("%s", (idioma) => {
    const f = frasesDoPet(idioma);
    expect(f.seuPedido).not.toBe(f.suaMensagem);
    expect(f.resumo({ servicos: [] })).toBe("");
    const cheio = f.resumo({ bicho: "cachorro", porte: "medio", servicos: ["Banho", "Tosa"] });
    expect(cheio).toMatch(/^Banho /);
    expect(cheio).not.toBe(f.mensagem({ bicho: "cachorro", porte: "medio", servicos: ["Banho", "Tosa"] }));
  });
});

describe("o aviso ao lado do campo", () => {
  const skin = getSkin("barbearia2-sul")!;
  const aviso = (modo: "site" | "ambos" | "whatsapp" | undefined, slot: string, valor: string) =>
    avisoDeWhatsapp(skin, "parede", modo, slot, valor);

  it("só fala do texto que ainda manda para o WhatsApp, e só nos modos do site", () => {
    expect(aviso("ambos", "secoes.hero.texto", "Marque pelo WhatsApp.")).toMatch(/ainda fala em WhatsApp/);
    expect(aviso("site", "secoes.hero.texto", "Book on whatsapp")).toBeTruthy();
    expect(aviso("ambos", "secoes.hero.texto", "Marque aqui.")).toBeUndefined();
    expect(aviso("whatsapp", "secoes.hero.texto", "Marque pelo WhatsApp.")).toBeUndefined();
    expect(aviso(undefined, "secoes.hero.texto", "Marque pelo WhatsApp.")).toBeUndefined();
  });

  it("o botão que é do WhatsApp pode dizer o nome dele", () => {
    expect(aviso("ambos", "secoes.contato.ctaSecundaria", "Chamar no WhatsApp")).toBeUndefined();
  });
});

describe("a IA sabe por onde se agenda", () => {
  const lead = { placeId: "A", nome: "Zé", status: "novo" } as Lead;
  const skin = getSkin("barbearia-editorial")!;
  const prompt = (modo?: "site" | "ambos" | "whatsapp") => montarPromptSugestao(skin, lead, "completo", "pt-BR", modo);

  it("nos modos do site, diz que o cliente termina na tela e mostra os exemplos dessa versão", () => {
    expect(prompt("ambos")).toContain("COMO O CLIENTE AGENDA");
    expect(prompt("ambos")).toBe(prompt("site"));
    expect(prompt("site")).not.toContain("Combine");
  });

  it("nos outros, o prompt é o de sempre", () => {
    expect(prompt("whatsapp")).toBe(prompt());
    expect(prompt()).not.toContain("COMO O CLIENTE AGENDA");
    expect(montarPromptSugestao(skin, lead, "toque-leve", "pt-BR", "site")).not.toContain("COMO O CLIENTE AGENDA");
  });

  it("a restrição da profissão continua sendo a última palavra", () => {
    const p = montarPromptSugestao(getSkin("advocacia-acervo")!, lead, "completo", "pt-BR", "ambos");
    expect(p.indexOf("RESTRIÇÕES OBRIGATÓRIAS")).toBeGreaterThan(p.indexOf("COMO O CLIENTE AGENDA"));
  });
});

describe("o que falta para a escolha aparecer na página", () => {
  const comVista = { agendaAVista: true } as const;
  const zap = { whatsapp: "44 99999-0000" };
  it("sem contato, diz que os botões ficam como estavam", () => {
    expect(faltaParaAgendar(comVista, "site", {}, true)).toMatch(/WhatsApp ou o telefone/);
    expect(faltaParaAgendar(comVista, "ambos", { telefone: "44 3222-1111" }, true)).toBeUndefined();
  });
  it("sem horário, só avisa a skin que mostra os próximos", () => {
    expect(faltaParaAgendar(comVista, "site", zap, false)).toMatch(/horário de funcionamento/);
    expect(faltaParaAgendar({}, "site", zap, false)).toBeUndefined();
  });
  it("fora do site, nada falta", () => {
    expect(faltaParaAgendar(comVista, "whatsapp", {}, false)).toBeUndefined();
    expect(faltaParaAgendar(comVista, undefined, {}, false)).toBeUndefined();
  });
});
