import { larguraReal } from "../../barbearia3/regua";
import { linhasDoNome } from "./linhas";

/** Largura natural de uma letra da Alfa Slab One em caixa-alta, em em. */
const LETRA = 0.76;
/** A letra fundida é mais alta que a natural: encosta nos dois trilhos. */
const ALTURA = 1.42;

/**
 * O nome fundido em níquel (`cadeira`): cada linha fica entre dois
 * trilhos e `textLength` estica a palavra de ponta a ponta, em qualquer
 * fonte e em qualquer largura de tela, sem script e sem medir nada. Nome de
 * até quatro letras não estica: fica no tamanho natural, com as hastes ao lado.
 */
export function NomeFundido({ nome }: { nome: string }) {
  return linhasDoNome(nome).map((linha, i) => {
    const corpo = Math.min(430, (1000 / (Math.max(5, linha.length) * LETRA)) * ALTURA);
    // "WMW" tem três letras e não cabe entre as hastes no tamanho natural: essa também se ajusta ao trilho.
    const curta = linha.length < 5 && larguraReal("cadeira", linha.toLocaleUpperCase()) * corpo <= 920;
    // Acento e cedilha não podem sumir atrás do trilho: a linha cresce por eles.
    const decomposta = linha.normalize("NFD");
    const acento = /[\u0300-\u0326]/.test(decomposta) ? corpo * 0.24 : 0;
    const cedilha = /\u0327/.test(decomposta) ? corpo * 0.16 : 0;
    const base = acento + corpo * 0.8;
    const altura = Math.round(base + corpo * 0.06 + cedilha);
    return (
      <span key={i} className="be-trilho" data-be-curta={curta ? "" : undefined}>
        {i > 0 && " "}
        <svg viewBox={`0 0 1000 ${altura}`} focusable="false">
          <text
            x="500"
            y={Math.round(base)}
            fontSize={corpo}
            textAnchor="middle"
            {...(!curta && { textLength: 984, lengthAdjust: "spacingAndGlyphs" })}
          >
            {linha}
          </text>
        </svg>
      </span>
    );
  });
}
