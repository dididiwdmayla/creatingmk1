import { ATRIBUTO_MINUTO, marcaDoBotao, type AgendaNaSkin } from "@/lib/demos/marcaAgenda";

/**
 * A AGENDA À VISTA: os próximos horários como botões da própria página. A
 * peça dá o HTML e a estrutura; a letra, o canto e a cor são de cada
 * personalidade, em `aVista.ts` da skin, por cima de `CSS_AGENDA_A_VISTA`.
 *
 * Cada botão é um link de agendar com o horário dito na mensagem: sem
 * JavaScript ele já serve. A cor sai de `currentColor`, então o bloco lê bem
 * em qualquer fundo antes de a skin dizer nada.
 *
 * Sem gancho nem dependência de servidor: as skins que levam o pedido junto o
 * desenham de dentro de um componente de cliente.
 */
export function AgendaAVista({
  agenda,
  href,
  slot,
}: {
  agenda: AgendaNaSkin | undefined;
  /** O link de agendar da seção: o horário entra no fim da mensagem dele. */
  href: string | undefined;
  /**
   * O botão que a seção já tem. Quando ele é do WhatsApp (ou não há), a peça
   * traz o próprio caminho para a agenda inteira.
   */
  slot?: string;
}) {
  const vista = agenda?.vista;
  if (!vista || !href) return null;
  const temBotao = !!slot && marcaDoBotao(agenda, href, slot)["data-ag"] === "agendar";
  const comHoras = vista.dias.length > 0;
  if (!comHoras && temBotao) return null;
  const fora = href.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const marca = { "data-ag": "agendar", "data-ag-abre": "agendamento" } as const;
  return (
    <div className="agv" data-agv={comHoras ? vista.dias.length : "botao"}>
      {comHoras && (
        <>
          <p className="agv-titulo">{vista.titulo}</p>
          <ul className="agv-dias">
            {vista.dias.map((dia) => (
              <li key={dia.horas[0].minuto} className="agv-dia">
                <p className="agv-quando">
                  <b>{dia.nome}</b> <span>{dia.data}</span>
                </p>
                <div className="agv-horas">
                  {dia.horas.map((h) => (
                    <a
                      key={h.minuto}
                      className="agv-hora"
                      href={comFrase(href, h.frase)}
                      aria-label={h.rotulo}
                      {...marca}
                      {...{ [ATRIBUTO_MINUTO]: h.minuto }}
                      {...fora}
                    >
                      {h.texto}
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {!temBotao && (
        <a className={comHoras ? "agv-mais" : "agv-hora agv-todos"} href={href} {...marca} {...fora}>
          {comHoras ? vista.outroDia : vista.escolher}
        </a>
      )}
    </div>
  );
}

/** A mensagem que o link já levava, com o horário no fim. Telefone não leva mensagem. */
export function comFrase(href: string, frase: string): string {
  if (!href.startsWith("https:")) return href;
  const [endereco, busca] = href.split("?");
  const texto = new URLSearchParams(busca).get("text");
  return `${endereco}?text=${encodeURIComponent(texto ? `${texto} ${frase}` : frase)}`;
}

/** O canto e o botão da composição, iguais em toda skin que os declara. */
export const CSS_AGENDA_A_VISTA = `
.agv { --agv-raio: var(--d-radius, 0px); --agv-fio: 2px; display: grid; gap: 1rem; width: 100%; max-width: 46rem; margin-top: 2rem; text-align: start; }
.agv p, .agv ul { margin: 0; padding: 0; max-width: none; list-style: none; }
.agv .agv-titulo { font-weight: 700; font-size: 1.125rem; line-height: 1.3; color: inherit; }
.agv .agv-dias { display: grid; gap: .75rem; }
.agv .agv-dia { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); align-items: center; gap: .75rem; margin: 0; }
.agv .agv-quando { display: grid; line-height: 1.25; color: inherit; overflow-wrap: anywhere; }
.agv .agv-quando b { font-weight: 700; }
.agv .agv-quando span { font-size: .9375rem; }
.agv .agv-horas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
.agv .agv-hora { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-height: 3rem; padding: .5rem .35rem; border: var(--agv-fio) solid currentColor; border-radius: var(--agv-raio); color: inherit; font-size: 1.0625rem; font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; text-align: center; text-decoration: none; white-space: nowrap; transition: background-color .16s ease; }
.agv .agv-hora:hover { background: color-mix(in srgb, currentColor 14%, transparent); }
.agv .agv-hora:active { background: color-mix(in srgb, currentColor 26%, transparent); }
.agv .agv-todos { justify-self: start; min-height: 3.25rem; padding-inline: 1.5rem; white-space: normal; }
.agv .agv-mais { justify-self: start; display: inline-flex; align-items: center; min-height: 2.75rem; color: inherit; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.agv :is(.agv-hora, .agv-mais):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
`;

/** Dia em cima, horas embaixo: três colunas lado a lado, também no celular. */
export const emColunas = (raiz: string) => `
${raiz} .agv .agv-dias { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
${raiz} .agv[data-agv="2"] .agv-dias { grid-template-columns: repeat(2, minmax(0, 1fr)); }
${raiz} .agv[data-agv="1"] .agv-dias { grid-template-columns: minmax(0, 1fr); }
${raiz} .agv .agv-dia { grid-template-columns: minmax(0, 1fr); align-content: start; gap: .5rem; }
${raiz} .agv .agv-horas { grid-template-columns: minmax(0, 1fr); }
`;
