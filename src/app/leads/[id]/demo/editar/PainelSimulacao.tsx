"use client";

import { MAX_NOME_PROFISSIONAL, MAX_PROFISSIONAIS } from "@/lib/simulacao/config";
import { SINAL_PADRAO_PCT } from "@/lib/simulacao/modulos/pagamento";
import { padraoDoNicho } from "@/lib/simulacao/nichos";
import { MODULOS_DE_ESCOLHA, type ModuloId, type SimulacaoDemo } from "@/lib/simulacao/tipos";

import { INPUT_CLS, LABEL_CLS } from "./paineis";

/** Nome de cada módulo para o time. O texto que o cliente vê é de microcopy.ts. */
const NOMES_MODULOS: Record<(typeof MODULOS_DE_ESCOLHA)[number], string> = {
  conversa: "Mensagens com atendente automático",
  agendamento: "Agendamento",
  pedido: "Pedido com cozinha (lanchonete)",
  proposta: "Proposta de valor",
  triagem: "Triagem em três toques",
  orcamento: "Orçamento com foto",
  pagamento: "Pagamento de demonstração (sinal)",
  tempo: "Lembrete e o dia seguinte",
};

const DURACOES = [15, 20, 30, 40, 45, 60, 90, 120, 180, 240];
const PERCENTUAIS = [10, 20, 30, 40, 50, 100];
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function formatarDuracao(min: number): string {
  const h = Math.floor(min / 60);
  const resto = min % 60;
  if (!h) return `${min} min`;
  return resto ? `${h}h${String(resto).padStart(2, "0")}` : `${h}h`;
}

/**
 * Aba "Simulação": o que a demo mostra no modo Apresentação. Tudo opcional —
 * em branco, vale o padrão do nicho da skin.
 */
export function PainelSimulacao({
  nicho,
  simulacao,
  horarioReal,
  onChange,
}: {
  nicho: string;
  simulacao: SimulacaoDemo;
  /** Funcionamento real do lead em texto; presente, é ele que manda. */
  horarioReal?: string;
  onChange(nova: SimulacaoDemo): void;
}) {
  const padrao = padraoDoNicho(nicho);
  const modulos = simulacao.modulos ?? padrao.modulos;
  const profissionais = simulacao.profissionais ?? [];
  const funcionamento = simulacao.funcionamento ?? padrao.funcionamento;
  const mudar = (patch: Partial<SimulacaoDemo>) => onChange({ ...simulacao, ...patch });

  function alternarModulo(id: ModuloId) {
    // Quem entra vai para o fim: o primeiro da lista é o que os botões abrem.
    const novos = modulos.includes(id) ? modulos.filter((m) => m !== id) : [...modulos, id];
    const ehPadrao = novos.join() === padrao.modulos.join();
    mudar({ modulos: ehPadrao ? undefined : novos });
  }

  function alternarDia(dia: number) {
    const dias = funcionamento.dias.includes(dia)
      ? funcionamento.dias.filter((d) => d !== dia)
      : [...funcionamento.dias, dia].sort((a, b) => a - b);
    if (dias.length > 0) mudar({ funcionamento: { ...funcionamento, dias } });
  }

  const duracoes = [...new Set([...DURACOES, simulacao.duracaoMin ?? padrao.duracaoMin])].sort(
    (a, b) => a - b,
  );

  const percentuais = [...new Set([...PERCENTUAIS, simulacao.sinalPct ?? SINAL_PADRAO_PCT])].sort(
    (a, b) => a - b,
  );

  return (
    <div className="flex flex-col gap-6">
      <p className="text-xs text-ink-muted">
        Vale só no modo Apresentação. Em branco, a demo usa o padrão do nicho e já funciona.
      </p>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-foreground">O que a apresentação mostra</legend>
        <p className="text-xs text-ink-muted">
          Os botões do site abrem o primeiro da lista. Pagamento precisa de serviço com preço, e da
          agenda ou do pedido; lembrete precisa das mensagens e da agenda.
        </p>
        {MODULOS_DE_ESCOLHA.map((id) => {
          const proibido = padrao.proibidos.includes(id);
          const ligado = !proibido && modulos.includes(id);
          return (
            <label key={id} className="flex min-h-11 items-center gap-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                checked={ligado}
                // Sem módulo nenhum não há apresentação: o último não sai.
                disabled={proibido || (ligado && modulos.length === 1)}
                onChange={() => alternarModulo(id)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {NOMES_MODULOS[id]}
              {proibido && <span className="text-xs text-ink-muted">não vale neste nicho</span>}
              {padrao.modulos.includes(id) && (
                <span className="text-xs text-ink-muted">padrão do nicho</span>
              )}
            </label>
          );
        })}
      </fieldset>

      {modulos.includes("pagamento") && !padrao.proibidos.includes("pagamento") && (
        <label className={LABEL_CLS}>
          <span className="text-sm font-semibold text-foreground">Sinal para reservar</span>
          <select
            value={simulacao.sinalPct ?? ""}
            onChange={(e) => mudar({ sinalPct: Number(e.target.value) || undefined })}
            className={`${INPUT_CLS} min-h-11`}
          >
            <option value="">{SINAL_PADRAO_PCT}% do preço (padrão)</option>
            {percentuais.map((pct) => (
              <option key={pct} value={pct}>
                {pct}% do preço
              </option>
            ))}
          </select>
        </label>
      )}

      <label className={LABEL_CLS}>
        <span className="text-sm font-semibold text-foreground">Duração do atendimento</span>
        <select
          value={simulacao.duracaoMin ?? ""}
          onChange={(e) => mudar({ duracaoMin: Number(e.target.value) || undefined })}
          className={`${INPUT_CLS} min-h-11`}
        >
          <option value="">Automático ({formatarDuracao(padrao.duracaoMin)})</option>
          {duracoes.map((min) => (
            <option key={min} value={min}>
              {formatarDuracao(min)}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-foreground">Profissionais</legend>
        <p className="text-xs text-ink-muted">
          Opcional. Sem nomes, a agenda é uma só; com nomes, o cliente pode escolher com quem.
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
          <p className="text-xs text-ink-muted">
            A agenda usa o funcionamento real deste lead: {horarioReal}.
          </p>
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
    </div>
  );
}
