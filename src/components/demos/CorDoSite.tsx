"use client";

import { useId, useState, type ChangeEvent } from "react";

import { HEX_RE } from "@/lib/demos/contraste";
import { ajusteDaCor } from "@/lib/demos/corSite";
import { coresDaFoto } from "@/lib/demos/coresDaFoto";
import type { ThemePaleta } from "@/lib/demos/types";

/**
 * "Cor do site": uma cor, a do letreiro, para a página inteira. O mesmo
 * controle na aba Tema do editor e no formulário da demo avulsa; quem pinta é
 * `aplicarTema` (ver lib/demos/corSite.ts).
 */

const PRONTAS = [
  { nome: "Vermelho", hex: "#c8102e" },
  { nome: "Vinho", hex: "#6b1024" },
  { nome: "Laranja", hex: "#f26a1b" },
  { nome: "Amarelo", hex: "#f7c600" },
  { nome: "Verde", hex: "#2f9e44" },
  { nome: "Verde-escuro", hex: "#0f4d2e" },
  { nome: "Azul", hex: "#1b6fd8" },
  { nome: "Azul-marinho", hex: "#14284f" },
  { nome: "Roxo", hex: "#6a2fb5" },
  { nome: "Preto", hex: "#000000" },
] as const;

/** Lado da miniatura lida: sobra para achar cor, e é instantâneo no celular. */
const LADO_DA_AMOSTRA = 120;

/** Lê a foto AQUI, no aparelho. Nenhum byte dela sai do navegador. */
async function lerCores(arquivo: File): Promise<string[]> {
  const url = URL.createObjectURL(arquivo);
  try {
    const foto = new Image();
    foto.src = url;
    await foto.decode();
    const escala = Math.min(1, LADO_DA_AMOSTRA / Math.max(foto.naturalWidth, foto.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(foto.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(foto.naturalHeight * escala));
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(foto, 0, 0, canvas.width, canvas.height);
    return coresDaFoto(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Aceita com ou sem `#`; só devolve cor completa, para a página não piscar a cada tecla. */
function hexDigitado(texto: string): string | undefined {
  const hex = `#${texto.trim().replace(/^#/, "")}`.toLowerCase();
  return hex.length === 7 && HEX_RE.test(hex) ? hex : undefined;
}

function Amostra({
  hex,
  nome,
  ativa,
  desabilitado,
  onClick,
}: {
  hex: string;
  nome: string;
  ativa: boolean;
  desabilitado: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={nome}
      aria-pressed={ativa}
      title={nome}
      disabled={desabilitado}
      className={`h-9 w-9 rounded border transition-shadow md:h-7 md:w-7 ${
        ativa ? "border-foreground ring-2 ring-accent" : "border-line hover:border-accent"
      }`}
      style={{ background: hex }}
    />
  );
}

export function CorDoSite({
  valor,
  onChange,
  paleta,
  desabilitado = false,
}: {
  /** Ausente = as cores da personalidade. */
  valor: string | undefined;
  onChange: (cor: string | undefined) => void;
  /** A paleta da personalidade, sem a cor. */
  paleta: ThemePaleta;
  desabilitado?: boolean;
}) {
  const id = useId();
  const [rascunho, setRascunho] = useState<string | null>(null);
  const [daFoto, setDaFoto] = useState<string[]>([]);
  const [erroFoto, setErroFoto] = useState<string | null>(null);
  const ajuste = valor ? ajusteDaCor(paleta, valor) : undefined;

  function escolher(cor: string | undefined) {
    setRascunho(null);
    onChange(cor);
  }

  async function handleFoto(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];
    event.target.value = "";
    if (!arquivo) return;
    setErroFoto(null);
    try {
      const cores = await lerCores(arquivo);
      setDaFoto(cores);
      if (cores.length === 0) setErroFoto("Não achei cor nesta foto. Tente outra.");
    } catch {
      setDaFoto([]);
      setErroFoto("Este aparelho não abriu a foto. Tente em JPG ou PNG.");
    }
  }

  return (
    <fieldset className="flex w-full min-w-0 flex-col gap-2 rounded border border-line p-3">
      <legend className="px-1 text-xs text-ink-muted">Cor do site</legend>
      <p className="text-[11px] text-ink-muted">
        A cor do letreiro vira a cor do site inteiro: fundo, cartões, textos e desenhos.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => escolher(undefined)}
          aria-pressed={!valor}
          disabled={desabilitado}
          className={`flex min-h-9 items-center gap-2 rounded border px-2.5 py-1.5 text-xs transition-colors ${
            valor ? "border-line text-ink-muted hover:border-accent/50" : "border-accent text-foreground"
          }`}
        >
          <span className="flex overflow-hidden rounded-sm border border-line">
            {[paleta.fundo, paleta.destaque, paleta.texto].map((cor, i) => (
              <span key={i} className="h-3 w-3" style={{ background: cor }} />
            ))}
          </span>
          {valor ? "Voltar às cores da personalidade" : "Cores da personalidade"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Cores prontas">
        {PRONTAS.map(({ nome, hex }) => (
          <Amostra
            key={hex}
            hex={hex}
            nome={nome}
            ativa={valor === hex}
            desabilitado={desabilitado}
            onClick={() => escolher(hex)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="color"
          aria-label="Escolher a cor do site"
          value={valor ?? paleta.destaque}
          onChange={(e) => escolher(e.target.value)}
          disabled={desabilitado}
          className="h-9 w-12 cursor-pointer rounded border border-line bg-surface-2 p-1"
        />
        <input
          type="text"
          aria-label="Código da cor do site"
          value={rascunho ?? valor ?? ""}
          placeholder="#c8102e"
          maxLength={7}
          spellCheck={false}
          autoCapitalize="none"
          onChange={(e) => {
            setRascunho(e.target.value);
            const hex = hexDigitado(e.target.value);
            if (hex) onChange(hex);
          }}
          onBlur={() => setRascunho(null)}
          disabled={desabilitado}
          className="h-9 w-24 rounded border border-line bg-surface-2 px-2 font-mono text-xs text-foreground outline-none focus:border-accent"
        />
        <input
          id={`${id}-foto`}
          type="file"
          accept="image/*"
          onChange={handleFoto}
          disabled={desabilitado}
          className="peer sr-only"
        />
        <label
          htmlFor={`${id}-foto`}
          className="flex min-h-9 cursor-pointer items-center rounded border border-line px-2.5 text-xs text-ink-secondary transition-colors hover:border-accent/50 hover:text-foreground peer-focus-visible:border-accent"
        >
          Tirar de uma foto
        </label>
      </div>

      {daFoto.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] text-ink-muted">Cores da foto. Toque em uma:</span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Cores da foto">
            {daFoto.map((hex) => (
              <Amostra
                key={hex}
                hex={hex}
                nome={`Cor da foto ${hex}`}
                ativa={valor === hex}
                desabilitado={desabilitado}
                onClick={() => escolher(hex)}
              />
            ))}
          </div>
          <span className="text-[11px] text-ink-muted">A foto fica no seu aparelho, não é enviada.</span>
        </div>
      )}
      {erroFoto && (
        <p role="alert" className="text-[11px] text-critical">
          {erroFoto}
        </p>
      )}

      {ajuste && (
        <p role="status" className="text-[11px] text-ink-secondary">
          Nesta personalidade a cor fica mais {ajuste}, para o texto continuar legível.
        </p>
      )}
    </fieldset>
  );
}
