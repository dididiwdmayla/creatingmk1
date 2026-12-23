"use client";

import { useEffect, useRef, useState } from "react";

import { MAX_ARQUIVO_BYTES } from "@/lib/simulacao/arquivos";
import { MAX_SEGUNDOS_AUDIO } from "@/lib/simulacao/modulos/conversa";

/**
 * Gravar de verdade no aparelho. MP4 primeiro: é o único que o iPhone grava e
 * todo mundo toca. Sem microfone, sem permissão ou sem gravador, `pode` é
 * falso e o botão nem aparece.
 */
const FORMATOS = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
/** Voz: 15 s dão uns 60 KB, longe do teto de 200 KB. */
const BITS_POR_SEGUNDO = 32_000;

export interface Gravacao {
  conteudo: Blob;
  segundos: number;
}

export interface Gravador {
  pode: boolean;
  gravando: boolean;
  segundos: number;
  comecar(): Promise<boolean>;
  /** Para e devolve o que gravou; `undefined` se foi curto demais. */
  parar(): Promise<Gravacao | undefined>;
  descartar(): void;
}

function formatoDoAparelho(): string | undefined {
  if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return undefined;
  return FORMATOS.find((f) => MediaRecorder.isTypeSupported(f));
}

export function useGravador(aoChegarNoFim: () => void): Gravador {
  const [pode, setPode] = useState(() => formatoDoAparelho() !== undefined);
  const [segundos, setSegundos] = useState<number | null>(null);
  const atual = useRef<{ gravador: MediaRecorder; partes: Blob[]; inicio: number }>(null);
  const noFim = useRef(aoChegarNoFim);
  useEffect(() => {
    noFim.current = aoChegarNoFim;
  });

  // Já negado antes: o botão some sem perguntar de novo.
  useEffect(() => {
    let vivo = true;
    navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((p) => vivo && p.state === "denied" && setPode(false))
      .catch(() => {});
    return () => {
      vivo = false;
      soltar(atual.current?.gravador);
    };
  }, []);

  const gravando = segundos !== null;
  useEffect(() => {
    if (!gravando) return;
    const id = setInterval(() => {
      const passados = Math.floor((performance.now() - (atual.current?.inicio ?? 0)) / 1_000);
      setSegundos(Math.min(passados, MAX_SEGUNDOS_AUDIO));
      if (passados >= MAX_SEGUNDOS_AUDIO) {
        clearInterval(id);
        noFim.current();
      }
    }, 200);
    return () => clearInterval(id);
  }, [gravando]);

  return {
    pode,
    gravando,
    segundos: segundos ?? 0,
    async comecar() {
      const mimeType = formatoDoAparelho();
      if (!mimeType || atual.current) return false;
      try {
        const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true });
        const gravador = new MediaRecorder(fluxo, { mimeType, audioBitsPerSecond: BITS_POR_SEGUNDO });
        const partes: Blob[] = [];
        gravador.addEventListener("dataavailable", (e) => e.data.size > 0 && partes.push(e.data));
        gravador.start(1_000);
        atual.current = { gravador, partes, inicio: performance.now() };
        setSegundos(0);
        return true;
      } catch {
        // Negou (ou o aparelho não deixa): daqui em diante, sem botão.
        setPode(false);
        return false;
      }
    },
    async parar() {
      const gravacao = atual.current;
      atual.current = null;
      setSegundos(null);
      if (!gravacao) return undefined;
      const { gravador, partes, inicio } = gravacao;
      const duracao = performance.now() - inicio;
      await new Promise<void>((pronto) => {
        gravador.addEventListener("stop", () => pronto(), { once: true });
        soltar(gravador);
      });
      const conteudo = new Blob(partes, { type: gravador.mimeType.split(";")[0] });
      if (duracao < 700 || conteudo.size === 0 || conteudo.size > MAX_ARQUIVO_BYTES) return undefined;
      return {
        conteudo,
        segundos: Math.max(1, Math.min(MAX_SEGUNDOS_AUDIO, Math.round(duracao / 1_000))),
      };
    },
    descartar() {
      soltar(atual.current?.gravador);
      atual.current = null;
      setSegundos(null);
    },
  };
}

/** Para de gravar e apaga a luz do microfone. */
function soltar(gravador: MediaRecorder | undefined): void {
  if (!gravador) return;
  if (gravador.state !== "inactive") gravador.stop();
  for (const trilha of gravador.stream.getTracks()) trilha.stop();
}
