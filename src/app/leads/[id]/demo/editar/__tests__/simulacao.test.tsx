// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { limparSimulacao, validaSimulacao } from "@/lib/simulacao/config";
import type { SimulacaoDemo } from "@/lib/simulacao/tipos";

import { PainelSimulacao } from "../PainelSimulacao";

let raiz: Root;
let atual: SimulacaoDemo;

function Editor({ inicial, horarioReal }: { inicial: SimulacaoDemo; horarioReal?: string }) {
  const [simulacao, setSimulacao] = useState(inicial);
  return (
    <PainelSimulacao
      nicho="barbearia"
      simulacao={simulacao}
      horarioReal={horarioReal}
      onChange={(nova) => {
        atual = nova;
        setSimulacao(nova);
      }}
    />
  );
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  document.body.innerHTML = "<div></div>";
  raiz = createRoot(document.body.firstElementChild!);
  atual = {};
});
afterEach(async () => {
  await act(async () => raiz.unmount());
  vi.unstubAllGlobals();
});

const montar = (inicial: SimulacaoDemo = {}, horarioReal?: string) =>
  act(async () => raiz.render(<Editor inicial={inicial} horarioReal={horarioReal} />));
async function tocar(rotulo: string) {
  const botao = [...document.querySelectorAll("button")].find(
    (b) => b.textContent === rotulo || b.getAttribute("aria-label") === rotulo,
  );
  if (!botao) throw new Error(`sem botão "${rotulo}"`);
  await act(async () => botao.click());
}
async function preencher(el: HTMLInputElement | HTMLSelectElement, valor: string) {
  const classe = el instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(classe.prototype, "value")!.set!.call(el, valor);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
  });
}

/** A lista de opções pelo rótulo dela. */
const lista = (rotulo: string) =>
  [...document.querySelectorAll("label")].find((l) => l.textContent!.startsWith(rotulo))!.querySelector("select")!;

/** O que a rota aceitaria gravar, a partir do que está na tela. */
function gravado(): SimulacaoDemo | undefined {
  const limpa = limparSimulacao(atual);
  if (!limpa) return undefined;
  const problemas: string[] = [];
  const saida = validaSimulacao(JSON.parse(JSON.stringify(limpa)), problemas);
  expect(problemas).toEqual([]);
  return saida;
}

describe("aba Simulação", () => {
  it("sem mexer em nada mostra o padrão do nicho e não grava campo nenhum", async () => {
    await montar();
    const texto = document.body.textContent!;
    expect(texto).toContain("Automático (30 min)");
    expect(document.querySelector<HTMLInputElement>('input[type="time"]')!.value).toBe("09:00");
    expect(gravado()).toBeUndefined();
  });

  it("o último módulo não desliga", async () => {
    await montar();
    const ligadas = () => [...document.querySelectorAll<HTMLInputElement>('input[type="checkbox"][aria-label]:checked')];
    while (ligadas().length > 1) await act(async () => ligadas()[0].click());
    expect(ligadas()[0].disabled).toBe(true);
  });

  it("duração, profissionais e horário viram o campo da demo", async () => {
    await montar();
    await preencher(lista("Duração do atendimento"), "45");
    await tocar("Adicionar profissional");
    await tocar("Adicionar profissional");
    await preencher(document.querySelector<HTMLInputElement>('[aria-label="Profissional 1"]')!, " Ana ");
    await tocar("Sáb");
    await preencher(document.querySelectorAll<HTMLInputElement>('input[type="time"]')[1], "20:00");
    expect(gravado()).toEqual({
      duracaoMin: 45,
      profissionais: ["Ana"],
      funcionamento: { dias: [1, 2, 3, 4, 5], abre: "09:00", fecha: "20:00" },
    });
  });

  it("tudo volta ao automático", async () => {
    await montar({
      duracaoMin: 45,
      profissionais: ["Ana"],
      funcionamento: { dias: [1], abre: "08:00", fecha: "12:00" },
    });
    // O único dia aberto não sai: agenda sem dia não existe.
    await tocar("Seg");
    await preencher(lista("Duração do atendimento"), "");
    await tocar("Remover Ana");
    await tocar("Voltar ao padrão do nicho");
    expect(gravado()).toBeUndefined();
  });

  it("a porcentagem do sinal: 30% de padrão, e o que se escolher fica gravado", async () => {
    await montar();
    expect(lista("Sinal para reservar").selectedOptions[0].textContent).toContain("30%");
    await preencher(lista("Sinal para reservar"), "50");
    expect(gravado()).toEqual({ sinalPct: 50 });
  });

  const recurso = (nome: string) => document.querySelector<HTMLInputElement>(`input[aria-label="${nome}"]`)!;

  it("cada recurso diz o que é, e liga ou desliga junto o que depende dele", async () => {
    await montar();
    expect(document.body.textContent).toContain("Um aplicativo de conversa que responde preço");
    // Sem agenda não há sinal nem lembrete.
    await act(async () => recurso("Agenda").click());
    expect(gravado()).toEqual({ modulos: ["conversa"] });
    await act(async () => recurso("Lembrete automático").click());
    expect(gravado()).toEqual({ modulos: ["conversa", "agendamento", "tempo"] });
  });

  it("não precisar do dono para confirmar é uma escolha à vista", async () => {
    await montar();
    const hora = [...document.querySelectorAll("label")].find((l) => l.textContent!.startsWith("Confirma na hora"))!;
    await act(async () => hora.querySelector("input")!.click());
    expect(gravado()).toEqual({ confirmacao: "hora" });
  });

  it("um jeito pronto ajusta confirmação e cobrança; sem pagamento, nada fica esperando", async () => {
    await montar();
    await act(async () =>
      [...document.querySelectorAll("button")].find((b) => b.textContent!.startsWith("Com sinal"))!.click(),
    );
    expect(gravado()).toEqual({ confirmacao: "pago", cobranca: "sinal" });
    await act(async () => recurso("Pagamento online").click());
    expect(gravado()).toMatchObject({ confirmacao: "hora", modulos: ["conversa", "agendamento", "tempo"] });
  });

  it("com mais de uma ferramenta, dá para escolher a primeira que o site abre; o canal não entra", async () => {
    await montar({ modulos: ["conversa", "agendamento", "orcamento"] });
    const primeira = lista("No site, abre primeiro");
    expect([...primeira.options].map((o) => o.value)).toEqual(["agendamento", "orcamento"]);
    await preencher(primeira, "orcamento");
    expect(gravado()!.modulos).toEqual(["orcamento", "conversa", "agendamento"]);
  });

  it("com uma ferramenta só, não pergunta", async () => {
    await montar();
    expect(document.body.textContent).not.toContain("No site, abre primeiro");
  });

  it("no máximo seis profissionais", async () => {
    await montar({ profissionais: ["A", "B", "C", "D", "E", "F"] });
    expect(document.body.textContent).not.toContain("Adicionar profissional");
  });

  it("lead com horário real: a aba mostra qual é e não pergunta outro", async () => {
    await montar({}, "SEG-SEX 9h-18h · SÁB 9h-13h");
    expect(document.body.textContent).toContain("SEG-SEX 9h-18h · SÁB 9h-13h");
    expect(document.querySelector('input[type="time"]')).toBeNull();
  });
});
