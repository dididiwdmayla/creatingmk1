// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { encode } from "uqr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { tracoDoQr } from "@/components/apresentar/QrCode";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import { AGORA, evento, sessaoCompleta } from "@/lib/simulacao/__tests__/apoio";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { FALAS_POR_RAIZ, falasDe } from "@/lib/simulacao/falas";
import type { SituacaoCobranca } from "@/lib/simulacao/modulos/pagamento";
import { aplicarEvento } from "@/lib/simulacao/nucleo";
import { criarCanalLocal } from "@/lib/simulacao/sincronia";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import { FolhaPagamento } from "../pagamento/Folha";
import { PaginaPagar, type DadosDaPagina } from "../pagamento/Pagina";
import { PainelPagamento } from "../pagamento/Painel";
import type { Ambientacao } from "../comum";

const IDIOMAS = Object.keys(FALAS_POR_RAIZ);
const PAGINA = `/demo/pagar/${"a".repeat(24)}`;
let raiz: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers({ now: AGORA });
  document.body.innerHTML = "<div></div>";
  raiz = createRoot(document.body.firstElementChild!);
});
afterEach(async () => {
  await act(async () => raiz.unmount());
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const texto = () => document.body.textContent ?? "";
const passar = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
async function tocar(rotulo: string) {
  const botao = [...document.querySelectorAll("button")].find((b) => b.textContent === rotulo);
  if (!botao) throw new Error(`sem o botão "${rotulo}" em: ${texto()}`);
  await act(async () => botao.click());
}

function comHorario(idioma: string): { estado: EstadoApresentacao; agendamento: string } {
  const base = sessaoCompleta({}, { idioma });
  base.config.pagamento!.idioma = idioma;
  for (let dia = Math.floor((AGORA / 60_000 - 180) / 1440) + 1; ; dia += 1) {
    const e = evento("cliente", "agendar", { item: 0, inicio: dia * 1440 + 600 });
    const r = aplicarEvento(base, e);
    if (r.ok) return { estado: r.estado, agendamento: e.id };
  }
}

async function montar({ idioma = "pt-BR", um = false } = {}) {
  const { estado, agendamento } = comHorario(idioma);
  const canais = criarCanalLocal({
    inicial: estado,
    chave: "pagamento",
    ambiente: { agora: () => Date.now() },
  });
  const ambientacao: Ambientacao = {
    textos: microcopiaSimulacao(idioma),
    idioma,
    negocio: "Zé",
    aparencia: aparenciaDoTema(SKINS[0].themeDefault),
    ...(!um && { paginaPagar: PAGINA }),
  };
  await act(async () =>
    raiz.render(
      <>
        <div id="folha">
          <FolhaPagamento
            canal={canais.cliente}
            ambientacao={ambientacao}
            abertura={{ rever: agendamento }}
            visivel
            aoRegistrar={() => {}}
            aoAbrir={() => {}}
            aoFechar={() => {}}
          />
        </div>
        <div id="painel">
          <PainelPagamento canal={canais.painel} ambientacao={ambientacao} agora={AGORA} />
        </div>
      </>,
    ),
  );
  return canais;
}

/** O aviso dentro do quadro que mostra o valor, e nenhum lugar para digitar. */
function conferirTela(aviso: string) {
  for (const lado of ["#folha", "#painel"]) {
    const quadro = document.querySelector(`${lado} .apx-paga`)!;
    expect(quadro.querySelector(".apx-valor")).not.toBeNull();
    expect(quadro.textContent).toContain(aviso);
  }
  expect(document.querySelector("input, textarea, select, [contenteditable]")).toBeNull();
}

it.each(IDIOMAS)("%s: em toda tela, o aviso está no quadro e nada se digita", async (idioma) => {
  const { pag } = falasDe(idioma);
  const canais = await montar({ idioma });
  conferirTela(pag.aviso);
  await tocar(pag.pix);
  await passar(50);
  conferirTela(pag.aviso);
  await tocar(pag.pagarAqui);
  conferirTela(pag.aviso);
  await tocar(pag.simularRecusa);
  expect(texto()).toContain(pag.recusadoTexto);
  conferirTela(pag.aviso);
  await tocar(pag.tentarDeNovo);
  await tocar(pag.cartao);
  expect(document.querySelector('[role="img"]')!.getAttribute("aria-label")).toBe(pag.cartaoDemo);
  conferirTela(pag.aviso);
  await passar(5 * 60_000 + 1_000);
  expect(texto()).toContain(pag.vencidoTexto);
  conferirTela(pag.aviso);
  await tocar(pag.tentarDeNovo);
  await tocar(pag.cartao);
  await tocar(pag.pagarCartao);
  expect(texto()).toContain(pag.processando);
  await passar(1_500);
  expect(texto()).toContain(pag.aprovado);
  conferirTela(pag.aviso);
  expect(canais.cliente.ler().estado.modulos.agendamento!.lista[0].status).toBe("confirmado");
});

describe("o QR", () => {
  it("leva só ao endereço da nossa página, com o id da cobrança", async () => {
    const canais = await montar();
    await tocar("Pix");
    await passar(50);
    const { id } = canais.cliente.ler().estado.modulos.pagamento!.cobrancas[0];
    const endereco = `${window.location.origin}${PAGINA}${id}`;
    expect(new URL(endereco).origin).toBe(window.location.origin);
    expect(document.querySelector("svg[role=img] path")!.getAttribute("d")).toBe(
      tracoDoQr(encode(endereco, { ecc: "M", border: 0 }).data),
    );
  });

  it("com um celular só não há QR, e Pagar aqui resolve sem rede", async () => {
    const rede = vi.spyOn(globalThis, "fetch");
    await montar({ um: true });
    await tocar("Pix");
    await passar(50);
    expect(document.querySelector("svg[role=img]")).toBeNull();
    await tocar("Pagar aqui");
    await passar(1_500);
    expect(document.querySelector("#painel .apx-valor")!.textContent).toMatch(/R\$\s13,50|R\$\s\d/);
    expect(document.querySelector("#painel .apx-valor")!.textContent).not.toMatch(/R\$\s0,00/);
    expect(rede).not.toHaveBeenCalled();
  });
});

describe("a página que o QR abre", () => {
  const dados = (extra: Partial<DadosDaPagina> = {}): DadosDaPagina => ({
    token: "t",
    idioma: "pt-BR",
    negocio: "Zé",
    valor: "R$ 13,50",
    rotulo: "Sinal de 30%",
    metodo: "pix",
    situacao: "aguardando",
    restaMs: 60_000,
    demonstracao: "Demonstração",
    ...extra,
  });

  it("um botão: paga, processa e aprova", async () => {
    const respostas = ["processando", "aprovado"];
    const buscar = vi.fn(async () => Response.json({ situacao: respostas.shift() }));
    vi.stubGlobal("fetch", buscar);
    await act(async () => raiz.render(<PaginaPagar dados={dados()} />));
    expect(document.querySelectorAll("button")).toHaveLength(1);
    await tocar("Pagar");
    await passar(1_500);
    expect(texto()).toContain("Aprovado");
    expect(buscar.mock.calls.map((c) => JSON.parse((c as unknown as [string, RequestInit])[1].body as string))).toEqual([
      { token: "t", acao: "pagar" },
      { token: "t", acao: "concluir" },
    ]);
  });

  it("sem rede dá para tentar de novo; vencida, fecha sozinha", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("sem rede"))));
    await act(async () => raiz.render(<PaginaPagar dados={dados()} />));
    await tocar("Pagar");
    expect([...document.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["Tentar de novo"]);
    await passar(61_000);
    expect(texto()).toContain("Vencido");
    expect(document.querySelector("button")).toBeNull();
  });

  it("o aviso em toda situação e em toda língua, sem campo nenhum", async () => {
    const situacoes: SituacaoCobranca[] = ["aguardando", "processando", "aprovado", "recusado", "vencido"];
    for (const idioma of IDIOMAS) {
      for (const situacao of situacoes) {
        for (const metodo of ["pix", "cartao"] as const) {
          await act(async () =>
            raiz.render(<PaginaPagar key={idioma + situacao + metodo} dados={dados({ idioma, situacao, metodo })} />),
          );
          expect(document.querySelector(".apx-paga")!.textContent).toContain(falasDe(idioma).pag.aviso);
          expect(document.querySelector("input, textarea, select")).toBeNull();
        }
      }
    }
  });
});

it("no código do pagamento não existe campo de formulário nem marca", () => {
  const pasta = join(process.cwd(), "src/components/simulacao/pagamento");
  for (const arquivo of [
    ...readdirSync(pasta).map((n) => join(pasta, n)),
    join(process.cwd(), "src/app/demo/pagar/[token]/page.tsx"),
  ]) {
    const fonte = readFileSync(arquivo, "utf8");
    expect(fonte, arquivo).not.toMatch(/<(input|textarea|select|form)\b|contentEditable/i);
    expect(fonte, arquivo).not.toMatch(/\b(visa|mastercard|elo|amex|nubank|ita[uú]|bradesco|stripe|paypal)\b|000201|bcb\.pix/i);
    expect(fonte, arquivo).not.toMatch(/navigator\.share|\bdownload\b|toBlob|toDataURL/);
  }
});
