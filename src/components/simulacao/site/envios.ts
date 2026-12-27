"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import type { DestinoDoArquivo } from "@/lib/simulacao/arquivos";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

/**
 * AS FOTOS A CAMINHO. Ficam fora da tela: o dono confirma, a foto já aparece
 * na grade dele, e ele pode trocar de aba enquanto ela sobe. Sem sinal, ela
 * espera e vai sozinha quando voltar. Dois envios seguidos para o mesmo
 * espaço: vale o último, chegue na ordem que chegar.
 */
export interface Envio {
  /** "foto:hero", "novo:1": um por lugar. */
  chave: string;
  /** Endereço local, para mostrar antes de chegar. */
  url: string;
  situacao: "enviando" | "falhou" | "semSinal";
  /** Do que se trata, quando não há um espaço que o diga. */
  rotulo?: string;
}

interface Trabalho extends Envio {
  conteudos: readonly Blob[];
  para: DestinoDoArquivo;
  /** Recebe os ids e manda o evento; `false` se a sessão recusou. */
  concluir(ids: string[]): Promise<boolean>;
}

const NENHUM: readonly Envio[] = [];

class Envios {
  private fila: readonly Trabalho[] = NENHUM as readonly Trabalho[];
  private readonly ouvintes = new Set<() => void>();

  constructor(private readonly canal: CanalSimulacao) {}

  ler = (): readonly Envio[] => this.fila;
  assinar = (ouvinte: () => void) => {
    this.ouvintes.add(ouvinte);
    return () => void this.ouvintes.delete(ouvinte);
  };

  mandar(
    chave: string,
    conteudos: readonly Blob[],
    concluir: Trabalho["concluir"],
    { rotulo, para = "site" }: { rotulo?: string; para?: DestinoDoArquivo } = {},
  ): void {
    const url = URL.createObjectURL(conteudos[0]);
    this.trocar(chave, { chave, url, situacao: "enviando", conteudos, concluir, rotulo, para });
    void this.subir(chave);
  }

  deNovo = (chave: string): void => {
    const trabalho = this.fila.find((t) => t.chave === chave);
    if (!trabalho || trabalho.situacao === "enviando") return;
    this.trocar(chave, { ...trabalho, situacao: "enviando" });
    void this.subir(chave);
  };

  desistir = (chave: string): void => this.trocar(chave);

  voltouSinal = (): void => this.fila.forEach(({ chave }) => this.deNovo(chave));

  private async subir(chave: string): Promise<void> {
    const trabalho = this.fila.find((t) => t.chave === chave)!;
    const vale = () => this.fila.includes(trabalho);
    const ids = await Promise.all(trabalho.conteudos.map((c) => this.canal.arquivos.enviar(c, trabalho.para)));
    // Outra foto tomou o lugar desta enquanto ela subia.
    if (!vale()) return;
    if (ids.every((id) => id !== undefined) && (await trabalho.concluir(ids as string[]))) {
      if (vale()) this.trocar(chave);
      return;
    }
    if (vale()) this.trocar(chave, { ...trabalho, situacao: navigator.onLine === false ? "semSinal" : "falhou" });
  }

  private trocar(chave: string, novo?: Trabalho): void {
    this.fila = [...this.fila.filter((t) => t.chave !== chave), ...(novo ? [novo] : [])];
    this.ouvintes.forEach((o) => o());
  }
}

const doCanal = new WeakMap<CanalSimulacao, Envios>();

export function useEnvios(canal: CanalSimulacao) {
  let envios = doCanal.get(canal);
  if (!envios) doCanal.set(canal, (envios = new Envios(canal)));
  const { ler, assinar, voltouSinal } = envios;
  const lista = useSyncExternalStore(assinar, ler, () => NENHUM);
  useEffect(() => {
    // Voltou à aba com o sinal já de volta: o evento passou sem ninguém ouvir.
    if (navigator.onLine !== false) ler().forEach((e) => e.situacao === "semSinal" && voltouSinal());
    window.addEventListener("online", voltouSinal);
    return () => window.removeEventListener("online", voltouSinal);
  }, [ler, voltouSinal]);
  return { lista, envios };
}

/** Endereço local de um arquivo da sessão, para mostrar no painel. */
export function useArquivo(canal: CanalSimulacao, id: string | undefined): string | undefined {
  const [aberto, setAberto] = useState<{ id: string; url?: string }>();
  useEffect(() => {
    if (!id) return;
    let vale = true;
    void canal.arquivos.abrir(id).then((url) => vale && setAberto({ id, url }));
    return () => {
      vale = false;
    };
  }, [canal, id]);
  return id && aberto?.id === id ? aberto.url : undefined;
}
