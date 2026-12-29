"use client";

import { type CSSProperties, useRef, useState } from "react";

import { useEntrada } from "@/lib/demos/animacao/useEntrada";
import { useSaida } from "@/lib/demos/animacao/useSaida";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import type { AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import { formatarPrecoServico } from "@/lib/demos/precos";
import type { Animacao, ChapaComposicao, DemoServico } from "@/lib/demos/types";
import { OrderCta } from "./OrderCta";

const ENTRADA: Record<Animacao, { dist: number; duracaoMs: number }> = {
  nenhuma: { dist: 0, duracaoMs: 0 },
  sutil: { dist: 14, duracaoMs: 300 },
  marcante: { dist: 24, duracaoMs: 400 },
};

/** Largura da foto do prato em cada cardápio (ver ImagemDemo). */
const LARGURA_DA_FOTO: Record<ChapaComposicao["cardapio"], string> = {
  grade: "(max-width: 767px) 85vw, 170px",
  comanda: "96px",
  editorial: "(max-width: 767px) 92vw, 500px",
  mural: "(max-width: 767px) 66vw, 65vw",
};

/** Raio de reserva: o mesmo 56px do material bruto, se o token sumir. */
const RAIO_PADRAO = 56;

export function BurgerCard({
  servico,
  index,
  composicao,
  imageSrc,
  imageAlt,
  platoVazioSrc,
  platoVazioAlt,
  animacao,
  whatsapp,
  idioma,
  moeda,
  agenda,
}: {
  servico: DemoServico;
  index: number;
  /** Knob do cardápio: decide o ALVO do ponteiro (ver `naLinha` abaixo). */
  composicao: ChapaComposicao["cardapio"];
  imageSrc: string;
  /** Alt do slot `lanche-N` — conteúdo do lead, não derivado do nome. */
  imageAlt: string;
  platoVazioSrc: string;
  platoVazioAlt: string;
  animacao: Animacao;
  whatsapp: string | undefined;
  idioma?: string;
  moeda?: string;
  agenda?: AgendaNaSkin;
}) {
  const m = microcopiaDemo(idioma);
  // Frases decorativas da lente: cromo, não conteúdo — não têm slot e
  // ninguém as edita, então vêm do dicionário de microcópia (ver
  // lib/demos/microcopy.ts). Fiéis ao material bruto em pt-BR; nenhuma cita
  // a marca.
  const frases = m.frasesDaLente;
  const [isLensActive, setIsLensActive] = useState(false);
  const frase = useSaida(isLensActive, 200);
  const [currentPhrase, setCurrentPhrase] = useState(frases[0]);
  const lastPhraseIndex = useRef(0);
  const fotoRef = useRef<HTMLDivElement>(null);
  const lenteRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const entrada = ENTRADA[animacao];
  useEntrada(cardRef, animacao !== "nenhuma", {
    de: `translateY(${entrada.dist}px)`,
    duracaoMs: entrada.duracaoMs,
    curva: "ease-out",
  });

  /**
   * Na comanda o alvo do ponteiro é a LINHA inteira, não a miniatura: um
   * dedo mira a linha do lanche, e 64px de foto é alvo pequeno demais no
   * celular. Nas outras três o alvo é a própria caixa da foto, como no
   * material bruto.
   */
  const naLinha = composicao === "comanda";

  /**
   * O raio vem de `--d-lente-raio`, que a composição troca (ver
   * ../composicao.ts): as caixas de foto mudam de tamanho entre as quatro,
   * e um círculo de 56px dentro de uma miniatura de 64px não revela nada —
   * cobre a foto toda de uma vez.
   */
  const raioDaLente = () => {
    const el = fotoRef.current;
    if (!el) return RAIO_PADRAO;
    const valor = parseFloat(getComputedStyle(el).getPropertyValue("--d-lente-raio"));
    return Number.isFinite(valor) && valor > 0 ? valor : RAIO_PADRAO;
  };

  /**
   * O ponto do ponteiro DENTRO da caixa da foto. Quando ele cai fora dela
   * — o que na comanda é o caso comum, porque o alvo é a linha —, a origem
   * do círculo é o centro da miniatura: senão um toque na descrição abriria
   * a lente num ponto onde não há foto nenhuma, e nada seria revelado.
   */
  const pontoNaFoto = (e: React.PointerEvent<HTMLElement>) => {
    const el = fotoRef.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const dentro = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    return dentro ? { x, y } : { x: r.width / 2, y: r.height / 2 };
  };

  /**
   * Abre ou fecha o círculo da lente. As três medidas são custom properties
   * na folha (`.ch-prato-lente`, em ../composicao.ts): o raio é uma
   * `@property` com transição, então quem anima é o CSS e aqui não existe
   * quadro nenhum em JavaScript.
   */
  const moverLente = (ponto: { x: number; y: number }) => {
    lenteRef.current?.style.setProperty("--ch-lente-x", `${ponto.x}px`);
    lenteRef.current?.style.setProperty("--ch-lente-y", `${ponto.y}px`);
  };
  const abrirLente = (raio: number) => {
    lenteRef.current?.style.setProperty("--ch-lente-r", `${raio}px`);
  };

  const shufflePhrase = () => {
    let nextIndex: number;
    do {
      nextIndex = Math.floor(Math.random() * frases.length);
    } while (nextIndex === lastPhraseIndex.current);
    lastPhraseIndex.current = nextIndex;
    setCurrentPhrase(frases[nextIndex]);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      if (isLensActive) return;
      shufflePhrase();
      moverLente(pontoNaFoto(e));
      abrirLente(raioDaLente());
      setIsLensActive(true);
      setTimeout(() => {
        abrirLente(0);
        setIsLensActive(false);
      }, 800);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") return;
    moverLente(pontoNaFoto(e));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") return;
    shufflePhrase();
    moverLente(pontoNaFoto(e));
    abrirLente(raioDaLente());
    setIsLensActive(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") return;
    abrirLente(0);
    setIsLensActive(false);
  };

  const gatilho = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
  };

  return (
    <div
      ref={cardRef}
      /* A borda é CLASSE, não `style` inline: inline vence folha de estilo,
         e a comanda/o editorial precisam trocá-la por um fio só embaixo
         (ver ../composicao.ts). */
      className="ch-prato d-card-hover group overflow-hidden rounded-[var(--d-radius)] border border-[var(--d-border)] bg-[var(--d-bg-elev)] p-4 shadow-2xl"
      {...(naLinha ? gatilho : {})}
    >
      <div
        ref={fotoRef}
        className="ch-prato-foto shrink-0 cursor-crosshair rounded-[calc(var(--d-radius)*0.7)] bg-[var(--ch-foto-lavagem)]"
        {...(naLinha ? {} : gatilho)}
      >
        <div className="absolute inset-0">
          <ImagemDemo
            src={imageSrc}
            alt={imageAlt}
            fill
            data-demo-slot={`imagens.lanche-${index + 1}`}
            className="object-cover p-2 drop-shadow-md"
            sizes={LARGURA_DA_FOTO[composicao]}
          />
        </div>

        <div ref={lenteRef} className="ch-prato-lente pointer-events-none absolute inset-0 z-10">
          <ImagemDemo
            src={platoVazioSrc}
            alt={platoVazioAlt}
            fill
            data-demo-slot="imagens.prato-vazio"
            className="object-cover p-2"
            sizes={LARGURA_DA_FOTO[composicao]}
          />
        </div>
      </div>

      <div className="ch-prato-corpo">
        <h3
          data-demo-slot={`servicos.${index}.nome`}
          className="ch-prato-nome font-[family-name:var(--d-display)] text-xl uppercase italic text-[var(--d-text)]"
        >
          {servico.nome}
        </h3>
        {servico.descricao && (
          <p
            data-demo-slot={`servicos.${index}.descricao`}
            className="ch-prato-desc mt-1 font-[family-name:var(--d-corpo)] text-xs leading-tight text-[var(--d-muted)]"
          >
            {servico.descricao}
          </p>
        )}
      </div>

      <div className="ch-prato-rodape">
        <span
          data-demo-slot={`servicos.${index}.preco`}
          className="ch-prato-preco font-[family-name:var(--d-mono)] text-lg font-bold text-[var(--d-accent-3)]"
        >
          {formatarPrecoServico(servico, idioma, moeda)}
        </span>
        <OrderCta
          whatsapp={whatsapp}
          mensagem={m.pedidoDoItem(servico.nome)}
          agenda={agenda}
          idioma={idioma}
          aria-label={m.escolherItem(servico.nome)}
          className="ch-prato-cta d-cta-pill"
        >
          {m.escolher.toUpperCase()}
        </OrderCta>
      </div>

      {/* A frase do hover é irmã da foto, não filha: na comanda ela precisa
          sair de uma miniatura de 64px e ir para o lado da linha, e a caixa
          da foto tem `overflow: hidden`. Ela ocupa a MESMA área de grade da
          foto (ver .ch-prato-frase em ../composicao.ts), então sobrepõe sem
          depender de coordenada. */}
      {frase.montado && (
        <div
          className="ch-prato-frase pointer-events-none"
          style={
            {
              "--d-abertura-de": "scale(0.9)",
              animation: frase.saindo ? "d-saida 200ms ease-out forwards" : "d-abertura 200ms ease-out",
            } as CSSProperties
          }
        >
          <span
            className="rotate-[-6deg] font-[family-name:var(--d-display)] text-sm text-[var(--d-accent-2)] md:text-base"
            style={{ WebkitTextStroke: "1px var(--d-bg)" } as CSSProperties}
          >
            {currentPhrase}
          </span>
        </div>
      )}
    </div>
  );
}
