import { novoIdEvento } from "./nucleo";

/**
 * ÁUDIO E FOTO da conversa, e as fotos do site, do lado do aparelho. Vão por
 * rota própria: o evento leva só o id, e o conteúdo nunca encosta no documento
 * da sessão.
 */

export const MAX_ARQUIVO_BYTES = 200 * 1024;
export const MAX_ARQUIVOS_SESSAO = 20;
/** A área do dono tem conta própria: trocar fotos não deixa a conversa sem anexo. */
export const MAX_FOTOS_SITE = 12;
/** Sem resposta neste tempo, a rede caiu no meio: tenta de novo. */
const TEMPO_DE_ENVIO_MS = 20_000;

/** Para onde o arquivo vai: a conversa (de sempre) ou o próprio site. */
export type DestinoDoArquivo = "conversa" | "site";

export interface ArquivosDoCanal {
  /** Sobe e devolve o id, ou `undefined` se não deu (sem sinal, recusado). */
  enviar(conteudo: Blob, para?: DestinoDoArquivo): Promise<string | undefined>;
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
  // O id nasce aqui e é do conteúdo: reenviar depois de uma resposta perdida,
  // agora ou quando a rede voltar, não duplica.
  const ids = new WeakMap<Blob, string>();
  return {
    abrir: memoria.abrir,
    async enviar(conteudo, para = "conversa") {
      if (conteudo.size === 0 || conteudo.size > MAX_ARQUIVO_BYTES) return undefined;
      const id = ids.get(conteudo) ?? novoIdEvento();
      ids.set(conteudo, id);
      for (let tentativa = 0; tentativa < 2; tentativa += 1) {
        try {
          const res = await buscar(`${rota}?id=${id}${para === "site" ? "&para=site" : ""}`, {
            method: "POST",
            signal: AbortSignal.timeout(TEMPO_DE_ENVIO_MS),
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

type Guarda = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const emTexto = (conteudo: Blob) =>
  new Promise<string>((ok, erro) => {
    const leitor = new FileReader();
    leitor.onload = () => ok(String(leitor.result));
    leitor.onerror = () => erro(leitor.error);
    leitor.readAsDataURL(conteudo);
  });

/**
 * Um celular só: nada sai do aparelho. O que é da conversa some ao recarregar;
 * a foto do site fica com a aba (`guarda`), porque a página recarregada tem de
 * continuar como o dono deixou.
 */
export function arquivosNaMemoria(guarda?: { onde: Guarda | undefined; chave: string }): ArquivosDoCanal {
  const lugar = (id: string) => `${guarda?.chave}:${id}`;
  const memoria = comMemoria(async (id) => {
    const texto = guarda?.onde?.getItem(lugar(id));
    return texto ? (await fetch(texto)).blob() : undefined;
  });
  let guardados = 0;
  const doSite: string[] = [];
  return {
    abrir: memoria.abrir,
    async enviar(conteudo, para = "conversa") {
      if (conteudo.size === 0 || conteudo.size > MAX_ARQUIVO_BYTES) return undefined;
      if (para === "conversa" && guardados >= MAX_ARQUIVOS_SESSAO) return undefined;
      const id = novoIdEvento();
      memoria.lembrar(id, conteudo);
      if (para === "conversa") {
        guardados += 1;
        return id;
      }
      try {
        const texto = await emTexto(conteudo);
        doSite.push(id);
        // Só as últimas: o espaço da aba é curto, e a que saiu do site não volta.
        while (doSite.length > MAX_FOTOS_SITE) guarda?.onde?.removeItem(lugar(doSite.shift()!));
        guarda?.onde?.setItem(lugar(id), texto);
      } catch {
        // Sem espaço ou bloqueado: vale enquanto a aba não recarregar.
      }
      return id;
    },
  };
}
