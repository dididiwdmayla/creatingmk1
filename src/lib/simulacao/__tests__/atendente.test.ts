import { describe, expect, it } from "vitest";

import { diaDe } from "../agenda";
import { entender } from "../atendente/entender";
import { emTextoPuro, responderTexto, type ConfigConversa } from "../atendente/responder";
import { respostasProntas } from "../atendente/prontas";
import { conversasDeExemplo } from "../atendente/exemplos";
import { FALAS_POR_RAIZ, raizDasFalas } from "../falas";
import type { ConfigAgendamento } from "../modulos/agendamento";
import { AGORA, CONVERSA, H, ITENS, TERCA, config } from "./apoio";
import { FRASES } from "./frases";

const agenda = config({ itens: ITENS }).agendamento as ConfigAgendamento;

function contexto(extra: Partial<ConfigConversa> = {}, outro: Partial<ConfigAgendamento> = {}) {
  return {
    config: { ...CONVERSA, ...extra },
    agenda: { ...agenda, ...outro },
    lista: [],
    agora: AGORA,
    naAgenda: () => ({ ok: false, motivo: "invalido" }) as const,
  };
}

function resposta(frase: string, extra?: Partial<ConfigConversa>, outro?: Partial<ConfigAgendamento>) {
  const r = responderTexto(contexto(extra, outro), frase);
  return { ...r, fala: r.falas[0] };
}

describe("o que o cliente escreve", () => {
  it("são pelo menos 60 frases", () => {
    expect(new Set(FRASES.map((f) => f.frase)).size).toBeGreaterThanOrEqual(60);
  });

  it.each(FRASES)("$frase", ({ frase, intencoes, diz, opcoes, primeira }) => {
    const e = entender(frase, { raiz: "pt", itens: agenda.itens, hoje: diaDe(TERCA) });
    expect(e.intencoes).toEqual(intencoes);
    const { fala, chamar } = resposta(frase);
    if (diz) expect(fala.texto).toMatch(diz);
    if (opcoes) expect(fala.opcoes).toHaveLength(opcoes);
    if (primeira) expect(fala.opcoes?.[0].rotulo).toMatch(primeira);
    const passouAVez = intencoes.length === 0 || ["pessoa", "promessa"].includes(intencoes[0]);
    expect(!!chamar).toBe(passouAVez);
  });
});

describe("nunca diz o que a demo não mostra", () => {
  const precos = new Set(ITENS.flatMap((i) => (i.preco ? [i.preco] : [])));

  it("todo preço dito está na demo, e todo horário oferecido está livre na agenda", () => {
    for (const { frase } of FRASES) {
      const { fala } = resposta(frase);
      const tudo = [fala.texto, ...(fala.opcoes ?? []).map((o) => o.detalhe ?? "")].join("\n");
      for (const preco of tudo.match(/R\$\s?[\d.,]*\d/g) ?? []) expect([...precos]).toContain(preco);
      for (const { acao } of fala.opcoes ?? []) {
        if (acao.t !== "horario") continue;
        const noDia = ((acao.inicio % 1440) + 1440) % 1440;
        expect(noDia).toBeGreaterThanOrEqual(9 * H);
        expect(noDia).toBeLessThanOrEqual(17 * H);
        expect(acao.inicio).toBeGreaterThan(TERCA + 10 * H);
      }
    }
  });

  it("advocacia: nenhuma frase tira um preço, uma promessa ou um prazo do atendente", () => {
    const itens = [{ nome: "Direito de família" }, { nome: "Direito trabalhista" }];
    for (const { frase } of FRASES) {
      const { fala } = resposta(frase, { restrito: true, semAvaliacao: true }, { itens });
      expect(fala.texto).not.toMatch(/R\$|garanti[mr]|gratuit/i);
    }
    expect(resposta("quanto custa o divorcio?", { restrito: true }, { itens }).fala.texto).toMatch(
      /não informamos valores/,
    );
    for (const f of ["vou ganhar a causa?", "quais as chances?", "qual o prazo do processo", "vocês garantem o resultado?"]) {
      const { fala, chamar } = resposta(f, { restrito: true }, { itens });
      expect(chamar).toBe(true);
      expect(fala.texto).toMatch(/não dá para falar de resultado nem de prazo/);
    }
  });

  it("sem endereço na demo, chama alguém em vez de inventar", () => {
    const r = resposta("onde fica?", { endereco: undefined });
    expect(r.chamar).toBe(true);
    expect(r.fala.local).toBeUndefined();
  });

  it("o horário escrito na página vence o suposto pela simulação", () => {
    const { fala } = resposta("vcs abrem sábado?", { horariosTexto: ["Seg a sex, 8h às 17h"] });
    expect(fala.texto).toContain("Seg a sex, 8h às 17h");
    expect(fala.texto).not.toContain("18:00");
  });
});

describe("as outras línguas", () => {
  it.each([
    ["en", "do you have anything tomorrow?", "agendar"],
    ["en", "how much is it", "preco"],
    ["es", "¿tienen hora libre mañana?", "agendar"],
    ["es", "cuánto cuesta", "preco"],
    ["fr", "vous êtes ouvert samedi ?", "funcionamento"],
    ["fr", "c'est combien", "preco"],
    ["de", "Habt ihr morgen einen Termin frei?", "agendar"],
    ["de", "wo seid ihr?", "onde"],
    ["it", "quanto costa?", "preco"],
    ["it", "vorrei prenotare domani", "agendar"],
    ["nl", "hoeveel kost het?", "preco"],
    ["nl", "heb je morgen plek?", "agendar"],
  ] as const)("%s: %s", (raiz, frase, intencao) => {
    expect(entender(frase, { raiz, itens: agenda.itens, hoje: diaDe(TERCA) }).intencoes[0]).toBe(intencao);
  });

  it("os quatro clientes de exemplo são entendidos em todas", () => {
    for (const idioma of Object.keys(FALAS_POR_RAIZ)) {
      expect(raizDasFalas(idioma)).toBe(idioma);
      for (const { mensagens } of conversasDeExemplo(contexto({ idioma }), AGORA)) {
        const { ajuda, naoEntendi } = FALAS_POR_RAIZ[raizDasFalas(idioma)].auto;
        expect(mensagens).toHaveLength(2);
        expect([ajuda, naoEntendi]).not.toContain(mensagens[1].texto);
      }
    }
  });
});

describe("fora do aplicativo", () => {
  it("em texto puro, as opções viram números", () => {
    const { fala } = resposta("tem horário amanhã?");
    const linhas = emTextoPuro(fala, "pt-BR").split("\n");
    expect(linhas[0]).toMatch(/^Amanhã/);
    expect(linhas).toContainEqual(expect.stringMatching(/^1\. Amanhã, \d?\d:\d\d$/));
    expect(linhas.at(-1)).toBe("Responda com o número da opção.");
  });

  it("as respostas prontas levam os dados do negócio, e só os que ele tem", () => {
    expect(respostasProntas(contexto()).map((p) => p.titulo)).toEqual([
      "Ver horários",
      "Preços",
      "Endereço",
      "Horário de funcionamento",
    ]);
    const semNada = respostasProntas(contexto({ endereco: undefined }, { itens: [{ nome: "Consulta" }] }));
    expect(semNada.map((p) => p.titulo)).toEqual(["Ver horários", "Horário de funcionamento"]);
  });
});
