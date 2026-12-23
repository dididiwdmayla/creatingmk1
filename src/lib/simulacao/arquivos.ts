import { novoIdEvento } from "./nucleo";

/**
 * ÁUDIO E FOTO da conversa, do lado do aparelho. Vão por rota própria: o
 * evento leva só o id, e o conteúdo nunca encosta no documento da sessão.
 */

export const MAX_ARQUIVO_BYTES = 200 * 1024;
export const MAX_ARQUIVOS_SESSAO = 20;

export interface ArquivosDoCanal {
  /** Sobe e devolve o id, ou `undefined` se não deu (sem sinal, recusado). */
  enviar(conteudo: Blob): Promise<string | undefined>;
  /** Endereço local para tocar ou mostrar; `undefined` se já não existe. */
  abrir(id: string): Promise<string | undefined>;
}

/** O endereço local de cada arquivo já baixado: rolar a conversa não baixa de novo. */
function comMemoria(baixar: (id: string) => Promise<Blob | undefined>) {
  const abertos = new Map<string, Promise<string | undefined>>();
  return {
    lembrar(id: string, conteudo: Blob) {
      abertos.set(id, Promise.resolve(URL.createObjectURL(conteudo)));
    },
    abrir(id: string): Promise<string | undefined> {
      const pronto = abertos.get(id);
      if (pronto) return pronto;
      const novo = baixar(id)
        .then((blob) => blob && URL.createObjectURL(blob))
        .catch(() => undefined);
      abertos.set(id, novo);
      // Falhou por falta de sinal: a próxima tentativa busca de novo.
      void novo.then((url) => url ?? abertos.delete(id));
      return novo;
    },
  };
}

export function arquivosDaRota({
  segredo,
  rota,
  buscar,
}: {
  segredo: string;
  rota: string;
  buscar: typeof fetch;
}): ArquivosDoCanal {
  const memoria = comMemoria(async (id) => {
    const res = await buscar(`${rota}?id=${id}`, {
      headers: { "x-apresentacao": segredo },
      cache: "no-store",
    });
    return res.ok ? res.blob() : undefined;
  });
  return {
    abrir: memoria.abrir,
    async enviar(conteudo) {
      if (conteudo.size === 0 || conteudo.size > MAX_ARQUIVO_BYTES) return undefined;
      // O id nasce aqui: reenviar depois de uma resposta perdida não duplica.
      const id = novoIdEvento();
      for (let tentativa = 0; tentativa < 2; tentativa += 1) {
        try {
          const res = await buscar(`${rota}?id=${id}`, {
            method: "POST",
            headers: { "x-apresentacao": segredo, "Content-Type": conteudo.type },
            body: conteudo,
          });
          if (res.ok) {
            memoria.lembrar(id, conteudo);
            return id;
          }
          if (res.status < 500) return undefined;
        } catch {
          // Rede: tenta mais uma vez.
        }
      }
      return undefined;
    },
  };
}

/** Um celular só: nada sai do aparelho, e some ao recarregar. */
export function arquivosNaMemoria(): ArquivosDoCanal {
  const memoria = comMemoria(async () => undefined);
  let guardados = 0;
  return {
    abrir: memoria.abrir,
    async enviar(conteudo) {
      if (conteudo.size === 0 || conteudo.size > MAX_ARQUIVO_BYTES) return undefined;
      if (guardados >= MAX_ARQUIVOS_SESSAO) return undefined;
      guardados += 1;
      const id = novoIdEvento();
      memoria.lembrar(id, conteudo);
      return id;
    },
  };
}
