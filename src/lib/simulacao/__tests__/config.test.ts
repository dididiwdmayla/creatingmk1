import { describe, expect, it } from "vitest";

import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import { exemploDaSkin } from "@/lib/demos/variantes";
import { validateLeadDemoInput } from "@/lib/demos/validate";

import { diasAbertos } from "../agenda";
import { montarConfigSessao, type FonteSimulacao } from "../config";
import { itemNaMensagem, itensDaDemo } from "../itens";
import { padraoDoNicho } from "../nichos";
import { preencher, textoSeguro } from "../texto";
import { MODULOS_IDS, type ModuloId } from "../tipos";
import { AGORA } from "./apoio";

/** O que cada ramo abre primeiro; os outros abrem a conversa. */
const PRINCIPAL: Partial<Record<string, ModuloId>> = {
  lancheria: "pedido",
  imobiliaria: "proposta",
  multimarcas: "proposta",
  advocacia: "triagem",
  "estetica automotiva": "orcamento",
};

const barbearia = SKINS.find((s) => s.nicho === "barbearia")!;

function fonte(extra: Partial<FonteSimulacao> = {}): FonteSimulacao {
  return {
    nicho: "barbearia",
    data: exemploDaSkin(barbearia, barbearia.themeDefault.id),
    idioma: "pt-BR",
    moeda: "BRL",
    offsetMin: -180,
    generico: "Atendimento",
    cliente: "Cliente teste",
    palavras: { hoje: "Hoje", amanha: "Amanhã" },
    negocio: "Barbearia do Teste",
    ...extra,
  };
}

describe("montarConfigSessao", () => {
  it.each(SKINS.map((s) => [s.id, s] as const))(
    "%s já funciona sem configurar nada",
    (_id, skin) => {
      const c = montarConfigSessao(
        fonte({
          nicho: skin.nicho,
          data: exemploDaSkin(skin, skin.themeDefault.id),
          semPreco: skin.semPreco,
          restrito: !!skin.regrasTexto?.length,
        }),
      );
      expect(c.modulos[0]).toBe(PRINCIPAL[skin.nicho] ?? "conversa");
      expect(c.modulos).toContain("conversa");
      // Todo módulo ligado tem a sua configuração, e nenhum desligado tem. A da
      // agenda existe sempre: é dela que saem os itens e o funcionamento.
      expect(MODULOS_IDS.filter((id) => c[id])).toEqual(
        MODULOS_IDS.filter((id) => id === "agendamento" || c.modulos.includes(id)),
      );
      expect(c.agendamento!.itens.length).toBeGreaterThan(1);
      expect(c.agendamento!.cliente).toBe("Cliente teste");
      expect(diasAbertos(c.agendamento!, AGORA).length).toBeGreaterThan(3);
    },
  );

  it("nicho sem regra própria usa agendamento", () => {
    expect(padraoDoNicho("borracharia").modulos).toContain("agendamento");
    expect(padraoDoNicho("constructor").vocabulario).toBe("horario");
  });

  it("funcionamento: o real do lead vence o digitado, que vence o do nicho", () => {
    const digitado = { dias: [3], abre: "14:00", fecha: "16:00" };
    const real = [{ diaAbre: 1, horaAbre: 8, minAbre: 0, diaFecha: 1, horaFecha: 12, minFecha: 0 }];
    expect(
      montarConfigSessao(fonte({ simulacao: { funcionamento: digitado }, faixasReais: real })).agendamento!.faixas,
    ).toEqual([{ de: 1_440 + 480, ate: 1_440 + 720 }]);
    expect(
      montarConfigSessao(fonte({ simulacao: { funcionamento: digitado }, faixasReais: [] })).agendamento!.faixas,
    ).toEqual([{ de: 3 * 1_440 + 840, ate: 3 * 1_440 + 960 }]);
    expect(montarConfigSessao(fonte()).agendamento!.faixas).toHaveLength(6);
  });
});

describe("quais módulos entram", () => {
  const todos = { modulos: [...MODULOS_IDS] };

  it("pagamento precisa da agenda e de algum preço; lembrete, da conversa e da agenda", () => {
    expect(montarConfigSessao(fonte({ simulacao: todos })).modulos).toEqual(MODULOS_IDS);
    expect(montarConfigSessao(fonte({ simulacao: { modulos: ["conversa", "pagamento", "tempo"] } })).modulos).toEqual(["conversa", "site"]);
    expect(montarConfigSessao(fonte({ simulacao: { modulos: ["agendamento", "tempo"] } })).modulos).toEqual(["agendamento", "site"]);
    const semPreco = montarConfigSessao(fonte({ simulacao: todos, semPreco: true }));
    expect(semPreco.modulos).not.toContain("pagamento");
    expect(semPreco.agendamento!.itens.some((i) => i.preco || i.valorCent)).toBe(false);
  });

  it("advocacia não oferece pagamento, nem quando ligado à mão", () => {
    expect(padraoDoNicho("advocacia").modulos).not.toContain("pagamento");
    const c = montarConfigSessao(fonte({ nicho: "advocacia", simulacao: todos }));
    expect(c.modulos).not.toContain("pagamento");
    expect(c.pagamento).toBeUndefined();
  });

  it("Pix só quando a demo cobra em real; sinal de 30% até mudar", () => {
    expect(montarConfigSessao(fonte({ simulacao: todos })).pagamento).toMatchObject({
      metodos: ["pix", "cartao"],
      percentual: 30,
    });
    const fora = montarConfigSessao(fonte({ moeda: "CHF", simulacao: { ...todos, sinalPct: 50 } }));
    expect(fora.pagamento).toMatchObject({ metodos: ["cartao"], percentual: 50 });
  });

  it("o horário escrito no site só fala mais alto quando não há o do Google", () => {
    const data = { ...fonte().data, horarios: "Seg a sex, 8h às 17h\nSáb, 8h às 12h" };
    expect(montarConfigSessao(fonte({ data })).conversa!.horariosTexto).toEqual([
      "Seg a sex, 8h às 17h",
      "Sáb, 8h às 12h",
    ]);
    const real = [{ diaAbre: 1, horaAbre: 8, minAbre: 0, diaFecha: 1, horaFecha: 12, minFecha: 0 }];
    expect(montarConfigSessao(fonte({ data, faixasReais: real })).conversa!.horariosTexto).toBeUndefined();
  });
});

describe("itens", () => {
  it("sem serviço nenhum, um item genérico no idioma da demo", () => {
    const opcoes = { idioma: "de-CH", moeda: "CHF", generico: "Termin" };
    expect(itensDaDemo({ servicos: [] }, opcoes)).toEqual([{ nome: "Termin" }]);
    expect(itensDaDemo({ servicos: [{ nome: "  ", preco: "" }] }, opcoes)).toEqual([{ nome: "Termin" }]);
  });

  it("o serviço citado na mensagem vence pelo nome mais longo, sem acento nem caixa", () => {
    const itens = [{ nome: "Corte" }, { nome: "Corte + barba" }, { nome: "Pigmentação" }];
    expect(itemNaMensagem("Olá! Quero agendar: CORTE + BARBA.", itens)).toBe(1);
    expect(itemNaMensagem("quero um corte amanhã", itens)).toBe(0);
    expect(itemNaMensagem("PIGMENTACAO", itens)).toBe(2);
    expect(itemNaMensagem("Olá! Vim pelo site.", itens)).toBeUndefined();
    // Palavra inteira: "cortesia" não é "corte".
    expect(itemNaMensagem("tem cortesia?", itens)).toBeUndefined();
  });
});

describe("texto", () => {
  it("tira marcação, controle e direção; corta no teto", () => {
    expect(textoSeguro(" <b>Ana</b>\n\u202eBeto\u0000 ", 40)).toBe("bAna/b Beto");
    expect(textoSeguro("abcdef", 3)).toBe("abc");
  });
  it("preencher deixa intacto o que não conhece", () => {
    expect(preencher("Em nome de {nome} {x}", { nome: "Ana" })).toBe("Em nome de Ana {x}");
  });
});

describe("validação do campo simulacao", () => {
  const corpo = (simulacao?: unknown) => ({
    skinId: barbearia.id,
    themeId: barbearia.themeDefault.id,
    dados: {},
    ...(simulacao !== undefined && { simulacao }),
  });

  it("demo antiga, sem o campo, continua válida — e o campo não aparece do nada", () => {
    expect(validateLeadDemoInput(corpo())).not.toHaveProperty("simulacao");
    expect(validateLeadDemoInput(corpo({}))).not.toHaveProperty("simulacao");
  });

  it("aceita tudo preenchido, limpo e sem repetição", () => {
    const simulacao = {
      modulos: ["agendamento"],
      duracaoMin: 45,
      profissionais: [" Ana ", "Ana", "<i>Beto"],
      funcionamento: { dias: [5, 1, 1], abre: "08:00", fecha: "12:30" },
    };
    expect(validateLeadDemoInput(corpo(simulacao)).simulacao).toEqual({
      modulos: ["agendamento"],
      duracaoMin: 45,
      profissionais: ["Ana", "iBeto"],
      funcionamento: { dias: [1, 5], abre: "08:00", fecha: "12:30" },
    });
  });

  it.each([
    ["não é objeto", "sim"],
    ["chave desconhecida", { telefone: "44" }],
    ["módulo que não existe", { modulos: ["fidelidade"] }],
    ["sinal fora da faixa", { sinalPct: 0 }],
    ["sinal quebrado", { sinalPct: 12.5 }],
    ["nenhum módulo", { modulos: [] }],
    ["duração quebrada", { duracaoMin: 3 }],
    ["profissionais demais", { profissionais: Array(7).fill("x") }],
    ["hora inválida", { funcionamento: { dias: [1], abre: "8h", fecha: "12:00" } }],
    ["dia fora da semana", { funcionamento: { dias: [7], abre: "08:00", fecha: "12:00" } }],
    ["nenhum dia", { funcionamento: { dias: [], abre: "08:00", fecha: "12:00" } }],
  ])("recusa: %s", (_nome, simulacao) => {
    expect(() => validateLeadDemoInput(corpo(simulacao))).toThrow(/simulacao/);
  });
});

describe("microcópia", () => {
  const idiomas = ["pt-BR", "en-US", "es-ES", "fr-FR", "de-CH", "it-IT", "nl-NL"];
  const chaves = (o: object, prefixo = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === "object" ? chaves(v, `${prefixo}${k}.`) : [`${prefixo}${k}:${v ? "ok" : "vazio"}`],
    );

  it("as sete línguas têm as mesmas chaves, todas preenchidas", () => {
    const referencia = chaves(microcopiaSimulacao("pt-BR"));
    for (const idioma of idiomas) expect(chaves(microcopiaSimulacao(idioma))).toEqual(referencia);
  });

  it("a frase que ocupa o WhatsApp vazio tem exatamente um dígito", () => {
    for (const idioma of idiomas) {
      expect(microcopiaSimulacao(idioma).semWhatsapp.replace(/\D/g, "")).toBe("1");
    }
  });
});
