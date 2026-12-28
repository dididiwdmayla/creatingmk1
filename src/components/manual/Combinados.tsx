"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/Button";
import { TextoComLinks } from "@/components/mensagens/TextoComLinks";
import { ApiError, api } from "@/lib/api-client";

const semAssinatura = () => () => {};

/**
 * Os combinados, que só o admin edita, ali mesmo. Vazio, o bloco não existe
 * para a equipe; para o admin sobra o botão, senão ninguém poderia começar.
 */
export function Combinados({ texto, admin }: { texto: string; admin: boolean }) {
  const router = useRouter();
  const [rascunho, setRascunho] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const origem = useSyncExternalStore(
    semAssinatura,
    () => window.location.origin,
    () => "",
  );

  async function salvar() {
    if (rascunho === null) return;
    setSalvando(true);
    setErro(null);
    try {
      await api.salvarCombinados(rascunho);
      setRascunho(null);
      // O índice e o texto copiado também mudam, e os dois vêm do servidor.
      router.refresh();
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Falha de rede. Verifique sua conexão.");
    } finally {
      setSalvando(false);
    }
  }

  if (rascunho !== null) {
    return (
      <div className="mt-3 flex flex-col gap-2">
        <label htmlFor="combinados-texto" className="text-sm text-ink-secondary">
          Escreva uma regra por linha. Para apagar o bloco, deixe em branco e salve.
        </label>
        <textarea
          id="combinados-texto"
          value={rascunho}
          onChange={(event) => setRascunho(event.target.value)}
          rows={10}
          autoFocus
          className="w-full rounded border border-line bg-surface-2 px-3 py-2 text-base text-foreground outline-none focus:border-accent"
        />
        {erro && (
          <p role="alert" className="text-sm text-critical">
            {erro}
          </p>
        )}
        <div className="flex gap-2">
          <Button className="min-h-11" loading={salvando} onClick={salvar}>
            Salvar combinados
          </Button>
          <Button
            variant="ghost"
            className="min-h-11"
            disabled={salvando}
            onClick={() => {
              setRascunho(null);
              setErro(null);
            }}
          >
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {texto && (
        <p className="mt-2 whitespace-pre-wrap break-words text-ink-secondary">
          <TextoComLinks texto={texto} origem={origem} />
        </p>
      )}
      {admin && (
        <Button variant="secondary" className="mt-3 min-h-11" onClick={() => setRascunho(texto)}>
          Editar combinados
        </Button>
      )}
    </>
  );
}
