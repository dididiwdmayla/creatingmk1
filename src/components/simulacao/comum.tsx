"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";

import type { MicrocopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";
import { falasDe } from "@/lib/simulacao/falas";
import type { ToqueNoSite } from "@/lib/simulacao/itens";
import { agoraDaSessao } from "@/lib/simulacao/relogio";
import type { SaidaPublica } from "@/lib/simulacao/publico";
import type { CanalSimulacao, InstantaneoCanal } from "@/lib/simulacao/sincronia";
import type { ConfigPorModulo, EstadoApresentacao, EstadoPorModulo, ModuloId, MotivoRecusa, RotulosRecursos } from "@/lib/simulacao/tipos";

/** O que toda tela da simulação precisa saber sobre o site em volta dela. */
export interface Ambientacao {
  textos: MicrocopiaSimulacao;
  idioma: string;
  negocio: string;
  /** Uma foto do site, para o negócio ter rosto como contato. */
  foto?: string;
  aparencia: AparenciaSimulacao;
  rotulos?: RotulosRecursos;
  /** Começo do endereço da página que o QR de pagamento abre. Ausente: não há outro celular. */
  paginaPagar?: string;
  /** O site como o cliente vê. Ausente no modo de um celular: o site está logo atrás. */
  paginaVer?: string;
  /** Ver `DadosDaCamada`. */
  paginaCara?: string;
  /** Página pública: não há sistema por trás, e o último botão é o contato de verdade. */
  saida?: SaidaPublica;
}

/** Um recado curto: a notificação do dono e a resposta que chega ao cliente. */
export interface Recado {
  /** De qual agendamento (ou pedido, ou conversa) ele fala. */
  id: string;
  titulo: string;
  texto: string;
  /** Vale para todo celular com o site aberto, não só para quem registrou. */
  paraTodos?: boolean;
  /** Toca no painel, mas não desce por cima do site no modo de um celular. */
  discreto?: boolean;
  /** É mensagem: som curto, e fica quieto com a conversa aberta. */
  mensagem?: boolean;
  /** Só aparece depois disto (o automático ainda está "digitando"). */
  esperaMs?: number;
}

type Dados<Id extends ModuloId> = {
  config: ConfigPorModulo[Id];
  estado: EstadoPorModulo[Id];
};

export type Abertura = { toque: ToqueNoSite } | { rever: string };

export interface PropsFolha {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  /** O que a pessoa tocou no site, ou o registro dela que vai rever. */
  abertura: Abertura;
  /** Está na frente de tudo? Outra folha ou o painel podem cobri-la. */
  visivel: boolean;
  /** A folha registrou algo em nome desta pessoa. */
  aoRegistrar(id: string): void;
  /** Abre outro módulo por cima desta folha. */
  aoAbrir(modulo: ModuloId, abertura: Abertura): void;
  aoFechar(): void;
}

export interface PropsPainelModulo {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  /** Hora da SESSÃO, já com o que se avançou no tempo. */
  agora: number;
  /** Abre a ficha de um horário, no painel completo. */
  aoAbrirHorario?(id: string): void;
}

/**
 * A metade visual de um módulo (as regras moram em lib/simulacao/modulos).
 * `chegou` e `respondeu` comparam duas fotografias e dizem o que há de novo
 * para o dono e para o cliente: é daí que saem o som, a notificação e o
 * aviso, sem a base saber o que é um agendamento.
 */
export interface TelaModulo<Id extends ModuloId> {
  /** Ausente: o módulo só existe do lado do negócio. */
  Folha?: ComponentType<PropsFolha>;
  Painel: ComponentType<PropsPainelModulo>;
  chegou(antes: Dados<Id>, depois: Dados<Id>, contexto: ContextoRecado): Recado | undefined;
  respondeu(antes: Dados<Id>, depois: Dados<Id>, contexto: ContextoRecado): Recado | undefined;
}

export type ContextoRecado = Pick<Ambientacao, "textos" | "idioma"> & {
  agora: number;
  /** A sessão inteira como ficou: é dela que sai o nome de quem fez. */
  sessao: EstadoApresentacao;
};

export function useCanal(canal: CanalSimulacao): InstantaneoCanal {
  return useSyncExternalStore(canal.assinar, canal.ler, canal.ler);
}

/** Relógio da tela: horário que passou some sozinho, sem ninguém tocar. */
export function useAgora(aCadaMs = 20_000): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), aCadaMs);
    return () => clearInterval(id);
  }, [aCadaMs]);
  return agora;
}

/** A hora da sessão: o relógio da tela mais o que o painel avançou. */
export function useAgoraDaSessao(canal: CanalSimulacao, aCadaMs?: number): number {
  const { estado } = useCanal(canal);
  return agoraDaSessao(estado, useAgora(aCadaMs));
}

export function textoDaRecusa(motivo: MotivoRecusa, textos: MicrocopiaSimulacao, idioma: string): string {
  const { ped, app } = falasDe(idioma);
  if (motivo === "pausado") return ped.pausadoTexto;
  if (motivo === "fechado") return ped.fechadoTexto;
  if (motivo === "mudou") return app.mudou;
  if (motivo === "arquivo" || motivo === "invalido") return app.arquivoFalhou;
  if (motivo === "passou") return textos.passou;
  if (motivo === "limite") return textos.limite;
  if (motivo === "encerrada") return textos.encerradaTexto;
  return textos.preenchido;
}

/** As três cores do tema em uma linha: a assinatura do site no alto da camada. */
export function Tarja() {
  return (
    <div className="apx-tarja" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

/** Quanto dura a saída — igual à das animações de `[data-saindo]` em estilo.ts. */
const SAIDA_MS = 170;

/**
 * `<dialog>` modal nativo: entra na camada de cima do navegador (nenhum
 * z-index de skin alcança), prende o foco e fecha com Esc e com o "voltar"
 * do Android. Montar abre; `children` recebe quem fecha, com a saída animada.
 */
export function Janela({
  rotulo,
  aoFechar,
  children,
}: {
  rotulo: string;
  aoFechar(): void;
  children(fechar: () => void): ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [saindo, setSaindo] = useState(false);
  const terminar = useEffectEvent(aoFechar);

  useEffect(() => {
    const janela = ref.current;
    if (!janela) return;
    if (!janela.open) janela.showModal();
    // Tecla da folha não chega aos atalhos da skin (Esc fecharia os dois).
    const segurar = (e: KeyboardEvent) => e.stopPropagation();
    janela.addEventListener("keydown", segurar);
    return () => {
      janela.removeEventListener("keydown", segurar);
      janela.close();
    };
  }, []);

  useEffect(() => {
    if (!saindo) return;
    const id = setTimeout(() => terminar(), SAIDA_MS);
    return () => clearTimeout(id);
  }, [saindo]);

  const fechar = () => setSaindo(true);
  return (
    <dialog
      ref={ref}
      className="apx-dialogo"
      data-saindo={saindo ? "" : undefined}
      aria-label={rotulo}
      onCancel={(e) => {
        e.preventDefault();
        fechar();
      }}
    >
      {children(fechar)}
    </dialog>
  );
}

export function IconeFechar() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 4l12 12M16 4L4 16" />
    </svg>
  );
}

/** Topo da folha: na apresentação, a etiqueta fica sempre à vista. Na página pública não há demonstração a avisar. */
export function TopoDaFolha({
  titulo,
  ambientacao: { textos, negocio, saida },
  aoFechar,
}: {
  titulo: string;
  ambientacao: Ambientacao;
  aoFechar(): void;
}) {
  return (
    <header>
      <Tarja />
      <div className="apx-topo">
        <div className="apx-barra">
          {saida ? <span /> : <span className="apx-etiqueta">{textos.demonstracao}</span>}
          <button type="button" className="apx-x" aria-label={textos.fechar} onClick={aoFechar}>
            <IconeFechar />
          </button>
        </div>
        <h2 className="apx-titulo">{titulo}</h2>
        <p className="apx-negocio">{negocio}</p>
      </div>
    </header>
  );
}

/** A apresentação acabou com a folha aberta: nada mais a fazer aqui. */
export function FolhaEncerrada({ ambientacao, aoFechar }: { ambientacao: Ambientacao; aoFechar(): void }) {
  const { textos } = ambientacao;
  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={textos.encerradaTitulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <p>{textos.encerradaTexto}</p>
      </div>
      <div className="apx-pe">
        <button type="button" className="apx-botao" onClick={aoFechar}>
          {textos.voltarAoSite}
        </button>
      </div>
    </div>
  );
}
