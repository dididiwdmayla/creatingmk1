"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button } from "@/components/Button";
import { EscolhaAgenda } from "@/components/demos/EscolhaAgenda";
import {
  ApiError,
  api,
  type ApresentacaoAberta,
  type CanalApresentacao,
  type EnsaioApresentacao,
  type MotivoSemZap,
} from "@/lib/api-client";
import type { ModoAgenda } from "@/lib/demos/agendaPor";
import { offsetUsuarioMinutos } from "@/lib/fusoUsuario";
import { enderecosDaApresentacao } from "@/lib/simulacao/enderecos";

import { QrCode } from "./QrCode";

const ACAO =
  "flex min-h-11 w-full items-center justify-center rounded px-3 py-2 text-sm font-medium transition-colors";

const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

const SEM_ZAP: Record<MotivoSemZap, string> = {
  sem_numero: "Falta o número do WhatsApp da apresentação. O admin cadastra em Configuração.",
  sem_conversa: "Ligue as mensagens na aba Simulação do editor para usar.",
  numero_do_cliente: "O número cadastrado é o deste próprio cliente. Troque em Configuração.",
};

/**
 * A tela de início da apresentação: painel no outro celular (QR, link ou
 * folha de compartilhar) e site neste. Abrir a janela já abre a sessão; com
 * uma em andamento, devolve os MESMOS links — quem fechou a janela sem
 * querer não derruba os dois celulares.
 */
export function JanelaApresentar({
  demoId,
  avulsa,
  nome,
  aviso,
  aoFechar,
}: {
  demoId: string;
  avulsa: boolean;
  nome: string;
  aviso?: string;
  aoFechar(): void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [sessao, setSessao] = useState<ApresentacaoAberta | null>(null);
  const [encerrada, setEncerrada] = useState(false);
  const [ocupado, setOcupado] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  function concluir<T>(pedido: Promise<T>, aoDar: (r: T) => void) {
    return pedido
      .then(aoDar)
      .catch((e) => setErro(e instanceof ApiError ? e.message : "Falha de rede."))
      .finally(() => setOcupado(false));
  }
  const alvo = { demoId, avulsa };
  function pedirSessao(nova: boolean) {
    return concluir(
      api.abrirApresentacao({ demoId, avulsa, utcOffsetMinutes: offsetUsuarioMinutos(), nova }),
      (aberta) => {
        const canal = sessao?.canal;
        setSessao(aberta);
        setEncerrada(false);
        // Recomeçar no meio da visita não volta sozinho para o outro modo.
        if (nova && canal === "zap" && aberta.canal !== canal) trocarCanal(canal);
      },
    );
  }
  function trocarCanal(canal: CanalApresentacao) {
    setOcupado(true);
    setErro(null);
    void concluir(api.trocarCanalApresentacao(alvo, canal), () =>
      setSessao((atual) => atual && { ...atual, canal }),
    );
  }
  function trocarAgenda(agendaPor: ModoAgenda) {
    setOcupado(true);
    setErro(null);
    void concluir(api.trocarAgendaApresentacao(alvo, agendaPor), () =>
      setSessao((atual) => atual && { ...atual, agendaPor }),
    );
  }
  function abrir(nova: boolean) {
    setOcupado(true);
    setErro(null);
    void pedirSessao(nova);
  }
  function encerrar() {
    setOcupado(true);
    setErro(null);
    void concluir(api.encerrarApresentacao(alvo), () => {
      setSessao(null);
      setEncerrada(true);
    });
  }

  const aoMontar = useEffectEvent(() => void pedirSessao(false));
  useEffect(() => {
    // Modal nativo: camada de cima, foco preso e Esc, sem portal.
    ref.current?.showModal();
    aoMontar();
  }, []);

  const urls = sessao && enderecosDaApresentacao(window.location.origin, { demoId, avulsa }, sessao);

  async function copiar(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErro("Não deu para copiar. Segure o link para selecionar.");
    }
  }
  async function compartilhar(url: string) {
    if (typeof navigator.share !== "function") return copiar(url);
    try {
      await navigator.share({ title: nome, url });
    } catch (e) {
      // Fechar a folha do sistema não é erro.
      if (!(e instanceof Error && e.name === "AbortError")) await copiar(url);
    }
  }

  const zap = sessao?.zap;
  // O canal escolhido fica guardado: voltar de "Pelo site" o traz de volta.
  const soSite = sessao?.agendaPor === "site";
  return (
    <dialog
      ref={ref}
      aria-labelledby="apresentar-titulo"
      onClose={aoFechar}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-lg border border-line bg-surface p-0 text-left text-foreground backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-5 p-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="apresentar-titulo" className="text-base font-semibold">
              Apresentar
            </h2>
            <p className="truncate text-sm text-ink-muted">{nome}</p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Fechar"
            className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted hover:text-foreground"
          >
            ✕
          </button>
        </header>

        {aviso && <p className="text-sm text-warning">{aviso}</p>}
        {erro && (
          <p role="alert" className="text-sm text-critical">
            {erro}
          </p>
        )}

        {sessao?.mudou && (
          <p className="text-sm text-warning">
            A demo mudou depois que esta apresentação começou. Recomece do zero para a agenda usar
            os dados novos.
          </p>
        )}

        {urls ? (
          <>
            <div className={ocupado ? "pointer-events-none opacity-60" : ""}>
              <EscolhaAgenda
                modulos={sessao.modulos}
                valor={sessao.agendaPor}
                nota="Troca na hora, nos dois celulares, e fica gravado na demo."
                onChange={trocarAgenda}
              />
            </div>

            <fieldset className="flex flex-col gap-1" disabled={ocupado}>
              <legend className="mb-1 text-sm font-semibold">Quem responde ao cliente</legend>
              <Canal
                titulo="Atendente do site"
                detalhe="A conversa abre dentro do site."
                marcado={soSite || sessao.canal === "site"}
                aoMarcar={() => trocarCanal("site")}
              />
              <Canal
                titulo="WhatsApp de verdade"
                detalhe={
                  soSite
                    ? "Em Pelo site não há botão de WhatsApp. Escolha outro modo para usar."
                    : zap && "motivo" in zap
                      ? SEM_ZAP[zap.motivo]
                      : `O site abre o WhatsApp no número ${zap?.numero}, e ele responde sozinho.`
                }
                marcado={!soSite && sessao.canal === "zap"}
                desligado={soSite || (!!zap && "motivo" in zap && sessao.canal !== "zap")}
                aoMarcar={() => trocarCanal("zap")}
              />
              {!soSite && sessao.canal === "zap" && <Ensaio alvo={alvo} />}
            </fieldset>

            <section className="flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-semibold">No outro celular: o painel do dono</h3>
                <p className="text-sm text-ink-muted">Aponte a câmera. Abre sem login.</p>
              </div>
              <div className="flex justify-center">
                <QrCode texto={urls.painel} rotulo="QR do painel do dono" />
              </div>
              <p className="select-all break-all rounded border border-line bg-surface-2 px-2.5 py-2 font-mono text-[11px] text-ink-secondary">
                {urls.painel}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="min-h-11 flex-1"
                  onClick={() => compartilhar(urls.painel)}
                >
                  Compartilhar
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-11 flex-1"
                  onClick={() => copiar(urls.painel)}
                >
                  {copiado ? "Copiado" : "Copiar link"}
                </Button>
              </div>
            </section>

            <details
              key={sessao.canal}
              open={sessao.canal === "zap"}
              className="group border-t border-line pt-3"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
                No celular do cliente: o site
                <span className="text-xs font-normal text-ink-muted underline underline-offset-4 group-open:hidden">
                  Mostrar QR
                </span>
              </summary>
              <p className="mb-3 text-sm text-ink-muted">
                Ele aponta a câmera e entra na mesma apresentação.
              </p>
              <div className="flex justify-center">
                <QrCode texto={urls.site} rotulo="QR do site para o cliente" />
              </div>
            </details>

            <section className="flex flex-col gap-2 border-t border-line pt-4">
              <h3 className="text-sm font-semibold">Neste celular: o cliente no site</h3>
              <a
                href={urls.site}
                target="_blank"
                rel="noopener noreferrer"
                className={`${ACAO} bg-accent text-accent-ink hover:bg-accent/90`}
              >
                Abrir o site aqui
              </a>
              <a
                href={urls.umCelular}
                target="_blank"
                rel="noopener noreferrer"
                className={`${ACAO} border border-line bg-surface-2 hover:border-accent/40`}
              >
                Usar um celular só
              </a>
              <p className="text-xs text-ink-muted">
                Com um só, a tela vira do site para o painel, e continua funcionando se a internet
                cair.
              </p>
            </section>

            <footer className="flex flex-col gap-1 border-t border-line pt-3 text-xs text-ink-muted">
              <p>
                {sessao.reaberta
                  ? `Em andamento desde ${hora(sessao.criadoEm)}, vale até ${hora(sessao.expiraEm)}.`
                  : `Vale até ${hora(sessao.expiraEm)}.`}
              </p>
              <div className="flex flex-wrap justify-between gap-x-4">
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => abrir(true)}
                  className="min-h-11 text-ink-secondary underline underline-offset-4 hover:text-foreground disabled:opacity-50"
                >
                  Recomeçar do zero
                </button>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={encerrar}
                  className="min-h-11 text-critical underline underline-offset-4 disabled:opacity-50"
                >
                  Encerrar apresentação
                </button>
              </div>
            </footer>
          </>
        ) : ocupado ? (
          <p role="status" className="py-16 text-center text-sm text-ink-muted">
            Preparando…
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {encerrada && (
              <p role="status" className="text-sm text-ink-secondary">
                Apresentação encerrada. O link do painel e o do site em modo apresentação não valem
                mais.
              </p>
            )}
            <Button className="min-h-11" onClick={() => abrir(false)}>
              {encerrada ? "Apresentar de novo" : "Tentar de novo"}
            </Button>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Canal({
  titulo,
  detalhe,
  marcado,
  desligado,
  aoMarcar,
}: {
  titulo: string;
  detalhe: string;
  marcado: boolean;
  desligado?: boolean;
  aoMarcar(): void;
}) {
  return (
    <label className={`flex min-h-11 items-start gap-2.5 py-1.5 ${desligado ? "" : "cursor-pointer"}`}>
      <input
        type="radio"
        name="canal-apresentacao"
        checked={marcado}
        disabled={desligado}
        onChange={aoMarcar}
        className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
      />
      <span className="min-w-0">
        <span className={`block text-sm ${desligado ? "text-ink-muted" : ""}`}>{titulo}</span>
        <span className="block text-xs text-ink-muted">{detalhe}</span>
      </span>
    </label>
  );
}

/** "Testar agora": confere do código à resposta, sem mexer na apresentação. */
function Ensaio({ alvo }: { alvo: { demoId: string; avulsa: boolean } }) {
  const [testando, setTestando] = useState(false);
  const [resultado, setResultado] = useState<(EnsaioApresentacao & { total: number }) | string>();

  async function testar() {
    setTestando(true);
    setResultado(undefined);
    const inicio = performance.now();
    try {
      const ensaio = await api.testarApresentacao(alvo);
      setResultado({ ...ensaio, total: Math.round(performance.now() - inicio) });
    } catch (e) {
      setResultado(e instanceof ApiError ? e.message : "Falha de rede.");
    } finally {
      setTestando(false);
    }
  }

  return (
    <div className="mt-1 flex flex-col gap-2 rounded border border-line p-3">
      <Button variant="secondary" className="min-h-11" disabled={testando} onClick={testar}>
        {testando ? "Testando…" : "Testar agora"}
      </Button>
      {typeof resultado === "string" && (
        <p role="alert" className="text-sm text-critical">
          {resultado}
        </p>
      )}
      {typeof resultado === "object" && (
        <ul role="status" className="flex flex-col gap-1 text-sm">
          <Etapa certo={resultado.codigo} texto="Código reconhecido" />
          <Etapa certo={!!resultado.resposta} texto="Resposta devolvida" />
          <Etapa certo={resultado.aparelho} texto="Chave do celular configurada no servidor" />
          <Etapa certo={resultado.total < 6_000} texto={`Tempo total: ${resultado.total} ms`} />
          {resultado.resposta && (
            <li className="mt-1 whitespace-pre-wrap rounded bg-surface-2 p-2 text-xs text-ink-secondary">
              {resultado.resposta}
            </li>
          )}
        </ul>
      )}
      <p className="text-xs text-ink-muted">
        O teste cobre o Radar. O celular com o MacroDroid só se confere mandando uma mensagem de
        outro aparelho. Deixe a conversa fechada nele: aberta, não há notificação para responder.
      </p>
    </div>
  );
}

function Etapa({ certo, texto }: { certo: boolean; texto: string }) {
  return (
    <li className={certo ? "" : "text-critical"}>
      <span aria-hidden="true">{certo ? "✓" : "✕"}</span> {texto}
      {!certo && <span className="sr-only">: falhou</span>}
    </li>
  );
}
