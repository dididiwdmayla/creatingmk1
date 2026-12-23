import { beforeEach, describe, expect, it, vi } from "vitest";

import { aplicarEvento } from "@/lib/simulacao/nucleo";
import { AGORA, evento, sessaoCompleta } from "@/lib/simulacao/__tests__/apoio";
import { acharCobranca } from "@/lib/simulacao/servidor/pagamento";
import { abrirApresentacao, encerrarApresentacao, registrarEvento } from "@/lib/simulacao/servidor/repo";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { POST } from "../demo-apresentacao/pagamento/route";

let db: FakeFirestore;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

let contador = 0;
const novoId = () => `aba${String((contador += 1)).padStart(12, "0")}`;
const chamar = (corpo: unknown) =>
  POST(
    new Request("http://localhost/api/demo-apresentacao/pagamento", {
      method: "POST",
      body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
    }),
  );

async function cobranca() {
  const { config } = sessaoCompleta();
  const { apresentacao: ap } = await abrirApresentacao(db, { demoId: "A", avulsa: true, config }, AGORA);
  const mandar = async (segredo: string, modulo: string, tipo: string, dados: Record<string, unknown>) => {
    const id = novoId();
    const r = await registrarEvento(db, segredo, { id, modulo, tipo, dados }, AGORA);
    return { id, ...r!.resultado };
  };
  let agendamento = "";
  const base = Math.floor((AGORA / 60_000 - 180) / 1440);
  for (let dia = base + 1; !agendamento; dia += 1) {
    const inicio = dia * 1440 + 600;
    if (!aplicarEvento(ap.estado, evento("cliente", "agendar", { item: 0, inicio })).ok) continue;
    agendamento = (await mandar(ap.segredoCliente, "agendamento", "agendar", { item: 0, inicio })).id;
  }
  const c = await mandar(ap.segredoCliente, "pagamento", "cobrar", { agendamento, tipo: "sinal", metodo: "pix" });
  return { ap, mandar, id: c.id, token: ap.id + c.id };
}

beforeEach(() => {
  db = new FakeFirestore();
  vi.useFakeTimers({ now: AGORA, toFake: ["Date"] });
});

describe("a página do QR", () => {
  it("paga e conclui; repetir não muda nada", async () => {
    const { token } = await cobranca();
    expect(await (await chamar({ token, acao: "concluir" })).json()).toEqual({ situacao: "aguardando" });
    expect(await (await chamar({ token, acao: "pagar" })).json()).toEqual({ situacao: "processando" });
    expect(await (await chamar({ token, acao: "concluir" })).json()).toEqual({ situacao: "aprovado" });
    expect(await (await chamar({ token, acao: "pagar" })).json()).toEqual({ situacao: "aprovado" });
    const { apresentacao } = (await acharCobranca(db, token, AGORA))!;
    expect(apresentacao.estado.modulos.agendamento!.lista.find((a) => !a.exemplo)!.status).toBe("confirmado");
  });

  it("recusada no painel e vencida: a página recebe a situação, não paga", async () => {
    const { ap, mandar, id, token } = await cobranca();
    await mandar(ap.segredoPainel, "pagamento", "recusar", { id });
    expect(await (await chamar({ token, acao: "pagar" })).json()).toEqual({ situacao: "recusado" });
    db = new FakeFirestore();
    const outra = await cobranca();
    vi.setSystemTime(AGORA + 5 * 60_000);
    expect(await (await chamar({ token: outra.token, acao: "pagar" })).json()).toEqual({ situacao: "vencido" });
  });

  it("endereço errado, segredo no lugar dele e sessão encerrada: 404, e o endereço não abre a sessão", async () => {
    const { ap, token } = await cobranca();
    for (const t of [`${ap.id}000000000000`, ap.segredoCliente, ap.id, "", null, `${token}!`]) {
      expect((await chamar({ token: t, acao: "pagar" })).status).toBe(404);
    }
    expect(await registrarEvento(db, token, { id: novoId(), modulo: "conversa", tipo: "assumir", dados: {} }, AGORA)).toBeUndefined();
    await encerrarApresentacao(db, "A", true, AGORA);
    expect(await acharCobranca(db, token, AGORA)).toBeUndefined();
    expect((await chamar({ token, acao: "pagar" })).status).toBe(404);
  });

  it("nenhum outro campo é aceito: nem cartão, nem senha, nem CPF, nem valor", async () => {
    const { token } = await cobranca();
    for (const extra of [{ cartao: "4111" }, { cpf: "1" }, { senha: "1" }, { valor: 1 }]) {
      expect((await chamar({ token, acao: "pagar", ...extra })).status).toBe(400);
    }
    expect((await chamar({ token, acao: "recusar" })).status).toBe(400);
    expect((await chamar("{")).status).toBe(400);
    expect((await chamar({ token, acao: "pagar", x: "a".repeat(600) })).status).toBe(413);
  });
});
