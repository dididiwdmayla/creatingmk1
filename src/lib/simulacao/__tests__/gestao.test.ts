import { describe, expect, it } from "vitest";

import { horariosLivres, diaDe } from "../agenda";
import { clientesDoNegocio, comoChamar, nomeDoCliente } from "../clientes";
import { limparSimulacao, validaSimulacao } from "../config";
import { falasDe } from "../falas";
import { contaDoHorario, valorDoSinal } from "../modulos/pagamento";
import { comSite } from "../modulos/site";
import { iniciais, nomeDigitado, pareceNome } from "../nome";
import { aplicarEvento } from "../nucleo";
import type { EstadoApresentacao, EventoSimulacao } from "../tipos";
import { origemDoHorario } from "@/components/simulacao/painel/pecas";
import { AGORA, H, TERCA, evento, sessaoCompleta } from "./apoio";

const AS_15 = TERCA + 15 * H;
const AS_16 = TERCA + 16 * H;
const { ges } = falasDe("pt-BR");

/** A sessão completa com "Meu site", que é onde moram os ajustes ao vivo. */
function sessao(extra: Parameters<typeof sessaoCompleta>[0] = {}): EstadoApresentacao {
  const base = sessaoCompleta(extra);
  return {
    ...base,
    config: {
      ...base.config,
      modulos: [...base.config.modulos, "site"],
      site: { idioma: "pt-BR", moeda: "BRL", itens: base.config.agendamento!.itens },
    },
    modulos: { ...base.modulos, site: { itens: {} } },
  };
}

function aplicar(estado: EstadoApresentacao, ...eventos: EventoSimulacao[]): EstadoApresentacao {
  return eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`${e.modulo}.${e.tipo}: ${r.motivo}`);
    return r.estado;
  }, estado);
}
const motivo = (estado: EstadoApresentacao, e: EventoSimulacao) => {
  const r = aplicarEvento(estado, e);
  return r.ok ? undefined : r.motivo;
};
const marcar = (item = 0, inicio = AS_15, extra = {}) => evento("cliente", "agendar", { item, inicio, ...extra });
const ajustar = (dados: Record<string, unknown>) => evento("painel", "ajustar", dados, { modulo: "site" });
const pagar = (tipo: string, dados: Record<string, unknown>, autor: "cliente" | "painel" = "cliente") =>
  evento(autor, tipo, dados, { modulo: "pagamento" });
const primeiro = (estado: EstadoApresentacao) => estado.modulos.agendamento!.lista[0];

describe("quem confirma o horário", () => {
  it("dono: espera o toque", () => {
    expect(primeiro(aplicar(sessao(), marcar())).status).toBe("aguardando");
  });

  it("na hora: já nasce confirmado, e o painel ainda pode remarcar", () => {
    const estado = aplicar(sessao({ confirmacao: "hora" }), marcar());
    expect(primeiro(estado).status).toBe("confirmado");
    const depois = aplicar(estado, evento("painel", "remarcar", { id: primeiro(estado).id, inicio: AS_16 }));
    expect(primeiro(depois).status).toBe("remarcado");
  });

  it("ao pagar: fica separado e confirma sozinho quando o sinal entra", () => {
    const pedido = marcar();
    const estado = aplicar(sessao({ confirmacao: "pago" }), pedido);
    expect(primeiro(estado).status).toBe("aguardando");
    const cobranca = pagar("cobrar", { agendamento: pedido.id, tipo: "sinal", metodo: "pix" });
    const pago = aplicar(estado, cobranca, pagar("pagar", { id: cobranca.id }), pagar("concluir", { id: cobranca.id }));
    expect(primeiro(pago).status).toBe("confirmado");
  });

  it("ao pagar, num serviço sem preço: confirma na hora, porque não há o que esperar", () => {
    expect(primeiro(aplicar(sessao({ confirmacao: "pago" }), marcar(4))).status).toBe("confirmado");
  });

  it("o dono muda ao vivo, e só vale dali em diante", () => {
    const antes = marcar();
    const estado = aplicar(sessao(), antes, ajustar({ confirmacao: "hora" }), marcar(1, AS_16));
    const [velho, novo] = estado.modulos.agendamento!.lista;
    expect([velho.status, novo.status]).toEqual(["aguardando", "confirmado"]);
    // A configuração guardada continua a original.
    expect(estado.config.agendamento!.confirmacao).toBeUndefined();
    expect(comSite(estado).config.agendamento!.confirmacao).toBe("hora");
  });

  it("ajuste torto, do cliente ou sem pagamento na sessão é recusado", () => {
    expect(motivo(sessao(), ajustar({}))).toBe("invalido");
    expect(motivo(sessao(), ajustar({ confirmacao: "talvez" }))).toBe("invalido");
    expect(motivo(sessao(), ajustar({ confirmacao: "hora", sobra: 1 }))).toBe("invalido");
    expect(motivo(sessao(), ajustar({ metodos: [] }))).toBe("invalido");
    expect(motivo(sessao(), ajustar({ sinalPct: 0 }))).toBe("invalido");
    expect(motivo(sessao(), evento("cliente", "ajustar", { confirmacao: "hora" }, { modulo: "site" }))).toBe("proibido");
    const semPagamento = sessao();
    delete semPagamento.config.pagamento;
    expect(motivo(semPagamento, ajustar({ confirmacao: "pago" }))).toBe("invalido");
    expect(motivo(semPagamento, ajustar({ cobranca: "sinal" }))).toBe("invalido");
  });

  it("desfazer o site não mexe em como o negócio trabalha", () => {
    const estado = aplicar(sessao(), ajustar({ confirmacao: "hora" }), evento("painel", "desfazer", {}, { modulo: "site" }));
    expect(comSite(estado).config.agendamento!.confirmacao).toBe("hora");
  });
});

describe("o que se cobra pelo site", () => {
  const comCobranca = (cobranca: string) => {
    const pedido = marcar();
    return { pedido, estado: aplicar(sessao(), ajustar({ cobranca }), pedido) };
  };

  it("só o sinal: não deixa pagar tudo", () => {
    const { pedido, estado } = comCobranca("sinal");
    expect(motivo(estado, pagar("cobrar", { agendamento: pedido.id, tipo: "total", metodo: "pix" }))).toBe("invalido");
    expect(motivo(estado, pagar("cobrar", { agendamento: pedido.id, tipo: "sinal", metodo: "pix" }))).toBeUndefined();
  });

  it("valor inteiro: cobra os 45, e não 30% deles", () => {
    const { pedido, estado } = comCobranca("total");
    expect(valorDoSinal(comSite(estado), primeiro(estado))).toBe(4_500);
    expect(motivo(estado, pagar("cobrar", { agendamento: pedido.id, tipo: "sinal", metodo: "pix" }))).toBe("invalido");
  });

  it("nada: não há o que pagar no celular, e o balcão ainda recebe", () => {
    const { pedido, estado } = comCobranca("nada");
    expect(valorDoSinal(comSite(estado), primeiro(estado))).toBeUndefined();
    expect(motivo(estado, pagar("cobrar", { agendamento: pedido.id, tipo: "sinal", metodo: "pix" }))).toBe("invalido");
    const pago = aplicar(estado, pagar("receber", { agendamento: pedido.id }, "painel"));
    expect(contaDoHorario(pago, primeiro(pago))).toEqual({ valorCent: 4_500, pagoCent: 4_500, faltaCent: 0 });
  });

  it("no balcão entra só o que falta depois do sinal, uma vez, e só pelo dono", () => {
    const pedido = marcar();
    const cobranca = pagar("cobrar", { agendamento: pedido.id, tipo: "sinal", metodo: "pix" });
    const estado = aplicar(sessao(), pedido, cobranca, pagar("pagar", { id: cobranca.id }), pagar("concluir", { id: cobranca.id }));
    expect(contaDoHorario(estado, primeiro(estado))).toEqual({ valorCent: 4_500, pagoCent: 1_350, faltaCent: 3_150 });
    expect(motivo(estado, pagar("receber", { agendamento: pedido.id }))).toBe("proibido");
    const pago = aplicar(estado, pagar("receber", { agendamento: pedido.id }, "painel"));
    expect(pago.modulos.pagamento!.cobrancas.map((c) => c.valorCent)).toEqual([1_350, 3_150]);
    expect(motivo(pago, pagar("receber", { agendamento: pedido.id }, "painel"))).toBe("invalido");
  });

  it("Pix fora do Brasil não se liga nem à mão", () => {
    const estado = sessao();
    estado.config.pagamento = { ...estado.config.pagamento!, metodos: ["cartao"], possiveis: ["cartao"] };
    expect(motivo(estado, ajustar({ metodos: ["pix", "cartao"] }))).toBe("invalido");
  });
});

describe("antecedência e folga", () => {
  it("antecedência de 2 h tira do cliente o que está perto, e não do dono", () => {
    const estado = sessao({ antecedenciaMin: 120 });
    const as11 = TERCA + 11 * H;
    expect(motivo(estado, marcar(0, as11))).toBe("passou");
    expect(motivo(estado, evento("painel", "marcar", { item: 0, inicio: as11, nome: "Rita Lemos" }))).toBeUndefined();
    expect(horariosLivres(estado.config.agendamento!, [], diaDe(TERCA), AGORA)[0]).toBe(TERCA + 13 * H);
  });

  it("folga de 15 min espaça a grade, sem passar da hora de fechar", () => {
    const horas = horariosLivres(sessao({ folgaMin: 15 }).config.agendamento!, [], diaDe(TERCA) + 1, AGORA);
    expect(horas[1] - horas[0]).toBe(75);
    expect(horas.at(-1)! + 60).toBeLessThanOrEqual(TERCA + 1_440 + 18 * H);
  });
});

describe("o nome de quem marca", () => {
  it("vai com o pedido, limpo, e o painel lista a pessoa", () => {
    const estado = aplicar(sessao({ pedirNome: true }), marcar(0, AS_15, { nome: "  Marina   Duarte <b>Alves</b> " }));
    expect(primeiro(estado).cliente).toBe("Marina Duarte bAlves/b");
    expect(nomeDoCliente(estado)).toBe("Marina Duarte bAlves/b");
    expect(clientesDoNegocio(estado).map((c) => c.nome)).toEqual(["Marina Duarte bAlves/b"]);
  });

  it("sem nome continua valendo, como Cliente teste", () => {
    expect(comoChamar(aplicar(sessao(), marcar()))).toBe("Cliente teste");
  });

  it("a mesma pessoa escrita de dois jeitos é um cliente só, com o que pagou", () => {
    const um = marcar(0, AS_15, { nome: "Marina Duarte" });
    const estado = aplicar(
      sessao(),
      um,
      marcar(1, AS_16, { nome: "marina duarte" }),
      pagar("receber", { agendamento: um.id }, "painel"),
    );
    const [cliente, ...resto] = clientesDoNegocio(estado);
    expect(resto).toHaveLength(0);
    expect(cliente.horarios).toHaveLength(2);
    expect(cliente.pagoCent).toBe(4_500);
  });

  it("o dono marca pelo balcão: precisa de nome, já entra confirmado e ocupa o site", () => {
    expect(motivo(sessao(), evento("painel", "marcar", { item: 0, inicio: AS_15 }))).toBe("invalido");
    expect(motivo(sessao(), evento("cliente", "marcar", { item: 0, inicio: AS_15, nome: "Rita" }))).toBe("proibido");
    const estado = aplicar(sessao(), evento("painel", "marcar", { item: 0, inicio: AS_15, nome: "Rita Lemos" }));
    expect(primeiro(estado)).toMatchObject({ cliente: "Rita Lemos", status: "confirmado", doDono: true });
    expect(motivo(estado, marcar())).toBe("ocupado");
    // Não é o cliente que está com o outro celular.
    expect(nomeDoCliente(estado)).toBeUndefined();
  });

  it("nome de verdade, com acento, apóstrofo e hífen; número e frase não", () => {
    for (const n of ["Marina Duarte", "João d'Ávila", "Ana-Lúcia Sá", "Zé"]) expect(pareceNome(n), n).toBe(true);
    for (const n of ["11 99999-0000", "quanto custa?", "2", "é às 15:30"]) expect(pareceNome(n), n).toBe(false);
    expect(nomeDigitado("11999990000")).toBeNull();
    expect(nomeDigitado(undefined)).toBeUndefined();
    expect([iniciais("Marina Duarte Alves"), iniciais("Zé"), iniciais("")]).toEqual(["MA", "Z", ""]);
  });
});

describe("pela conversa", () => {
  const dizer = (texto: string) => evento("cliente", "texto", { texto }, { modulo: "conversa" });
  const ultima = (estado: EstadoApresentacao) => estado.modulos.conversa!.mensagens.at(-1)!;
  const tocar = (estado: EstadoApresentacao, opcao = 0) =>
    evento("cliente", "toque", { mensagem: ultima(estado).id, opcao }, { modulo: "conversa" });
  const marcado = (extra: Parameters<typeof sessao>[0] = {}) => {
    const pedindo = aplicar(sessao({ pedirNome: true, ...extra }), dizer("quero marcar um corte amanhã"));
    return aplicar(pedindo, tocar(pedindo));
  };

  it("marca, pergunta o nome, anota e só então oferece o pagamento", () => {
    const estado = marcado();
    expect(ultima(estado).texto).toContain(ges.qualNome);
    expect(ultima(estado).opcoes).toBeUndefined();
    const comNome = aplicar(estado, dizer("Marina Duarte Domingos"));
    expect(ultima(comNome).texto).toContain("Anotado, Marina Duarte Domingos.");
    expect(ultima(comNome).opcoes?.[0].acao.t).toBe("pagar");
    expect(primeiro(comNome).cliente).toBe("Marina Duarte Domingos");
  });

  it("quem responde com outra pergunta é atendido, e não vira nome", () => {
    for (const frase of ["onde fica?", "cancelar", "quais os preços"]) {
      const estado = aplicar(marcado(), dizer(frase));
      expect(ultima(estado).texto, frase).not.toContain("Anotado");
      expect(primeiro(estado).cliente, frase).toBeUndefined();
    }
  });

  it("não pergunta de novo a quem já disse, nem quando o dono desligou", () => {
    const estado = aplicar(marcado(), dizer("Marina Duarte"), dizer("quero marcar barba amanhã"));
    const outra = aplicar(estado, tocar(estado, 1));
    expect(ultima(outra).texto).not.toContain(ges.qualNome);
    expect(outra.modulos.agendamento!.lista.at(-1)!.cliente).toBe("Marina Duarte");
    expect(ultima(marcado({ pedirNome: undefined })).texto).not.toContain(ges.qualNome);
  });

  it("diz a verdade sobre a confirmação", () => {
    expect(ultima(marcado({ confirmacao: "hora" })).texto).toContain("está confirmado");
    expect(ultima(marcado({ confirmacao: "pago" })).texto).toContain("assim que o pagamento entrar");
  });
});

describe("a aba do editor", () => {
  const cheia = {
    confirmacao: "pago",
    cobranca: "sinal",
    metodos: ["pix"],
    antecedenciaMin: 120,
    folgaMin: 10,
    pedirNome: false,
    agendaVazia: true,
  } as const;

  it("aceita, limpa e devolve o que foi escolhido", () => {
    const problemas: string[] = [];
    expect(validaSimulacao(cheia, problemas)).toEqual(cheia);
    expect(problemas).toEqual([]);
    expect(limparSimulacao({ ...cheia, metodos: ["pix"] })).toEqual(cheia);
  });

  it.each([
    { confirmacao: "sim" },
    { cobranca: "nada" },
    { metodos: ["boleto"] },
    { antecedenciaMin: 7 },
    { folgaMin: 500 },
    { pedirNome: true },
    { agendaVazia: false },
  ])("recusa %o", (valor) => {
    const problemas: string[] = [];
    expect(validaSimulacao(valor, problemas)).toBeUndefined();
    expect(problemas).toHaveLength(1);
  });
});

describe("como o cliente agenda, trocado ao vivo", () => {
  const modo = (estado: EstadoApresentacao) => comSite(estado).config.agendaPor;

  it("vale na hora e não mexe no resto dos ajustes", () => {
    const estado = aplicar(sessao(), ajustar({ antecedenciaMin: 60 }), ajustar({ agendaPor: "site" }));
    expect(modo(estado)).toBe("site");
    expect(comSite(estado).config.agendamento!.antecedenciaMin).toBe(60);
    expect(modo(aplicar(estado, ajustar({ agendaPor: "whatsapp" })))).toBe("whatsapp");
  });

  it("só o painel troca, e só para um dos três", () => {
    expect(motivo(sessao(), ajustar({ agendaPor: "telefone" }))).toBe("invalido");
    expect(motivo(sessao(), { ...ajustar({ agendaPor: "site" }), autor: "cliente" })).toBeTruthy();
  });

  it("vale também em ramo sem agenda", () => {
    const { config, ...resto } = aplicar(sessao(), ajustar({ agendaPor: "site" }));
    expect(modo({ ...resto, config: { ...config, agendamento: undefined } })).toBe("site");
  });

  it("desfazer o site não desfaz a escolha", () => {
    const estado = aplicar(sessao(), ajustar({ agendaPor: "site" }), evento("painel", "desfazer", {}, { modulo: "site" }));
    expect(modo(estado)).toBe("site");
  });
});

describe("site e conversa na mesma agenda", () => {
  const texto = (t: string) => evento("cliente", "texto", { texto: t }, { modulo: "conversa" });
  /** Conversa até o automático oferecer horários, e devolve o toque no primeiro. */
  function ateOferecer(estado: EstadoApresentacao) {
    let atual = aplicar(estado, texto("quero marcar um corte hoje"));
    for (let i = 0; i < 4; i += 1) {
      const fala = atual.modulos.conversa!.mensagens.findLast((m) => m.opcoes?.length);
      const n = fala!.opcoes!.findIndex((o) => "inicio" in o.acao);
      const toque = evento("cliente", "toque", { mensagem: fala!.id, opcao: Math.max(n, 0) }, { modulo: "conversa" });
      if (n >= 0) return { atual, toque, inicio: (fala!.opcoes![n].acao as unknown as { inicio: number }).inicio };
      atual = aplicar(atual, toque);
    }
    throw new Error("o automático não ofereceu horário");
  }

  it("cada horário diz por onde entrou", () => {
    const { atual, toque } = ateOferecer(sessao());
    const estado = aplicar(atual, toque, marcar(0, AS_16));
    const [daConversa, doSite] = [estado.modulos.agendamento!.lista.find((a) => a.id === toque.id)!, estado.modulos.agendamento!.lista.find((a) => a.inicio === AS_16)!];
    expect(origemDoHorario(estado, daConversa)).toBe("conversa");
    expect(origemDoHorario(estado, doSite)).toBe("site");
  });

  it("disputando o mesmo horário, o primeiro fica e o site deixa de oferecer", () => {
    const { atual, toque, inicio } = ateOferecer(sessao());
    // Pela conversa primeiro: a folha recebe "ocupado".
    const pelaConversa = aplicar(atual, toque);
    expect(motivo(pelaConversa, marcar(0, inicio))).toBe("ocupado");
    expect(horariosLivres(pelaConversa.config.agendamento!, pelaConversa.modulos.agendamento!.lista, diaDe(inicio), AGORA)).not.toContain(inicio);
    // Pelo site primeiro: a conversa responde com outros, sem marcar em cima.
    const peloSite = aplicar(atual, marcar(0, inicio), toque);
    expect(peloSite.modulos.agendamento!.lista.filter((a) => a.inicio === inicio)).toHaveLength(1);
    expect(origemDoHorario(peloSite, peloSite.modulos.agendamento!.lista.find((a) => a.inicio === inicio)!)).toBe("site");
  });
});
