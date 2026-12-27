import { formatarValorMoeda } from "@/lib/demos/precos";

import { diaDe, MIN_DIA, minutoLocal } from "../agenda";
import { falasDe, raizDasFalas, type Falas } from "../falas";
import { formatarHora, formatarQuando, quandoNaFrase } from "../formato";
import { pareceNome } from "../nome";
import {
  nomeDoHorario,
  ocupaHorario,
  type Agendamento,
  type ConfigAgendamento,
} from "../modulos/agendamento";
import {
  tiposDeCobranca,
  valorDaCobranca,
  type ConfigPagamento,
} from "../modulos/pagamento";
import type { Pedido } from "../modulos/pedido";
import { preencher } from "../texto";
import type { MotivoRecusa } from "../tipos";
import { itensNaOrdem, itemUnico } from "../itens";
import { atalhoPedido, textosDoAtalho, type ModuloDeAtalho } from "./atalhos";
import { entender, itensCitadosNoTexto, numeroDaOpcao, type Entendido, type Intencao } from "./entender";
import { janelasDoDia, semanaPorExtenso, situacaoAgora, textoDasJanelas } from "./funcionamento";
import { normalizar } from "./texto";
import { escolherVagas } from "./vagas";

/**
 * O ATENDENTE AUTOMÁTICO — do que o cliente disse para o que se responde.
 * Puro e sem IA: cada número que sai daqui (preço, hora, endereço) é lido da
 * configuração da sessão, que por sua vez é a demo. Onde a demo não tem o
 * dado, a resposta é chamar uma pessoa.
 */

export interface ConfigConversa {
  negocio: string;
  idioma: string;
  moeda: string;
  palavras: { hoje: string; amanha: string };
  endereco?: string;
  /** O que a demo escreve de horário, quando não veio do Google. */
  horariosTexto?: string[];
  /** A skin tem regra de texto (advocacia): preço nenhum é dito por aqui. */
  restrito?: true;
  /** Skin cuja regra proíbe falar em avaliação. */
  semAvaliacao?: true;
}

/** O que um botão de resposta faz. Só o que o próprio atendente ofereceu. */
export type Acao =
  | { t: "perguntar"; o: Extract<Intencao, "agendar" | "preco" | "onde" | "funcionamento" | "servicos" | "pessoa">; item?: number }
  /** Escolheu um horário. `itens`: o serviço ainda está entre estes. */
  | { t: "horario"; inicio: number; item?: number; itens?: number[]; remarca?: string }
  /** Disse para que é o horário já escolhido. */
  | { t: "item"; item: number; inicio: number }
  | { t: "saber"; item: number }
  | { t: "presenca" | "remarcar" | "cancelar"; id: string }
  /** Abre a folha de pagamento (no app) ou vira link (no WhatsApp). */
  | { t: "pagar"; id: string }
  /** Abre a folha de outro módulo (no app) ou aponta para o site (no WhatsApp). */
  | { t: "abrir"; modulo: ModuloDeAtalho; item?: number }
  | { t: "avaliar" };

export interface Opcao {
  rotulo: string;
  detalhe?: string;
  acao: Acao;
}

export interface Fala {
  texto: string;
  opcoes?: Opcao[];
  /** Muitas opções: abre como lista, em vez de botões soltos. */
  lista?: true;
  /** Desenha o cartão de localização do negócio. */
  local?: true;
}

/** O fio da conversa: o que ficou por decidir na última resposta. */
export interface Assunto {
  item?: number;
  itens?: number[];
  /** Horário escolhido, faltando o serviço. */
  inicio?: number;
  /** Agendamento que está mudando de horário. */
  remarca?: string;
  /** Agendamento do último lembrete: "sim" responde a ele. */
  lembrete?: string;
  /** Agendamento que acabou de nascer e ainda não tem nome. */
  nome?: string;
}

export interface ContextoAtendente {
  config: ConfigConversa;
  /** Serviços e funcionamento. Existe mesmo sem o módulo de agenda. */
  agenda?: ConfigAgendamento;
  /** O negócio não marca horário: sem o módulo de agenda. */
  semMarcar?: true;
  /** Pedido, triagem e orçamento: o que se resolve numa folha, não por mensagem. */
  atalhos?: readonly ModuloDeAtalho[];
  /** O último pedido do cliente. */
  pedido?: Pedido;
  /** Cozinha cheia. */
  pausado?: true;
  lista: readonly Agendamento[];
  pagamento?: ConfigPagamento;
  /** Já disse o nome nesta apresentação. */
  nomeDoCliente?: string;
  /** Hora da sessão. */
  agora: number;
  assunto?: Assunto;
  /** As opções da última mensagem do atendente ("1" e o texto do botão valem). */
  opcoes?: readonly Opcao[];
  jaChamou?: boolean;
  /** Mexe na agenda de verdade; devolve o que ela respondeu. */
  naAgenda(
    tipo: "agendar" | "trocar" | "cancelar" | "presenca" | "identificar",
    dados: Record<string, unknown>,
  ): { ok: true; lista: readonly Agendamento[]; id: string } | { ok: false; motivo: MotivoRecusa };
}

export interface RespostaAtendente {
  falas: Fala[];
  assunto?: Assunto;
  /** Precisa de alguém da equipe. */
  chamar?: true;
  /** Deu a informação ou marcou: conta como resolvido sem ninguém. */
  resolveu?: true;
}

/** Verbos de quem está pedindo algo, e não dizendo como se chama. */
const PEDIDO_CLARO =
  /\b(quero|queria|pode|posso|tem|qual|quais|quanto|onde|como|cancelar|remarcar|falar|ver|want|can|cancel|reschedule|where|how|what|quiero|puedo|cuanto|donde|veux|peux|annuler|ou|combien|mochte|kann|absagen|wo|wie|voglio|posso|annulla|dove|wil|kan|annuleren|waar|hoe)\b/;

/** Botão solto até aqui; daí em diante, lista. */
const MAX_BOTOES = 3;

class Atendente {
  private readonly f: Falas;
  private readonly hoje: number;

  constructor(private readonly c: ContextoAtendente) {
    this.f = falasDe(c.config.idioma);
    this.hoje = diaDe(minutoLocal(c.agora, c.agenda?.offsetMin ?? 0));
  }

  // --- pedaços de texto --------------------------------------------------

  private quando(minuto: number): string {
    return formatarQuando(minuto, this.hoje, this.c.config.idioma, this.c.config.palavras);
  }

  private naFrase(minuto: number): string {
    return quandoNaFrase(minuto, this.hoje, this.c.config.idioma, this.c.config.palavras);
  }

  private nomeDoDia(dia: number): string {
    const { idioma, palavras } = this.c.config;
    if (dia === this.hoje) return palavras.hoje;
    if (dia === this.hoje + 1) return palavras.amanha;
    const nome = new Intl.DateTimeFormat(idioma, { weekday: "long", timeZone: "UTC" }).format(
      dia * MIN_DIA * 60_000,
    );
    return nome.charAt(0).toUpperCase() + nome.slice(1);
  }

  /** Os itens que ainda se pode pedir: vendido sai das listas. */
  private get aVenda(): number[] {
    return itensNaOrdem(this.itens).flatMap(({ item, i }) => (item.vendido ? [] : [i]));
  }

  private get itens() {
    return this.c.agenda?.itens ?? [];
  }

  private botoes(...quais: ("agendar" | "preco" | "onde" | "funcionamento" | "servicos" | "pessoa")[]): Opcao[] {
    const { auto } = this.f;
    const rotulos = {
      agendar: auto.bVerHorarios,
      preco: auto.bPrecos,
      onde: auto.bEndereco,
      funcionamento: auto.bFuncionamento,
      servicos: auto.bServicos,
      pessoa: auto.bPessoa,
    };
    return quais
      .filter((q) => (q !== "agendar" || this.marca) && (q !== "onde" || this.c.config.endereco))
      .filter((q) => q !== "preco" || this.itens.some((i) => i.preco))
      .map((o) => ({ rotulo: rotulos[o], acao: { t: "perguntar", o } }));
  }

  private get marca(): boolean {
    return !!this.c.agenda && !this.c.semMarcar;
  }

  private atalhos(item?: number): Opcao[] {
    return (this.c.atalhos ?? []).map((modulo) => ({
      rotulo: textosDoAtalho(modulo, this.f).chamada,
      acao: { t: "abrir", modulo, ...(item !== undefined && { item }) },
    }));
  }

  /** O passo seguinte de uma resposta: o atalho do ramo, e marcar horário. */
  private seguir(item?: number): Opcao[] {
    const agendar = this.botoes("agendar").map(
      (o): Opcao => (item === undefined ? o : { ...o, acao: { t: "perguntar", o: "agendar", item } }),
    );
    return [...this.atalhos(item), ...agendar];
  }

  private ajuda(): Opcao[] {
    return [
      ...this.atalhos(),
      ...this.botoes("agendar", "preco", "servicos", "onde", "funcionamento"),
    ].slice(0, MAX_BOTOES);
  }

  // --- respostas ---------------------------------------------------------

  private pessoa(texto: string): RespostaAtendente {
    if (this.c.jaChamou) {
      return { falas: [{ texto: this.f.auto.jaChamei, opcoes: this.ajuda() }], chamar: true };
    }
    return { falas: [{ texto }], chamar: true };
  }

  private preco(citados: readonly number[]): RespostaAtendente {
    const { auto } = this.f;
    const agendar = this.seguir();
    if (!this.itens.some((i) => i.preco)) {
      const texto = this.c.config.restrito
        ? auto.precoRestrito
        : preencher(auto.semPreco, { item: this.itens[citados[0] ?? 0]?.nome ?? "" });
      return { falas: [{ texto, opcoes: [...agendar, ...this.botoes("pessoa")] }] };
    }
    const quais = citados.length > 0 ? citados : this.aVenda;
    const linha = (i: number) => {
      const { nome, preco } = this.itens[i];
      return preco
        ? preencher(auto.preco, { item: nome, preco })
        : preencher(auto.semPreco, { item: nome });
    };
    if (citados.length === 1) {
      const [item] = citados;
      if (this.itens[item].vendido) {
        const { nome, marca = "vendido" as const } = this.itens[item];
        const texto = `${nome}: ${this.f.gestor.marcas[marca].toLowerCase()}.`;
        return { falas: [{ texto, opcoes: this.seguir() }], resolveu: true };
      }
      return {
        falas: [
          {
            texto: linha(item),
            opcoes: this.seguir(item),
          },
        ],
        assunto: { item },
        ...(this.itens[item].preco && { resolveu: true as const }),
      };
    }
    const corpo = quais
      .filter((i) => this.itens[i].preco)
      .map((i) => `• ${this.itens[i].nome}: ${this.itens[i].preco}`);
    // Citou só serviços sem preço numa casa que mostra os outros.
    if (corpo.length === 0) return { falas: [{ texto: quais.map(linha).join("\n"), opcoes: agendar }] };
    return {
      falas: [{ texto: [auto.precos, ...corpo].join("\n"), opcoes: agendar }],
      ...(citados.length > 1 && { assunto: { itens: [...citados] } }),
      resolveu: true,
    };
  }

  private servicos(): RespostaAtendente {
    return {
      falas: [
        {
          texto: this.f.auto.servicos,
          lista: true,
          opcoes: this.aVenda.map((item) => ({
            rotulo: this.itens[item].nome,
            ...(this.itens[item].preco && { detalhe: this.itens[item].preco }),
            acao: { t: "saber", item },
          })),
        },
      ],
      resolveu: true,
    };
  }

  private onde(): RespostaAtendente {
    const { endereco } = this.c.config;
    if (!endereco) return this.pessoa(this.f.auto.semEndereco);
    return {
      falas: [{ texto: preencher(this.f.auto.onde, { endereco }), local: true }],
      resolveu: true,
    };
  }

  private funcionamento({ dia, dias, agora }: Partial<Entendido>): RespostaAtendente {
    const { auto } = this.f;
    const { agenda, config } = this.c;
    // O que a demo ESCREVE vence o que a simulação supõe.
    // E o que o dono disse agora mesmo, em "Meu site", vence os dois.
    const dito =
      agenda?.aberto === undefined ? undefined : agenda.aberto ? `${this.f.site.abertoAgora}.` : auto.fechadoAgora;
    if (config.horariosTexto) {
      return {
        falas: [{ texto: [...(dito ? [dito, ""] : []), auto.horarios, ...config.horariosTexto].join("\n"), opcoes: this.seguir() }],
        resolveu: true,
      };
    }
    if (!agenda) return this.pessoa(auto.naoEntendi);
    const pedidos = agora && dia === this.hoje ? undefined : dia !== undefined ? [dia] : dias;
    if (pedidos) {
      const linhas = pedidos.map((d) => {
        const janelas = janelasDoDia(agenda, d);
        return janelas.length > 0
          ? preencher(auto.diaAberto, { dia: this.nomeDoDia(d), faixas: textoDasJanelas(janelas, config.idioma) })
          : preencher(auto.diaFechado, { dia: this.nomeDoDia(d) });
      });
      return { falas: [{ texto: linhas.join("\n"), opcoes: this.seguir() }], resolveu: true };
    }
    const situacao = situacaoAgora(agenda, this.c.agora);
    const peloHorario = situacao.aberto
      ? preencher(auto.abertoAgora, { hora: formatarHora(situacao.ate, config.idioma) })
      : situacao.volta === undefined
        ? auto.fechadoAgora
        : preencher(auto.fechadoVolta, { quando: this.naFrase(situacao.volta) });
    const estado = dito ?? peloHorario;
    const semana = semanaPorExtenso(agenda, config.idioma, auto.fechado).map((l) => `${l.dias}: ${l.horas}`);
    return {
      falas: [{ texto: [estado, "", auto.horarios, ...semana].join("\n"), opcoes: this.seguir() }],
      resolveu: true,
    };
  }

  /** Três horários livres, para escolher com um toque. */
  private horarios(
    pedido: Partial<Entendido>,
    { item, itens, remarca, abertura }: { item?: number; itens?: number[]; remarca?: string; abertura?: string },
  ): RespostaAtendente {
    const { auto } = this.f;
    const { agenda, lista, agora } = this.c;
    if (!agenda || !this.marca) return this.peloAtalho(item);
    const { inicios, motivo, noDia } = escolherVagas(agenda, lista, agora, { ...pedido, ignorar: remarca });
    if (inicios.length === 0) return { falas: [{ texto: auto.semNenhum }], chamar: true };

    const dia = pedido.dia !== undefined ? this.nomeDoDia(pedido.dia) : undefined;
    const texto =
      abertura ??
      (motivo === "semHora"
        ? auto.semVagaHora
        : motivo && dia
          ? preencher(motivo === "fechado" ? auto.fechadoDia : auto.semVagaDia, { dia })
          : dia && noDia
            ? preencher(auto.livresDia, { dia })
            : remarca
              ? auto.remarcarPara
              : item !== undefined && this.itens.length > 1
                ? preencher(auto.livresItem, { item: this.itens[item].nome })
                : auto.livres);
    return {
      falas: [
        {
          texto,
          opcoes: inicios.map((inicio) => ({
            rotulo: this.quando(inicio),
            acao: {
              t: "horario",
              inicio,
              ...(item !== undefined && { item }),
              ...(itens && { itens }),
              ...(remarca && { remarca }),
            },
          })),
        },
      ],
      assunto: { ...(item !== undefined && { item }), ...(itens && { itens }), ...(remarca && { remarca }) },
    };
  }

  private escolheu({ inicio, item, itens, remarca }: Extract<Acao, { t: "horario" }>): RespostaAtendente {
    const { auto } = this.f;
    if (remarca) {
      const r = this.c.naAgenda("trocar", { id: remarca, inicio });
      if (!r.ok) return this.naoDeu(r.motivo, { remarca });
      const novo = r.lista.find((a) => a.id === remarca);
      return {
        falas: [
          {
            texto: preencher(auto.remarcado, {
              item: this.itens[novo?.item ?? 0]?.nome ?? "",
              quando: this.naFrase(inicio),
            }),
          },
        ],
        resolveu: true,
      };
    }
    const unico = item ?? itemUnico(this.itens);
    if (unico !== undefined) return this.marcar(unico, inicio);
    const quais = itens ?? this.aVenda;
    return {
      falas: [
        {
          texto: preencher(auto.qualItem, { quando: this.naFrase(inicio) }),
          ...(quais.length > MAX_BOTOES && { lista: true as const }),
          opcoes: quais.map((i) => ({
            rotulo: this.itens[i].nome,
            ...(this.itens[i].preco && { detalhe: this.itens[i].preco }),
            acao: { t: "item", item: i, inicio },
          })),
        },
      ],
      assunto: { inicio, ...(itens && { itens }) },
    };
  }

  private marcar(item: number, inicio: number): RespostaAtendente {
    const { auto, ges } = this.f;
    const { agenda, nomeDoCliente } = this.c;
    const r = this.c.naAgenda("agendar", { item, inicio, ...(nomeDoCliente && { nome: nomeDoCliente }) });
    if (!r.ok) return this.naoDeu(r.motivo, { item });
    const modelo =
      agenda?.confirmacao === "hora"
        ? ges.jaConfirmado
        : agenda?.confirmacao === "pago" && this.cobranca(item)
          ? ges.separado
          : agenda?.confirmacao === "pago"
            ? ges.jaConfirmado
            : auto.agendado;
    const pronto = preencher(modelo, { item: this.itens[item].nome, quando: this.naFrase(inicio) });
    // Falta o nome: uma pergunta por vez, e o pagamento vem depois dela.
    if (agenda?.pedirNome && !nomeDoCliente) {
      return { falas: [{ texto: `${pronto}\n${ges.qualNome}` }], assunto: { nome: r.id }, resolveu: true };
    }
    return { falas: [this.comCobranca(pronto, item, r.id)], resolveu: true };
  }

  /** O que se cobra por este serviço, e com que palavras. */
  private cobranca(item: number): { oferta: string; botao: string } | undefined {
    const { pag, ges } = this.f;
    const { pagamento, config } = this.c;
    const valorCent = this.itens[item]?.valorCent;
    if (!pagamento || !valorCent) return undefined;
    const [tipo] = tiposDeCobranca(pagamento);
    const valor = formatarValorMoeda(
      valorDaCobranca(valorCent, tipo, pagamento.percentual) / 100,
      config.idioma,
      pagamento.moeda,
    );
    return tipo === "total"
      ? { oferta: preencher(ges.ofertaTotal, { valor }), botao: preencher(pag.pagarTudo, { valor }) }
      : { oferta: preencher(pag.ofertaSinal, { valor }), botao: preencher(pag.pagarSinal, { valor }) };
  }

  private comCobranca(texto: string, item: number, id: string): Fala {
    const cobranca = this.cobranca(item);
    if (!cobranca) return { texto };
    return {
      texto: `${texto}\n${cobranca.oferta}`,
      opcoes: [{ rotulo: cobranca.botao, acao: { t: "pagar", id } }],
    };
  }

  /** Respondeu à pergunta do nome? Só vale o que tem cara de nome. */
  private comNome(texto: string, id: string): RespostaAtendente | undefined {
    const alvo = this.c.lista.find((a) => a.id === id);
    if (!alvo || !pareceNome(texto)) return undefined;
    const r = this.c.naAgenda("identificar", { id, nome: texto });
    if (!r.ok) return undefined;
    const nome = r.lista.find((a) => a.id === id)?.cliente ?? texto;
    return {
      falas: [this.comCobranca(preencher(this.f.ges.anotado, { nome }), alvo.item, id)],
      resolveu: true,
    };
  }

  /** O horário escapou entre a oferta e o toque: pede desculpa com mais três. */
  private naoDeu(
    motivo: MotivoRecusa,
    { item, remarca }: { item?: number; remarca?: string },
  ): RespostaAtendente {
    if (motivo !== "ocupado" && motivo !== "passou") {
      return this.horarios({}, { item });
    }
    return this.horarios({}, { item, remarca, abertura: this.f.auto.tomado });
  }

  private get meu(): Agendamento | undefined {
    const corte = minutoLocal(this.c.agora, this.c.agenda?.offsetMin ?? 0);
    return [...this.c.lista].reverse().find((a) => !a.exemplo && !a.doDono && ocupaHorario(a) && a.inicio > corte);
  }

  private textoDoMeu(modelo: string, a: Agendamento): string {
    return preencher(modelo, {
      item: nomeDoHorario({ itens: this.itens }, a),
      quando: this.naFrase(a.inicio),
    });
  }

  /** Quem não marca horário resolve na folha do ramo; sem folha, uma pessoa. */
  private peloAtalho(item?: number, pedido?: ModuloDeAtalho): RespostaAtendente {
    const modulo = pedido ?? this.c.atalhos?.[0];
    if (!modulo) return this.pessoa(this.f.auto.naoEntendi);
    if (modulo === "pedido" && (this.c.pausado || this.c.agenda?.aberto === false)) {
      const { pausadoTexto, fechadoTexto } = this.f.ped;
      return { falas: [{ texto: this.c.pausado ? pausadoTexto : fechadoTexto }], resolveu: true };
    }
    return {
      falas: [{ texto: textosDoAtalho(modulo, this.f).convite, opcoes: this.atalhos(item).filter((o) => o.acao.t === "abrir" && o.acao.modulo === modulo) }],
      resolveu: true,
    };
  }

  private meuPedido({ numero, status, modo }: Pedido): RespostaAtendente {
    const { ped } = this.f;
    const nome = status === "entregue" && modo === "retirada" ? ped.retirado : ped.status[status];
    return {
      falas: [
        { texto: preencher(ped.situacao, { pedido: preencher(ped.numero, { n: numero }), status: nome }) },
      ],
      resolveu: true,
    };
  }

  private meuHorario(): RespostaAtendente {
    const { auto, tempo } = this.f;
    if (this.c.semMarcar && this.c.pedido) return this.meuPedido(this.c.pedido);
    const meu = this.meu;
    if (!meu) return this.horarios({}, { abertura: auto.semAgendamento });
    return {
      falas: [
        {
          texto: this.textoDoMeu(auto.seuHorario, meu),
          opcoes: [
            { rotulo: tempo.bRemarcar, acao: { t: "remarcar", id: meu.id } },
            { rotulo: tempo.bCancelar, acao: { t: "cancelar", id: meu.id } },
          ],
        },
      ],
      resolveu: true,
    };
  }

  private noMeu(t: "presenca" | "remarcar" | "cancelar", id: string | undefined, pedido: Partial<Entendido> = {}): RespostaAtendente {
    const { auto } = this.f;
    const alvo = id === undefined ? this.meu : this.c.lista.find((a) => a.id === id && ocupaHorario(a));
    if (!alvo) return this.horarios({}, { abertura: auto.semAgendamento });
    if (t === "remarcar") {
      return this.horarios(pedido, { remarca: alvo.id });
    }
    const r = this.c.naAgenda(t, { id: alvo.id });
    if (!r.ok) return this.pessoa(auto.naoEntendi);
    return {
      falas: [{ texto: this.textoDoMeu(t === "presenca" ? auto.presenca : auto.cancelado, alvo) }],
      resolveu: true,
    };
  }

  // --- entrada -----------------------------------------------------------

  tocar(acao: Acao): RespostaAtendente {
    switch (acao.t) {
      case "perguntar":
        return this.uma(acao.o, { itens: acao.item === undefined ? [] : [acao.item] });
      case "horario":
        return this.escolheu(acao);
      case "item":
        return this.marcar(acao.item, acao.inicio);
      case "saber":
        return this.preco([acao.item]);
      case "presenca":
      case "remarcar":
      case "cancelar":
        return this.noMeu(acao.t, acao.id);
      case "pagar":
        // A tela abre a folha antes de chegar aqui; por texto, só lembra.
        return this.meuHorario();
      case "abrir": {
        // No aplicativo, a tela abre a folha antes de chegar aqui.
        return { falas: [{ texto: textosDoAtalho(acao.modulo, this.f).peloSite }], resolveu: true };
      }
      case "avaliar":
        return { falas: [{ texto: this.f.tempo.soTela }] };
    }
  }

  private uma(intencao: Intencao, e: Partial<Entendido>): RespostaAtendente {
    const { auto } = this.f;
    const { assunto } = this.c;
    const citados = e.itens ?? [];
    switch (intencao) {
      case "pessoa":
        return this.pessoa(auto.naoEntendi);
      case "promessa":
        return this.pessoa(auto.promessa);
      case "preco":
        return this.preco(citados.length > 0 ? citados : assunto?.item !== undefined && !this.pediuTudo ? [assunto.item] : []);
      case "onde":
        return this.onde();
      case "funcionamento":
        return this.funcionamento(e);
      case "servicos":
        // "vocês fazem barba?" é uma pergunta sobre um serviço que existe.
        return citados.length > 0 ? this.preco(citados) : this.servicos();
      case "agendar": {
        const remarca = assunto?.remarca;
        if (remarca && citados.length === 0) return this.horarios(e, { remarca });
        const item = citados.length === 1 ? citados[0] : citados.length === 0 ? assunto?.item : undefined;
        const itens = citados.length > 1 ? [...citados] : citados.length === 0 ? assunto?.itens : undefined;
        return this.horarios(e, { item, itens });
      }
      case "meuHorario":
        return this.meuHorario();
      case "remarcar":
      case "cancelar":
        return this.noMeu(intencao, undefined, e);
      case "confirmar":
        if (assunto?.lembrete) return this.noMeu("presenca", assunto.lembrete);
        return this.meu
          ? this.meuHorario()
          : { falas: [{ texto: auto.ajuda, opcoes: this.ajuda() }], assunto };
      case "saudacao":
        return {
          falas: [
            { texto: preencher(auto.saudacao, { negocio: this.c.config.negocio }), opcoes: this.ajuda() },
          ],
        };
      case "obrigado":
        return { falas: [{ texto: auto.deNada }] };
    }
  }

  private pediuTudo = false;

  dizer(texto: string): RespostaAtendente {
    const { assunto, opcoes = [] } = this.c;
    const numero = numeroDaOpcao(texto);
    if (numero !== undefined && opcoes[numero - 1]) return this.tocar(opcoes[numero - 1].acao);
    const alvo = normalizar(texto);
    const mesma = opcoes.find((o) => normalizar(o.rotulo) === alvo);
    if (mesma) return this.tocar(mesma.acao);

    const raiz = raizDasFalas(this.c.config.idioma);
    const e = entender(texto, { raiz, itens: this.itens, hoje: this.hoje });

    // "Marina Duarte" responde ao "em nome de quem?". Com sobrenome, vale até
    // quando ele parece outra coisa (Domingos, Santos); uma palavra só, que
    // o atendente entende, é pergunta e não nome.
    if (assunto?.nome && (e.intencoes.length === 0 || (texto.trim().includes(" ") && e.itens.length === 0 && !PEDIDO_CLARO.test(alvo)))) {
      const anotado = this.comNome(texto, assunto.nome);
      if (anotado) return anotado;
    }

    // Só o serviço, depois de escolher o horário: era o que faltava.
    if (assunto?.inicio !== undefined && e.dia === undefined && e.hora === undefined && !e.dias) {
      const dito = e.itens.length > 0 ? e.itens : itensCitadosNoTexto(texto, this.itens, raiz);
      if (dito.length === 1) return this.marcar(dito[0], assunto.inicio);
    }
    // "pode ser às 15h", tendo acabado de oferecer as 15h.
    if (e.hora !== undefined && (e.intencoes[0] === "agendar" || e.intencoes.length === 0) && e.itens.length === 0) {
      const oferecido = opcoes.filter(
        (o) =>
          o.acao.t === "horario" &&
          o.acao.inicio % MIN_DIA === e.hora &&
          (e.dia === undefined || diaDe(o.acao.inicio) === e.dia),
      );
      if (oferecido.length === 1) return this.tocar(oferecido[0].acao);
    }

    const atalho = atalhoPedido(texto, this.c.atalhos ?? []);
    if (atalho && !e.intencoes.some((i) => ["pessoa", "promessa", "onde", "funcionamento"].includes(i))) {
      if (atalho === "pedido" && this.c.pedido) return this.meuPedido(this.c.pedido);
      return this.peloAtalho(e.itens.length === 1 ? e.itens[0] : undefined, atalho);
    }
    if (e.intencoes.length === 0) return this.pessoa(this.f.auto.naoEntendi);
    this.pediuTudo = /\bprecos|valores|tabela|prices|precios|tarifs|preise|prezzi|prijzen\b/.test(alvo);
    const respostas = e.intencoes.map((i) => this.uma(i, e));
    return respostas.length === 1 ? respostas[0] : juntar(respostas);
  }
}

/** Duas perguntas numa mensagem: uma resposta só, com os botões da última. */
function juntar(respostas: readonly RespostaAtendente[]): RespostaAtendente {
  const falas = respostas.flatMap((r) => r.falas);
  const comOpcoes = [...falas].reverse().find((f) => f.opcoes);
  const local = falas.some((f) => f.local);
  return {
    falas: [
      {
        texto: falas.map((f) => f.texto).join("\n\n"),
        ...(comOpcoes?.opcoes && { opcoes: comOpcoes.opcoes }),
        ...(comOpcoes?.lista && { lista: true as const }),
        ...(local && { local: true as const }),
      },
    ],
    assunto: Object.assign({}, ...respostas.map((r) => r.assunto)),
    ...(respostas.some((r) => r.chamar) && { chamar: true as const }),
    ...(respostas.some((r) => r.resolveu) && { resolveu: true as const }),
  };
}

export function responderTexto(contexto: ContextoAtendente, texto: string): RespostaAtendente {
  return new Atendente(contexto).dizer(texto);
}

export function responderToque(contexto: ContextoAtendente, acao: Acao): RespostaAtendente {
  return new Atendente(contexto).tocar(acao);
}

/** A mensagem em texto puro, com as opções numeradas: é o que sai no WhatsApp. */
export function emTextoPuro({ texto, opcoes }: Pick<Fala, "texto" | "opcoes">, idioma: string): string {
  if (!opcoes?.length) return texto;
  const numeradas = opcoes.map(
    (o, i) => `${i + 1}. ${o.rotulo}${o.detalhe ? ` (${o.detalhe})` : ""}`,
  );
  return [texto, "", ...numeradas, "", falasDe(idioma).auto.pedirNumero].join("\n");
}
