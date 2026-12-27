import { paraHex, paraLch } from "./corSite";

/**
 * As cores principais de uma foto, para "Tirar de uma foto" (Cor do site): a
 * pessoa mostra o letreiro ou o logo e escolhe com qual delas pintar o site.
 *
 * Recebe os pixels já lidos do canvas (RGBA) e devolve só hex: a foto fica no
 * aparelho, nada daqui conhece rede.
 */

/** Abaixo deste croma o olho lê branco, preto ou cinza. */
const SEM_COR = 0.045;
/** Parte mínima da foto com cor de verdade para brancos, pretos e cinzas saírem da lista. */
const COR_DE_VERDADE = 0.02;
/** Duas cores mais perto que isto (OKLab) são a mesma, vista em outra luz. */
const MESMA_COR = 0.09;

interface Mancha {
  soma: [number, number, number];
  peso: number;
}

const centro = ({ soma, peso }: Mancha) => soma.map((v) => v / peso) as [number, number, number];

export function coresDaFoto(pixels: ArrayLike<number>, quantas = 5): string[] {
  // 1. Conta por cor aproximada (16 níveis por canal), guardando a média.
  const caixas = new Map<number, { rgb: [number, number, number]; n: number }>();
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 128) continue;
    const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    const chave = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const caixa = caixas.get(chave) ?? { rgb: [0, 0, 0], n: 0 };
    caixa.rgb = [caixa.rgb[0] + r, caixa.rgb[1] + g, caixa.rgb[2] + b];
    caixa.n++;
    caixas.set(chave, caixa);
  }

  const cores = [...caixas.values()]
    .map(({ rgb, n }) => {
      const hex = `#${rgb.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("")}`;
      const [L, C, H] = paraLch(hex);
      return { lab: [L, C * Math.cos(H), C * Math.sin(H)] as [number, number, number], C, n };
    })
    .sort((a, b) => b.n - a.n);

  const total = cores.reduce((soma, c) => soma + c.n, 0);
  const vivas = cores.filter((c) => c.C >= SEM_COR);
  const temCor = vivas.reduce((soma, c) => soma + c.n, 0) >= total * COR_DE_VERDADE;

  // 2. Junta as que são a mesma cor em outra luz; a mais comum abre a mancha.
  const manchas: Mancha[] = [];
  for (const { lab, n } of temCor ? vivas : cores) {
    const igual = manchas.find((m) => Math.hypot(...centro(m).map((v, i) => v - lab[i])) < MESMA_COR);
    if (igual) {
      igual.soma = igual.soma.map((v, i) => v + lab[i] * n) as Mancha["soma"];
      igual.peso += n;
    } else manchas.push({ soma: lab.map((v) => v * n) as Mancha["soma"], peso: n });
  }

  // 3. Tamanho conta, e cor forte conta mais: letreiro vence parede bege.
  return manchas
    .map((m) => {
      const [L, a, b] = centro(m);
      const C = Math.hypot(a, b);
      return { hex: paraHex([L, C, Math.atan2(b, a)]), nota: m.peso * (0.05 + C) };
    })
    .sort((a, b) => b.nota - a.nota)
    .slice(0, quantas)
    .map(({ hex }) => hex);
}
