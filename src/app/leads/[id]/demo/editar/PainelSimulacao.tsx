"use client";

import type { ReactNode } from "react";

import { ANTECEDENCIAS, FOLGAS, type ModoCobranca, type ModoConfirmacao } from "@/lib/simulacao/ajustes";
import { MAX_NOME_PROFISSIONAL, MAX_PROFISSIONAIS } from "@/lib/simulacao/config";
import { SINAL_PADRAO_PCT, type Metodo } from "@/lib/simulacao/modulos/pagamento";
import { ferramentasDoSite } from "@/lib/demos/agendaPor";
import { modulosDaDemo, padraoDoNicho } from "@/lib/simulacao/nichos";
import { MODULOS_DE_ESCOLHA, type ModuloId, type SimulacaoDemo } from "@/lib/simulacao/tipos";

import { INPUT_CLS, LABEL_CLS } from "./paineis";

type Escolhivel = (typeof MODULOS_DE_ESCOLHA)[number];

/**
 * O que cada recurso É e para que serve na visita, em português de gente.
 * Estes textos são para o time; o que o cliente vê é de microcopy.ts e falas/.
 */
const RECURSOS: Record<Escolhivel, { nome: string; oQueE: string; quando: string }> = {
  agendamento: {
    nome: "Agenda",
    oQueE: "O cliente escolhe serviço, dia e horário, e aparece na hora no celular do dono.",
    quando: "Para quem marca por telefone ou caderno.",
  },
  conversa: {
    nome: "Mensagens com atendente automático",
    oQueE: "Um aplicativo de conversa que responde preço, endereço e horário, e marca sozinho.",
    quando: "Para quem reclama de responder mensagem o dia todo.",
  },
  pagamento: {
    nome: "Pagamento online",
    oQueE: "Pix ou cartão de demonstração, com o dinheiro entrando no caixa do dono. Nenhum valor é cobrado.",
    quando: "Para quem sofre com cliente que marca e não vem.",
  },
  tempo: {
    nome: "Lembrete automático",
    oQueE: "Um botão pula para a véspera: o lembrete chega, o cliente confirma, e a vaga de quem cancela volta.",
    quando: "O que mais impressiona quem tem falta de cliente.",
  },
  pedido: {
    nome: "Pedido com cozinha",
    oQueE: "Cardápio, carrinho, e o pedido andando na tela: recebido, preparando, pronto.",
    quando: "Para lanchonete, pizzaria e delivery.",
  },
  orcamento: {
    nome: "Orçamento com foto",
    oQueE: "O cliente manda uma foto, e o dono responde com valor e horário.",
    quando: "Para serviço que não tem preço fechado.",
  },
  proposta: {
    nome: "Proposta de valor",
    oQueE: "O cliente oferece um valor, e o dono aceita, recusa ou devolve outro.",
    quando: "Para carro e imóvel.",
  },
  triagem: {
    nome: "Triagem em três toques",
    oQueE: "Assunto, cidade e urgência chegam prontos para o profissional. Sem preço nenhum.",
    quando: "Para advogado, psicólogo e contador.",
  },
};

const ORDEM = Object.keys(RECURSOS) as Escolhivel[];

/** Sem isto ligado, o recurso não teria onde aparecer. */
function precisaDe(id: ModuloId, ligados: readonly ModuloId[]): ModuloId[] {
  if (id === "orcamento") return ["agendamento"];
  if (id === "tempo") return ["agendamento", "conversa"];
  if (id === "pagamento") return ligados.includes("pedido") ? ["pedido"] : ["agendamento"];
  return [];
}

/** Atalhos: um toque deixa a apresentação de um jeito que se explica sozinho. */
const PRONTOS: { nome: string; nota: string; valor: Partial<SimulacaoDemo> }[] = [
  {
    nome: "Rápido",
    nota: "Marcou, está confirmado. Paga no local.",
    valor: { confirmacao: "hora", cobranca: undefined },
  },
  {
    nome: "Com sinal",
    nota: "O horário confirma quando o sinal entra.",
    valor: { confirmacao: "pago", cobranca: "sinal", sinalPct: undefined },
  },
  {
    nome: "Dono decide",
    nota: "Cada pedido espera o dono confirmar.",
    valor: { confirmacao: undefined, cobranca: undefined },
  },
];

const CONFIRMACAO: Opcao<ModoConfirmacao>[] = [
  { valor: "dono", nome: "O dono confirma", nota: "O pedido chega e espera um toque no celular dele." },
  { valor: "hora", nome: "Confirma na hora", nota: "Ninguém precisa aprovar: o cliente marca e já sai confirmado." },
  { valor: "pago", nome: "Confirma quando pagar", nota: "O horário fica separado e confirma sozinho com o pagamento." },
];

const COBRANCA: Opcao<ModoCobranca>[] = [
  { valor: "escolhe", nome: "O cliente escolhe", nota: "Sinal ou valor inteiro, como ele preferir." },
  { valor: "sinal", nome: "Só o sinal", nota: "Uma parte agora, o resto no local." },
  { valor: "total", nome: "Valor inteiro", nota: "Paga tudo antes de ir." },
];

const METODOS: { valor: Metodo; nome: string }[] = [
  { valor: "pix", nome: "Pix" },
  { valor: "cartao", nome: "Cartão" },
];

const DURACOES = [15, 20, 30, 40, 45, 60, 90, 120, 180, 240];
const PERCENTUAIS = [10, 20, 30, 40, 50, 100];
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function formatarDuracao(min: number): string {
  const h = Math.floor(min / 60);
  const resto = min % 60;
  if (!h) return `${min} min`;
  return resto ? `${h}h${String(resto).padStart(2, "0")}` : `${h}h`;
}

const emTempo = (min: number, nenhum: string) =>
  min === 0 ? nenhum : min >= 1_440 ? "1 dia antes" : `${formatarDuracao(min)}`;

interface Opcao<V extends string> {
  valor: V;
  nome: string;
  nota: string;
}

/** Opções que se explicam: o nome, e o que acontece se escolher. */
function Escolhas<V extends string>({
  titulo,
  atual,
  opcoes,
  aoEscolher,
}: {
  titulo: string;
  atual: V;
  opcoes: readonly Opcao<V>[];
  aoEscolher(valor: V): void;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold text-foreground">{titulo}</legend>
      {opcoes.map((o) => (
        <label
          key={o.valor}
          className={`flex min-h-11 cursor-pointer gap-2.5 rounded border px-3 py-2.5 ${
            o.valor === atual ? "border-accent bg-accent/10" : "border-line hover:border-ink-muted"
          }`}
        >
          <input
            type="radio"
            name={titulo}
            checked={o.valor === atual}
            onChange={() => aoEscolher(o.valor)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
          />
          <span className="min-w-0">
            <span className="block text-sm font-medium text-foreground">{o.nome}</span>
            <span className="block text-xs text-ink-muted">{o.nota}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

function Lista({
  titulo,
  nota,
  valor,
  padrao,
  opcoes,
  aoMudar,
}: {
  titulo: string;
  nota: string;
  valor: number | undefined;
  /** O texto de "em branco", quando há um padrão que não é uma das opções. */
  padrao?: string;
  opcoes: readonly { valor: number; nome: string }[];
  aoMudar(valor: number | undefined): void;
}) {
  return (
    <label className={LABEL_CLS}>
      <span className="text-sm font-semibold text-foreground">{titulo}</span>
      <span>{nota}</span>
      <select
        value={valor ?? (padrao === undefined ? opcoes[0].valor : "")}
        onChange={(e) => aoMudar(Number(e.target.value) || undefined)}
        className={`${INPUT_CLS} min-h-11`}
      >
        {padrao !== undefined && <option value="">{padrao}</option>}
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.nome}
          </option>
        ))}
      </select>
    </label>
  );
}

function Marcar({
  nome,
  nota,
  ligado,
  aoMudar,
}: {
  nome: string;
  nota: string;
  ligado: boolean;
  aoMudar(ligado: boolean): void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer gap-2.5">
      <input
        type="checkbox"
        checked={ligado}
        onChange={(e) => aoMudar(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
      />
      <span>
        <span className="block text-sm font-medium text-foreground">{nome}</span>
        <span className="block text-xs text-ink-muted">{nota}</span>
      </span>
    </label>
  );
}

/**
 * Aba "Simulação": o que a demo mostra no modo Apresentação. Tudo opcional:
 * em branco, vale o padrão do nicho da skin. Cada recurso é um cartão que diz
 * o que é, e as opções dele só aparecem com ele ligado.
 */
export function PainelSimulacao({
  nicho,
  simulacao,
  horarioReal,
  escolhaAgenda,
  onChange,
}: {
  nicho: string;
  simulacao: SimulacaoDemo;
  /** Funcionamento real do lead em texto; presente, é ele que manda. */
  horarioReal?: string;
  /** O bloco "Como o cliente agenda", o mesmo da aba Estrutura. */
  escolhaAgenda?: ReactNode;
  onChange(nova: SimulacaoDemo): void;
}) {
  const padrao = padraoDoNicho(nicho);
  const modulos = modulosDaDemo(nicho, simulacao);
  const profissionais = simulacao.profissionais ?? [];
  const funcionamento = simulacao.funcionamento ?? padrao.funcionamento;
  const mudar = (patch: Partial<SimulacaoDemo>) => onChange({ ...simulacao, ...patch });
  const tem = (id: ModuloId) => modulos.includes(id);
  const comPagamento = tem("pagamento");

  function gravarModulos(novos: ModuloId[], patch: Partial<SimulacaoDemo> = {}) {
    const ehPadrao = novos.join() === padrao.modulos.join();
    mudar({ ...patch, modulos: ehPadrao ? undefined : novos });
  }

  /** Quem sai junto quando este sai: ficaria ligado sem poder aparecer. */
  function dependentes(id: ModuloId): ModuloId[] {
    const resto = modulos.filter((m) => m !== id);
    return resto.filter((m) => precisaDe(m, resto).some((p) => !resto.includes(p)));
  }

  function alternarModulo(id: Escolhivel) {
    if (tem(id)) {
      const saem = dependentes(id);
      const novos = modulos.filter((m) => m !== id && !saem.includes(m));
      // Sem módulo nenhum não há apresentação.
      if (novos.length === 0) return;
      const semPagamento = !novos.includes("pagamento") && simulacao.confirmacao === "pago";
      return gravarModulos(novos, semPagamento ? { confirmacao: "hora" } : {});
    }
    // Quem entra vai para o fim: a primeira ferramenta da lista é a que os botões abrem.
    gravarModulos([...new Set([...modulos, ...precisaDe(id, modulos), id])]);
  }

  function alternarDia(dia: number) {
    const dias = funcionamento.dias.includes(dia)
      ? funcionamento.dias.filter((d) => d !== dia)
      : [...funcionamento.dias, dia].sort((a, b) => a - b);
    if (dias.length > 0) mudar({ funcionamento: { ...funcionamento, dias } });
  }

  const duracoes = [...new Set([...DURACOES, simulacao.duracaoMin ?? padrao.duracaoMin])].sort((a, b) => a - b);
  const percentuais = [...new Set([...PERCENTUAIS, simulacao.sinalPct ?? SINAL_PADRAO_PCT])].sort((a, b) => a - b);
  const cobranca = simulacao.cobranca ?? "escolhe";
  const confirmacao = simulacao.confirmacao ?? "dono";
  const metodos = simulacao.metodos ?? METODOS.map((m) => m.valor);
  const queAbrem = ferramentasDoSite(modulos);

  const opcoesDe: Partial<Record<Escolhivel, ReactNode>> = {
    agendamento: (
      <>
        <Escolhas
          titulo="Quem confirma o horário"
          atual={confirmacao}
          opcoes={CONFIRMACAO.filter((o) => o.valor !== "pago" || comPagamento)}
          aoEscolher={(v) => mudar({ confirmacao: v === "dono" ? undefined : v })}
        />
        <Lista
          titulo="Duração do atendimento"
          nota="De quanto em quanto tempo há um horário."
          valor={simulacao.duracaoMin}
          padrao={`Automático (${formatarDuracao(padrao.duracaoMin)})`}
          opcoes={duracoes.map((min) => ({ valor: min, nome: formatarDuracao(min) }))}
          aoMudar={(duracaoMin) => mudar({ duracaoMin })}
        />
        <Lista
          titulo="Folga entre atendimentos"
          nota="Tempo para limpar e respirar antes do próximo."
          valor={simulacao.folgaMin}
          opcoes={FOLGAS.map((min) => ({ valor: min, nome: emTempo(min, "Sem folga") }))}
          aoMudar={(folgaMin) => mudar({ folgaMin })}
        />
        <Lista
          titulo="Antecedência mínima"
          nota="Até quanto tempo antes o cliente ainda pode marcar."
          valor={simulacao.antecedenciaMin}
          opcoes={ANTECEDENCIAS.map((min) => ({ valor: min, nome: emTempo(min, "Pode marcar em cima da hora") }))}
          aoMudar={(antecedenciaMin) => mudar({ antecedenciaMin })}
        />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold text-foreground">Profissionais</legend>
          <p className="text-xs text-ink-muted">
            Sem nomes, a agenda é uma só. Com nomes, o cliente pode escolher com quem.
          </p>
          {profissionais.map((nome, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={nome}
                maxLength={MAX_NOME_PROFISSIONAL}
                aria-label={`Profissional ${i + 1}`}
                placeholder="Nome"
                onChange={(e) =>
                  mudar({ profissionais: profissionais.map((p, j) => (j === i ? e.target.value : p)) })
                }
                className={`${INPUT_CLS} min-h-11`}
              />
              <button
                type="button"
                aria-label={`Remover ${nome || `profissional ${i + 1}`}`}
                onClick={() => {
                  const resto = profissionais.filter((_, j) => j !== i);
                  mudar({ profissionais: resto.length > 0 ? resto : undefined });
                }}
                className="h-11 w-11 shrink-0 text-ink-muted hover:text-critical"
              >
                ✕
              </button>
            </div>
          ))}
          {profissionais.length < MAX_PROFISSIONAIS && (
            <button
              type="button"
              onClick={() => mudar({ profissionais: [...profissionais, ""] })}
              className="min-h-11 self-start text-sm text-accent hover:underline"
            >
              Adicionar profissional
            </button>
          )}
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-semibold text-foreground">Horário da agenda</legend>
          {horarioReal ? (
            <p className="text-xs text-ink-muted">A agenda usa o funcionamento real deste lead: {horarioReal}.</p>
          ) : (
            <>
              <p className="text-xs text-ink-muted">
                {simulacao.funcionamento
                  ? "Definido aqui."
                  : "Sem horário real cadastrado: vale o padrão do nicho até você mudar."}
              </p>
              <div className="grid grid-cols-7 gap-1">
                {DIAS.map((nome, dia) => {
                  const aberto = funcionamento.dias.includes(dia);
                  return (
                    <button
                      key={nome}
                      type="button"
                      aria-pressed={aberto}
                      onClick={() => alternarDia(dia)}
                      className={`min-h-11 rounded border text-xs ${
                        aberto
                          ? "border-accent bg-accent/15 font-semibold text-foreground"
                          : "border-line text-ink-muted hover:text-foreground"
                      }`}
                    >
                      {nome}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(["abre", "fecha"] as const).map((campo) => (
                  <label key={campo} className={LABEL_CLS}>
                    {campo === "abre" ? "Abre" : "Fecha"}
                    <input
                      type="time"
                      value={funcionamento[campo]}
                      onChange={(e) => {
                        // Campo de hora pela metade chega vazio: espera completar.
                        if (e.target.value) {
                          mudar({ funcionamento: { ...funcionamento, [campo]: e.target.value } });
                        }
                      }}
                      className={`${INPUT_CLS} min-h-11`}
                    />
                  </label>
                ))}
              </div>
              {simulacao.funcionamento && (
                <button
                  type="button"
                  onClick={() => mudar({ funcionamento: undefined })}
                  className="min-h-11 self-start text-sm text-accent hover:underline"
                >
                  Voltar ao padrão do nicho
                </button>
              )}
            </>
          )}
        </fieldset>
        <Marcar
          nome="Começar com a agenda cheia"
          nota="Alguns horários já vêm ocupados, com nomes inventados e a palavra exemplo ao lado."
          ligado={!simulacao.agendaVazia}
          aoMudar={(ligado) => mudar({ agendaVazia: ligado ? undefined : true })}
        />
      </>
    ),
    pagamento: (
      <>
        {tem("agendamento") && (
          <Escolhas
            titulo="O que o cliente paga"
            atual={cobranca}
            opcoes={COBRANCA}
            aoEscolher={(v) => mudar({ cobranca: v === "escolhe" ? undefined : v })}
          />
        )}
        {tem("agendamento") && cobranca !== "total" && (
          <Lista
            titulo="Sinal para reservar"
            nota="Quanto do preço o cliente adianta."
            valor={simulacao.sinalPct}
            padrao={`${SINAL_PADRAO_PCT}% do preço (padrão)`}
            opcoes={percentuais.map((pct) => ({ valor: pct, nome: `${pct}% do preço` }))}
            aoMudar={(sinalPct) => mudar({ sinalPct })}
          />
        )}
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-sm font-semibold text-foreground">Formas de pagamento</legend>
          <p className="mb-1 text-xs text-ink-muted">Pix só aparece em demo que cobra em real.</p>
          <div className="flex gap-2">
            {METODOS.map((m) => {
              const ligado = metodos.includes(m.valor);
              return (
                <button
                  key={m.valor}
                  type="button"
                  aria-pressed={ligado}
                  disabled={ligado && metodos.length === 1}
                  onClick={() => {
                    const novos = METODOS.map((x) => x.valor).filter((x) => (x === m.valor ? !ligado : metodos.includes(x)));
                    mudar({ metodos: novos.length === METODOS.length ? undefined : novos });
                  }}
                  className={`min-h-11 flex-1 rounded border text-sm ${
                    ligado ? "border-accent bg-accent/15 font-semibold text-foreground" : "border-line text-ink-muted"
                  }`}
                >
                  {m.nome}
                </button>
              );
            })}
          </div>
        </fieldset>
      </>
    ),
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="text-xs text-ink-muted">
        Como o cliente agenda vale na página e na apresentação; o resto, só no botão Apresentar. Em branco, a demo usa o padrão do nicho e já funciona. O dono também pode mudar
        quase tudo ao vivo, na aba Ajustes do painel dele.
      </p>

      {tem("agendamento") && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-foreground">Começar por um jeito pronto</h3>
          <div className="flex flex-col gap-1.5">
            {PRONTOS.filter((p) => p.valor.confirmacao !== "pago" || comPagamento).map((p) => {
              const igual = p.valor.confirmacao === simulacao.confirmacao && p.valor.cobranca === simulacao.cobranca;
              return (
                <button
                  key={p.nome}
                  type="button"
                  aria-pressed={igual}
                  onClick={() => mudar(p.valor)}
                  className={`min-h-11 rounded border px-3 py-2.5 text-start ${
                    igual ? "border-accent bg-accent/10" : "border-line hover:border-ink-muted"
                  }`}
                >
                  <span className="block text-sm font-medium text-foreground">{p.nome}</span>
                  <span className="block text-xs text-ink-muted">{p.nota}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {escolhaAgenda}
      {queAbrem.length > 1 && (
        <label className={LABEL_CLS}>
          <span className="text-sm font-semibold text-foreground">No site, abre primeiro</span>
          <span>Vale nos modos com site. O botão que pede algo com todas as letras abre o que ele pede.</span>
          <select
            value={queAbrem[0]}
            onChange={(e) => {
              const primeiro = e.target.value as ModuloId;
              gravarModulos([primeiro, ...modulos.filter((m) => m !== primeiro)]);
            }}
            className={`${INPUT_CLS} min-h-11`}
          >
            {queAbrem.map((id) => (
              <option key={id} value={id}>
                {RECURSOS[id as Escolhivel].nome}
              </option>
            ))}
          </select>
        </label>
      )}

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-foreground">Recursos</h3>
        {ORDEM.map((id) => {
          const proibido = padrao.proibidos.includes(id);
          const ligado = tem(id);
          const { nome, oQueE, quando } = RECURSOS[id];
          const junto = (ligado ? dependentes(id) : precisaDe(id, modulos).filter((p) => !tem(p))).map(
            (m) => RECURSOS[m as Escolhivel].nome,
          );
          const unico = ligado && modulos.length - dependentes(id).length === 1;
          return (
            <div key={id} className={`rounded-lg border ${ligado ? "border-accent/60" : "border-line"}`}>
              <label className={`flex gap-3 p-3.5 ${proibido ? "" : "cursor-pointer"}`}>
                <input
                  type="checkbox"
                  checked={ligado}
                  aria-label={nome}
                  disabled={proibido || unico}
                  onChange={() => alternarModulo(id)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">{nome}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{oQueE}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-foreground">
                    {proibido ? "Não vale neste nicho, pela regra da profissão." : quando}
                  </span>
                  {!proibido && junto.length > 0 && (
                    <span className="mt-1 block text-xs text-ink-muted">
                      {ligado ? "Desliga junto" : "Liga junto"}: {junto.join(", ")}.
                    </span>
                  )}
                </span>
              </label>
              {ligado && opcoesDe[id] && (
                <div className="flex flex-col gap-5 border-t border-line p-3.5">{opcoesDe[id]}</div>
              )}
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-foreground">Quem está marcando</h3>
        <Marcar
          nome="Pedir o nome completo"
          nota="O painel do dono mostra a pessoa pelo nome. Desligado, todos aparecem como Cliente teste."
          ligado={simulacao.pedirNome !== false}
          aoMudar={(ligado) => mudar({ pedirNome: ligado ? undefined : false })}
        />
      </section>
    </div>
  );
}
