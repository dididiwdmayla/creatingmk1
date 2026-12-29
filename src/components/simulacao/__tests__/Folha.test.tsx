// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import { AGORA, evento, sessao } from "@/lib/simulacao/__tests__/apoio";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { aplicarEvento } from "@/lib/simulacao/nucleo";
import type { CanalSimulacao, InstantaneoCanal } from "@/lib/simulacao/sincronia";

import { FolhaAgendamento } from "../agendamento/Folha";

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers({ now: AGORA });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("enquanto o servidor não responde, o horário pedido continua na grade", async () => {
  let foto: InstantaneoCanal = { estado: sessao(), situacao: "ok", outro: true, pendentes: [], sinais: { recebido: 0, lido: 0 } };
  const ouvintes = new Set<() => void>();
  // Um canal com a rede lenta: aplica na hora e nunca responde.
  const canal: CanalSimulacao = {
    ler: () => foto,
    assinar: (ouvir) => {
      ouvintes.add(ouvir);
      return () => ouvintes.delete(ouvir);
    },
    enviar: (_modulo, tipo, dados) => {
      const pedido = evento("cliente", tipo, dados);
      const r = aplicarEvento(foto.estado, pedido);
      if (!r.ok) throw new Error(r.motivo);
      foto = { ...foto, estado: r.estado, pendentes: [pedido.id] };
      ouvintes.forEach((o) => o());
      return new Promise(() => {});
    },
    atividade: () => {},
    iniciar: () => () => {},
    sinalizar: () => {},
    arquivos: { enviar: async () => undefined, abrir: async () => undefined },
  };
  const textos = microcopiaSimulacao("pt-BR");
  document.body.innerHTML = "<div></div>";
  const raiz = createRoot(document.body.firstElementChild!);
  await act(async () =>
    raiz.render(
      <FolhaAgendamento
        canal={canal}
        ambientacao={{ textos, idioma: "pt-BR", negocio: "Zé", aparencia: aparenciaDoTema(SKINS[0].themeDefault) }}
        abertura={{ toque: { mensagem: "Corte + barba", entorno: "" } }}
        visivel
        aoRegistrar={() => {}}
        aoAbrir={() => {}}
        aoFechar={() => {}}
      />,
    ),
  );
  const horas = () => [...document.querySelectorAll<HTMLButtonElement>(".apx-hora")];
  const antes = horas().map((h) => h.textContent);
  await act(async () => horas()[0].click());
  await act(async () => document.querySelector<HTMLButtonElement>(".apx-pe .apx-botao")!.click());

  expect(foto.estado.modulos.agendamento!.lista).toHaveLength(1);
  expect(horas().map((h) => h.textContent)).toEqual(antes);
  expect(horas()[0].getAttribute("aria-pressed")).toBe("true");
  expect(document.querySelector(".apx-pe")!.textContent).toContain(textos.enviando);
  await act(async () => raiz.unmount());
});
