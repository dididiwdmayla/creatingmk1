import type { Mensagem } from "@/lib/simulacao/modulos/conversa";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

/**
 * A ESPERA NATURAL do automático. A resposta já existe quando chega; cada
 * tela a segura por `atraso`, contado da primeira vez que a viu, mostrando
 * "digitando". Contar daqui, e não da hora carimbada, deixa a espera certa
 * mesmo com os relógios dos dois celulares diferentes.
 *
 * Um por canal, vivo enquanto a página viver: fechar e abrir a conversa não
 * faz ninguém "digitar" de novo.
 */
export interface Revelador {
  assinar(aviso: () => void): () => void;
  /** Sobe a cada mensagem que aparece. */
  versao(): number;
  visiveis(mensagens: readonly Mensagem[]): readonly Mensagem[];
  digitando(mensagens: readonly Mensagem[]): boolean;
  /** Quanto falta para esta mensagem aparecer. */
  falta(id: string): number;
}

const reveladores = new WeakMap<CanalSimulacao, Revelador>();

export function reveladorDo(canal: CanalSimulacao): Revelador {
  let pronto = reveladores.get(canal);
  if (!pronto) {
    pronto = criarRevelador(canal);
    reveladores.set(canal, pronto);
  }
  return pronto;
}

function criarRevelador(canal: CanalSimulacao, agora: () => number = () => performance.now()): Revelador {
  /** Quando cada uma aparece. O que já estava na página não espera. */
  const libera = new Map<string, number>();
  const avisos = new Set<() => void>();
  let versao = 0;

  function ver(primeira: boolean): void {
    const mensagens = canal.ler().estado.modulos.conversa?.mensagens ?? [];
    let ultima = agora();
    for (const { id, atraso } of mensagens) {
      const conhecida = libera.get(id);
      if (conhecida !== undefined) {
        ultima = Math.max(ultima, conhecida);
        continue;
      }
      const quando = primeira || !atraso ? agora() : ultima + atraso;
      libera.set(id, quando);
      ultima = Math.max(ultima, quando);
      const espera = quando - agora();
      if (espera > 0) {
        setTimeout(() => {
          libera.set(id, agora());
          versao += 1;
          for (const aviso of [...avisos]) aviso();
        }, espera);
      }
    }
  }
  ver(true);
  canal.assinar(() => ver(false));

  const falta = (id: string) => Math.max(0, (libera.get(id) ?? 0) - agora());
  return {
    assinar(aviso) {
      avisos.add(aviso);
      return () => void avisos.delete(aviso);
    },
    versao: () => versao,
    falta,
    visiveis: (mensagens) => mensagens.filter((m) => falta(m.id) === 0),
    digitando: (mensagens) => mensagens.some((m) => falta(m.id) > 0),
  };
}
