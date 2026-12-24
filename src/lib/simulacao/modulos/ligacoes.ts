import { diaDe, minutoLocal, vagaEm } from "../agenda";
import { escolherVagas } from "../atendente/vagas";
import type { Assunto, Fala, Opcao } from "../atendente/responder";
import { falasDe } from "../falas";
import { formatarQuando, quandoNaFrase } from "../formato";
import { preencher } from "../texto";
import type { EstadoApresentacao, EventoSimulacao } from "../tipos";
import { nomeDoHorario, type Agendamento } from "./agendamento";
import { comFalas } from "./conversa";

/**
 * O QUE UM MÓDULO PROVOCA NO OUTRO, num lugar só. Roda depois de todo evento
 * aceito, dentro da mesma transação: quem olha a sessão nunca vê o pagamento
 * aprovado sem o horário garantido, nem o relógio adiante sem o lembrete.
 */
export function ligar(
  antes: EstadoApresentacao,
  depois: EstadoApresentacao,
  evento: EventoSimulacao,
): EstadoApresentacao {
  return avisarNaConversa(antes, agendarOrcamento(antes, garantirHorario(antes, depois), evento), evento);
}

function aprovadaAgora(antes: EstadoApresentacao, depois: EstadoApresentacao) {
  if (antes.modulos.pagamento === depois.modulos.pagamento) return undefined;
  return depois.modulos.pagamento?.cobrancas.find(
    (c) =>
      c.status === "aprovado" &&
      antes.modulos.pagamento?.cobrancas.find((a) => a.id === c.id)?.status !== "aprovado",
  );
}

/** Sinal pago confirma o horário sozinho. */
function garantirHorario(antes: EstadoApresentacao, depois: EstadoApresentacao): EstadoApresentacao {
  const paga = aprovadaAgora(antes, depois);
  const agenda = depois.modulos.agendamento;
  if (!paga || !agenda) return depois;
  return {
    ...depois,
    modulos: {
      ...depois.modulos,
      agendamento: {
        lista: agenda.lista.map((a) =>
          a.id === paga.agendamento && (a.status === "aguardando" || a.status === "remarcado")
            ? { ...a, status: "confirmado" as const }
            : a,
        ),
      },
    },
  };
}

/** Orçamento aceito é horário marcado: já nasce confirmado, com o valor combinado. */
function agendarOrcamento(
  antes: EstadoApresentacao,
  depois: EstadoApresentacao,
  evento: EventoSimulacao,
): EstadoApresentacao {
  const agenda = depois.config.agendamento;
  const lista = depois.modulos.agendamento?.lista;
  if (antes.modulos.orcamento === depois.modulos.orcamento || !agenda || !lista) return depois;
  const aceito = depois.modulos.orcamento?.orcamentos.find((o) => o.agendamento === evento.id);
  if (!aceito) return depois;
  const [item, ...tambem] = aceito.servicos;
  const inicio = aceito.inicio!;
  const novo: Agendamento = {
    id: evento.id,
    item,
    ...(tambem.length > 0 && { tambem }),
    valorCent: aceito.valorCent!,
    ...(aceito.cliente && { cliente: aceito.cliente }),
    ...(agenda.profissionais.length > 0 && { profissional: vagaEm(agenda, lista, inicio) ?? 0 }),
    inicio,
    status: "confirmado",
    em: evento.em,
  };
  return { ...depois, modulos: { ...depois.modulos, agendamento: { lista: [...lista, novo] } } };
}

function avisarNaConversa(
  antes: EstadoApresentacao,
  depois: EstadoApresentacao,
  evento: EventoSimulacao,
): EstadoApresentacao {
  const config = depois.config.conversa;
  const estado = depois.modulos.conversa;
  const agenda = depois.config.agendamento;
  const lista = depois.modulos.agendamento?.lista;
  if (!config || !estado || !agenda || !lista) return depois;

  const f = falasDe(config.idioma);
  // Depois de avançar o tempo, "agora" já é o novo.
  const salto =
    (depois.modulos.tempo?.avancoMs ?? 0) - (antes.modulos.tempo?.avancoMs ?? 0);
  const agora = evento.em + salto;
  const hoje = diaDe(minutoLocal(agora, agenda.offsetMin));
  const dizer = (modelo: string, a: Agendamento) =>
    preencher(modelo, {
      item: nomeDoHorario(agenda, a),
      quando: quandoNaFrase(a.inicio, hoje, config.idioma, config.palavras),
    });

  let fala: Fala | undefined;
  let assunto: Assunto | undefined;

  const paga = aprovadaAgora(antes, depois);
  const alvoPago = paga && lista.find((a) => a.id === paga.agendamento);
  if (alvoPago) {
    fala = { texto: dizer(paga.tipo === "total" ? f.pag.totalRecebido : f.pag.sinalRecebido, alvoPago) };
  } else if (evento.modulo === "agendamento" && evento.autor === "painel") {
    const alvo = lista.find((a) => a.id === evento.dados.id);
    // Quem marcou pela folha já vê a resposta lá; aqui, só o que nasceu aqui.
    if (alvo && estado.agendamentos.includes(alvo.id)) {
      if (alvo.status === "confirmado") fala = { texto: dizer(f.auto.equipeConfirmou, alvo) };
      if (alvo.status === "remarcado") fala = { texto: dizer(f.auto.equipeRemarcou, alvo) };
      if (alvo.status === "recusado") {
        const opcoes = escolherVagas(agenda, lista, agora, {}).inicios.map(
          (inicio): Opcao => ({
            rotulo: formatarQuando(inicio, hoje, config.idioma, config.palavras),
            acao: { t: "horario", inicio, item: alvo.item },
          }),
        );
        fala = { texto: dizer(f.auto.equipeRecusou, alvo), ...(opcoes.length > 0 && { opcoes }) };
        assunto = { item: alvo.item };
      }
    }
  } else if (evento.modulo === "tempo" && evento.tipo === "avancar") {
    const { ultimo } = depois.modulos.tempo ?? {};
    const alvo = ultimo && lista.find((a) => a.id === ultimo.agendamento);
    if (alvo && ultimo.passo === "antes") {
      fala = {
        texto: dizer(f.tempo.lembrete, alvo),
        opcoes: [
          { rotulo: f.tempo.bConfirmar, acao: { t: "presenca", id: alvo.id } },
          { rotulo: f.tempo.bRemarcar, acao: { t: "remarcar", id: alvo.id } },
          { rotulo: f.tempo.bCancelar, acao: { t: "cancelar", id: alvo.id } },
        ],
      };
      assunto = { lembrete: alvo.id };
    } else if (alvo) {
      fala = config.semAvaliacao
        ? { texto: f.tempo.obrigado }
        : {
            texto: `${f.tempo.obrigado}\n${f.tempo.avalie}`,
            opcoes: [{ rotulo: f.tempo.bAvaliar, acao: { t: "avaliar" } }],
          };
    }
  }
  if (!fala) return depois;
  return {
    ...depois,
    modulos: {
      ...depois.modulos,
      conversa: comFalas({ ...estado, ...(assunto && { assunto }) }, [fala], {
        id: evento.id,
        seq: depois.seq,
        em: agora,
        imediato: true,
      }),
    },
  };
}
