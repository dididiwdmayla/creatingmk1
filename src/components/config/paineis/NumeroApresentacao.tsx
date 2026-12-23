"use client";

import { useEffect, useRef, useState } from "react";

import { SkeletonRows } from "@/components/Skeleton";
import { PainelColapsavel, usePainelAberto } from "@/components/config/PainelColapsavel";
import { INPUT_CLS, mensagemErroFila } from "@/components/config/comum";
import { api } from "@/lib/api-client";
import type { UsuarioPublico } from "@/lib/usuarios/types";

/** Chave da persistência deste painel — ver `PainelColapsavel`. */
export const PAINEL_APRESENTACAO = "numero-apresentacao";

/**
 * O WhatsApp Business que responde nas apresentações, um por integrante: é
 * para ele que os botões do site apontam em "WhatsApp de verdade". Busca só
 * na primeira abertura, como as cotas e as metas.
 */
export function NumeroApresentacaoSection() {
  const aberto = usePainelAberto(PAINEL_APRESENTACAO);
  const [usuarios, setUsuarios] = useState<UsuarioPublico[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState<string | null>(null);
  const jaBuscou = useRef(false);

  useEffect(() => {
    if (!aberto || jaBuscou.current) return;
    jaBuscou.current = true;
    api
      .listUsuarios()
      .then(({ usuarios: lista }) => setUsuarios(lista.filter((u) => u.ativo)))
      .catch((e) => setErro(mensagemErroFila(e, "Falha ao carregar os usuários")));
  }, [aberto]);

  async function salvar(id: string, numero: string) {
    setErro(null);
    setSalvo(null);
    try {
      const { usuario } = await api.patchUsuario(id, { numeroApresentacao: numero });
      setUsuarios((atual) => atual?.map((u) => (u.id === id ? usuario : u)) ?? null);
      setSalvo(id);
    } catch (e) {
      setErro(mensagemErroFila(e, "Falha ao salvar o número"));
    }
  }

  const comNumero = usuarios?.filter((u) => u.numeroApresentacao).length;
  return (
    <PainelColapsavel
      id={PAINEL_APRESENTACAO}
      titulo="WhatsApp das apresentações"
      resumo={comNumero === undefined ? undefined : comNumero ? `${comNumero} com número` : "nenhum número"}
    >
      <p className="mt-1 text-xs text-ink-muted">
        O número do WhatsApp Business que está no celular com o MacroDroid, com DDI e DDD. Na tela
        Apresentar, a opção &ldquo;WhatsApp de verdade&rdquo; manda o cliente para ele. Vazio, a opção
        fica desligada.
      </p>
      <div className="mt-3 flex flex-col gap-3">
        {!usuarios && !erro && <SkeletonRows count={2} className="h-16 rounded border border-line" />}
        {usuarios?.map((u) => (
          <label key={u.id} className="flex flex-col gap-1">
            <span className="text-xs text-ink-secondary">
              {u.nome}
              {salvo === u.id && <span role="status"> · salvo</span>}
            </span>
            <input
              type="tel"
              inputMode="tel"
              autoComplete="off"
              placeholder="55 16 99999-0000"
              defaultValue={u.numeroApresentacao ?? ""}
              onBlur={(e) => {
                const numero = e.target.value.replace(/\D/g, "");
                if (numero !== (u.numeroApresentacao ?? "")) void salvar(u.id, numero);
              }}
              className={`${INPUT_CLS} min-h-11`}
            />
          </label>
        ))}
      </div>
      {erro && (
        <p role="alert" className="mt-2 text-sm text-critical">
          {erro}
        </p>
      )}
    </PainelColapsavel>
  );
}
