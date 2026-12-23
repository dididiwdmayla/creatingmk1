"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";

import type { Falas } from "@/lib/simulacao/falas";
import { MAX_SEGUNDOS_AUDIO, MAX_TEXTO } from "@/lib/simulacao/modulos/conversa";
import type { Fazendo } from "@/lib/simulacao/tipos";

import { prepararFoto } from "./foto";
import { useGravador } from "./gravador";
import { Camera, Emoji, Enviar, Fechar, Foto, Lixeira, Mais, Microfone } from "./icones";

const EMOJIS =
  "😀 😂 🙂 😉 😊 😍 😘 🤔 😅 😎 🥳 😢 😮 😡 🙏 👍 👎 👏 🙌 💪 🤝 👋 ✌️ 👀 ❤️ 💜 🔥 ⭐ 🎉 ✅ ❌ ⏰ 📍 📅 📷 🎁 💈 ✂️ 🐶 🚗 🏠 🍔 ☕ 💡".split(
    " ",
  );

export interface AcaoDeAnexo {
  rotulo: string;
  icone: ReactNode;
  aoTocar(): void;
}

export interface ControleDaBarra {
  focar(): void;
}

export interface PropsBarra {
  falas: Falas["app"];
  inicial?: string;
  desligada: boolean;
  /** O que mais dá para anexar, além de foto (o negócio manda serviço e localização). */
  anexos?: readonly AcaoDeAnexo[];
  respondendo?: { quem: string; texto: string };
  aoDesistirDaResposta(): void;
  aoEnviarTexto(texto: string): void;
  aoEnviarArquivo(conteudo: Blob, segundos?: number): Promise<void>;
  aoFazer(fazendo: Fazendo | undefined): void;
  aoFalhar(): void;
  ref?: Ref<ControleDaBarra>;
}

/** Quanto depois da última tecla ainda se está "digitando". */
const DIGITANDO_MS = 3_000;

function ajustarAltura(el: HTMLTextAreaElement): void {
  el.style.height = "auto";
  if (el.scrollHeight > 0) el.style.height = `${el.scrollHeight}px`;
}

/** A barra de escrever: texto, emoji, anexo, câmera e microfone. */
export function Barra({
  falas,
  inicial = "",
  desligada,
  anexos = [],
  respondendo,
  aoDesistirDaResposta,
  aoEnviarTexto,
  aoEnviarArquivo,
  aoFazer,
  aoFalhar,
  ref,
}: PropsBarra) {
  const [texto, setTexto] = useState(inicial);
  const [gaveta, setGaveta] = useState<"emoji" | "anexos">();
  const [subindo, setSubindo] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const album = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const parou = useRef(0);
  const gravador = useGravador(() => void mandarAudio());

  useImperativeHandle(ref, () => ({ focar: () => campo.current?.focus() }), []);

  // A altura segue o texto, até cinco linhas.
  useLayoutEffect(() => {
    if (campo.current) ajustarAltura(campo.current);
  }, [texto, gravador.gravando]);
  // Na abertura o `<dialog>` ainda está fechado e a altura medida é zero:
  // vale medir de novo quando o campo ganha tamanho (e quando a tela gira).
  useEffect(() => {
    const el = campo.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let largura = 0;
    const olho = new ResizeObserver(() => {
      if (el.clientWidth === largura) return;
      largura = el.clientWidth;
      ajustarAltura(el);
    });
    olho.observe(el);
    return () => olho.disconnect();
  }, [gravador.gravando]);

  function escrever(novo: string) {
    setTexto(novo.slice(0, MAX_TEXTO));
    clearTimeout(parou.current);
    aoFazer(novo ? "digitando" : undefined);
    if (novo) parou.current = window.setTimeout(() => aoFazer(undefined), DIGITANDO_MS);
  }
  function mandarTexto() {
    if (!texto.trim() || desligada) return;
    aoEnviarTexto(texto);
    escrever("");
    setGaveta(undefined);
  }
  function porEmoji(emoji: string) {
    const el = campo.current;
    const de = el?.selectionStart ?? texto.length;
    const ate = el?.selectionEnd ?? de;
    escrever(texto.slice(0, de) + emoji + texto.slice(ate));
    requestAnimationFrame(() => el?.setSelectionRange(de + emoji.length, de + emoji.length));
  }
  async function mandarFoto(arquivo: File | undefined) {
    setGaveta(undefined);
    if (!arquivo) return;
    setSubindo(true);
    const pronta = await prepararFoto(arquivo);
    if (pronta) await aoEnviarArquivo(pronta);
    else aoFalhar();
    setSubindo(false);
  }
  async function mandarAudio() {
    const gravacao = await gravador.parar();
    aoFazer(undefined);
    if (!gravacao) return;
    setSubindo(true);
    await aoEnviarArquivo(gravacao.conteudo, gravacao.segundos);
    setSubindo(false);
  }

  const temTexto = texto.trim() !== "";
  if (gravador.gravando) {
    return (
      <div className="msg-barra">
        <button
          type="button"
          className="msg-ico"
          aria-label={falas.descartar}
          onClick={() => {
            gravador.descartar();
            aoFazer(undefined);
          }}
        >
          <Lixeira />
        </button>
        <p className="msg-gravando" role="status">
          <i />
          0:{String(gravador.segundos).padStart(2, "0")}
          <span>/ 0:{MAX_SEGUNDOS_AUDIO}</span>
        </p>
        <button type="button" className="msg-manda" aria-label={falas.pararEnviar} onClick={mandarAudio}>
          <Enviar />
        </button>
      </div>
    );
  }

  return (
    <>
      {respondendo && (
        <div className="msg-respondendo">
          <span>
            <b>{respondendo.quem}: </b>
            {respondendo.texto}
          </span>
          <button type="button" className="msg-ico" aria-label={falas.fechar} onClick={aoDesistirDaResposta}>
            <Fechar />
          </button>
        </div>
      )}
      <div className="msg-barra">
        <button
          type="button"
          className="msg-ico"
          aria-label={falas.anexar}
          aria-expanded={gaveta === "anexos"}
          disabled={desligada || subindo}
          onClick={() => setGaveta(gaveta === "anexos" ? undefined : "anexos")}
        >
          <Mais />
        </button>
        <div className="msg-campo">
          <button
            type="button"
            className="msg-ico"
            aria-label={falas.emoji}
            aria-expanded={gaveta === "emoji"}
            disabled={desligada}
            // Não tira o foco do campo: o cursor continua onde estava.
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              if (gaveta === "emoji") return setGaveta(undefined);
              campo.current?.blur();
              setGaveta("emoji");
            }}
          >
            <Emoji />
          </button>
          <textarea
            ref={campo}
            rows={1}
            value={texto}
            placeholder={falas.escreva}
            aria-label={falas.escreva}
            enterKeyHint="send"
            autoComplete="off"
            maxLength={MAX_TEXTO}
            disabled={desligada}
            onFocus={() => setGaveta(undefined)}
            onChange={(e) => escrever(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              mandarTexto();
            }}
          />
          {!temTexto && (
            <button
              type="button"
              className="msg-ico"
              aria-label={falas.camera}
              disabled={desligada || subindo}
              onClick={() => camera.current?.click()}
            >
              <Camera />
            </button>
          )}
        </div>
        {temTexto || !gravador.pode ? (
          <button
            type="button"
            className="msg-manda"
            aria-label={falas.enviar}
            disabled={!temTexto || desligada}
            onPointerDown={(e) => e.preventDefault()}
            onClick={mandarTexto}
          >
            <Enviar />
          </button>
        ) : (
          <button
            type="button"
            className="msg-manda"
            aria-label={falas.gravar}
            disabled={desligada || subindo}
            onClick={async () => {
              setGaveta(undefined);
              if (await gravador.comecar()) aoFazer("gravando");
            }}
          >
            <Microfone />
          </button>
        )}
      </div>
      {gaveta === "emoji" && (
        <div className="msg-gaveta msg-emojis" role="group" aria-label={falas.emoji}>
          {EMOJIS.map((e) => (
            <button key={e} type="button" onClick={() => porEmoji(e)}>
              {e}
            </button>
          ))}
        </div>
      )}
      {gaveta === "anexos" && (
        <div className="msg-gaveta msg-anexos">
          <button type="button" onClick={() => album.current?.click()}>
            <span>
              <Foto />
            </span>
            {falas.foto}
          </button>
          <button type="button" onClick={() => camera.current?.click()}>
            <span>
              <Camera />
            </span>
            {falas.camera}
          </button>
          {anexos.map((a) => (
            <button
              key={a.rotulo}
              type="button"
              onClick={() => {
                setGaveta(undefined);
                a.aoTocar();
              }}
            >
              <span>{a.icone}</span>
              {a.rotulo}
            </button>
          ))}
        </div>
      )}
      <input ref={album} type="file" accept="image/*" hidden onChange={escolheu} />
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={escolheu} />
    </>
  );

  function escolheu(e: React.ChangeEvent<HTMLInputElement>) {
    void mandarFoto(e.target.files?.[0]);
    // A mesma foto de novo também é uma escolha.
    e.target.value = "";
  }
}
