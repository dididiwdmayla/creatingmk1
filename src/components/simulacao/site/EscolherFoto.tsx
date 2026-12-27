"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import type { FalasGestor } from "@/lib/simulacao/falas/gestor";

import { abrirFoto, ajustar, CENTRO, MAX_ZOOM, parteVisivel, recortar, type Quadro } from "./recorte";

/**
 * Câmera ou galeria, e o enquadramento na proporção do espaço. Entrega a foto
 * pronta para subir; quem chama decide para onde ela vai.
 */
export function EscolherFoto({
  razao,
  f,
  aoPronta,
  aoEnquadrar,
}: {
  razao: number;
  f: FalasGestor;
  aoPronta(foto: Blob): void;
  /** Avisa quem tem mais campos na tela: enquadrando, só o quadro importa. */
  aoEnquadrar?(sim: boolean): void;
}) {
  const [foto, setFoto] = useState<HTMLCanvasElement>();
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState<string>();

  async function escolheu(arquivo: File | undefined) {
    if (!arquivo) return;
    setErro(undefined);
    setAbrindo(true);
    const aberta = await abrirFoto(arquivo);
    setAbrindo(false);
    if (!aberta.ok) return setErro(f[aberta.motivo]);
    setFoto(aberta.tela);
    aoEnquadrar?.(true);
  }

  if (foto) {
    return <Enquadrar foto={foto} razao={razao} f={f} aoPronta={aoPronta} aoOutra={() => {
          setFoto(undefined);
          aoEnquadrar?.(false);
        }} />;
  }
  return (
    <div className="apx-pilha">
      <Origem rotulo={f.camera} camera desligada={abrindo} aoEscolher={escolheu} />
      <Origem rotulo={f.galeria} desligada={abrindo} aoEscolher={escolheu} />
      {(abrindo || erro) && (
        <p className={erro ? "apx-alerta" : "apx-det"} role="status">
          {erro ?? f.abrindo}
        </p>
      )}
    </div>
  );
}

function Origem({
  rotulo,
  camera,
  desligada,
  aoEscolher,
}: {
  rotulo: string;
  camera?: boolean;
  desligada: boolean;
  aoEscolher(arquivo: File | undefined): void;
}) {
  return (
    <label className="apx-botao apx-arquivo" data-leve={camera ? undefined : ""} data-desligado={desligada ? "" : undefined}>
      {rotulo}
      <input
        type="file"
        // JPEG primeiro: com isto o iPhone converte o HEIC sozinho ao escolher.
        accept="image/jpeg,image/png,image/webp"
        capture={camera ? "environment" : undefined}
        disabled={desligada}
        onChange={(e) => {
          aoEscolher(e.target.files?.[0]);
          // A mesma foto de novo também é uma escolha.
          e.target.value = "";
        }}
      />
    </label>
  );
}

const PASSO = 0.04;
const SETAS: Record<string, readonly [x: number, y: number]> = {
  ArrowLeft: [-PASSO, 0],
  ArrowRight: [PASSO, 0],
  ArrowUp: [0, -PASSO],
  ArrowDown: [0, PASSO],
};

function Enquadrar({
  foto,
  razao,
  f,
  aoPronta,
  aoOutra,
}: {
  foto: HTMLCanvasElement;
  razao: number;
  f: FalasGestor;
  aoPronta(foto: Blob): void;
  aoOutra(): void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const [quadro, setQuadro] = useState<Quadro>(CENTRO);
  const [recortando, setRecortando] = useState(false);
  const [erro, setErro] = useState(false);
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const razaoDaFoto = foto.width / foto.height;
  const visivel = parteVisivel(razaoDaFoto, razao, quadro.zoom);

  useEffect(() => {
    const lugar = caixa.current;
    lugar?.prepend(foto);
    return () => foto.remove();
  }, [foto]);

  const mudar = (como: (q: Quadro) => Quadro) => setQuadro((q) => ajustar(como(q), razaoDaFoto, razao));
  const mover = (q: Quadro, dx: number, dy: number, zoom = q.zoom): Quadro => {
    const { width, height } = caixa.current!.getBoundingClientRect();
    const parte = parteVisivel(razaoDaFoto, razao, q.zoom);
    return { zoom, x: q.x - (dx / width) * parte.l, y: q.y - (dy / height) * parte.a };
  };

  function arrastou(e: PointerEvent) {
    const antes = dedos.current.get(e.pointerId);
    if (!antes) return;
    const agora = { x: e.clientX, y: e.clientY };
    dedos.current.set(e.pointerId, agora);
    const [dx, dy] = [agora.x - antes.x, agora.y - antes.y];
    const outro = [...dedos.current].find(([id]) => id !== e.pointerId)?.[1];
    if (!outro) return mudar((q) => mover(q, dx, dy));
    // Dois dedos: a distância aproxima, e o meio deles arrasta.
    const abertura = Math.hypot(agora.x - outro.x, agora.y - outro.y) / Math.max(1, Math.hypot(antes.x - outro.x, antes.y - outro.y));
    mudar((q) => mover(q, dx / 2, dy / 2, q.zoom * abertura));
  }
  const soltou = (e: PointerEvent) => void dedos.current.delete(e.pointerId);
  const tecla = (e: KeyboardEvent) => {
    const seta = SETAS[e.key];
    if (!seta) return;
    e.preventDefault();
    mudar((q) => ({ ...q, x: q.x + seta[0], y: q.y + seta[1] }));
  };

  return (
    <div className="apx-pilha apx-enquadrar">
      <div
        ref={caixa}
        className="apx-quadro"
        role="group"
        aria-label={f.enquadre}
        tabIndex={0}
        style={
          {
            aspectRatio: razao,
            // Em pé, quem manda é a altura: o botão de confirmar não sai da tela.
            width: `min(100%, calc(46vh * ${razao}))`,
            "--l": `${100 / visivel.l}%`,
            "--a": `${100 / visivel.a}%`,
            "--x": `${(-(quadro.x - visivel.l / 2) / visivel.l) * 100}%`,
            "--y": `${(-(quadro.y - visivel.a / 2) / visivel.a) * 100}%`,
          } as React.CSSProperties
        }
        onKeyDown={tecla}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }}
        onPointerMove={arrastou}
        onPointerUp={soltou}
        onPointerCancel={soltou}
      />
      <p className="apx-det">{f.enquadre}</p>
      <label className="apx-zoom">
        <span className="apx-rotulo">{f.aproximar}</span>
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={quadro.zoom}
          onChange={(e) => mudar((q) => ({ ...q, zoom: Number(e.target.value) }))}
        />
      </label>
      {erro && (
        <p className="apx-alerta" role="status">
          {f.naoAbre}
        </p>
      )}
      <button
        type="button"
        className="apx-botao"
        disabled={recortando}
        onClick={async () => {
          setRecortando(true);
          const pronta = await recortar(foto, quadro, razao);
          setRecortando(false);
          if (pronta) aoPronta(pronta);
          else setErro(true);
        }}
      >
        {f.usarFoto}
      </button>
      <button type="button" className="apx-botao" data-leve="" onClick={aoOutra}>
        {f.outraFoto}
      </button>
    </div>
  );
}
