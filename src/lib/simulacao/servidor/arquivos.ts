import type { AppDb } from "@/lib/firestore-like";

import { MAX_ARQUIVO_BYTES, MAX_ARQUIVOS_SESSAO } from "../arquivos";
import {
  acessar,
  APRESENTACOES_COLLECTION,
  asApresentacao,
  encerrada,
  papelDe,
} from "./repo";
import { ARQUIVOS_COLLECTION, idDoArquivo } from "./limpeza";
import { idDoSegredo } from "./segredo";

/**
 * Áudio e foto da conversa: um documento por arquivo, fora do da sessão (o
 * diário de eventos é lido a cada 1,5 s e não pode engordar). Sem endereço
 * público: só se lê com o segredo da sessão. Morrem com ela.
 */
const ID_ARQUIVO = /^[a-z0-9]{12,40}$/;

const comeca = (b: Uint8Array, ...bytes: number[]) => bytes.every((v, i) => b[i] === v);
const texto = (b: Uint8Array, de: number, ate: number) => String.fromCharCode(...b.subarray(de, ate));

/**
 * O que o arquivo É, pelos primeiros bytes: o tipo que o aparelho declara não
 * vale nada. Fora destes seis, recusado.
 */
export function tipoDoConteudo(b: Uint8Array): { tipo: "foto" | "audio"; mime: string } | undefined {
  if (comeca(b, 0xff, 0xd8, 0xff)) return { tipo: "foto", mime: "image/jpeg" };
  if (comeca(b, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { tipo: "foto", mime: "image/png" };
  if (texto(b, 0, 4) === "RIFF" && texto(b, 8, 12) === "WEBP") return { tipo: "foto", mime: "image/webp" };
  if (comeca(b, 0x1a, 0x45, 0xdf, 0xa3)) return { tipo: "audio", mime: "audio/webm" };
  if (texto(b, 0, 4) === "OggS") return { tipo: "audio", mime: "audio/ogg" };
  // `ftyp` também abre HEIC e vídeo; o que o gravador do aparelho produz é MP4.
  if (texto(b, 4, 8) === "ftyp" && /^(isom|iso[2-9]|mp4[12]|M4A |M4B |dash|avc1)$/.test(texto(b, 8, 12))) {
    return { tipo: "audio", mime: "audio/mp4" };
  }
  return undefined;
}

export type ResultadoArquivo = "ok" | "nao_encontrada" | "encerrada" | "grande" | "formato" | "limite";

export async function guardarArquivo(
  db: AppDb,
  segredo: unknown,
  id: string,
  conteudo: Uint8Array,
  agora: number = Date.now(),
): Promise<ResultadoArquivo> {
  const sessao = idDoSegredo(segredo);
  if (!sessao) return "nao_encontrada";
  if (conteudo.byteLength > MAX_ARQUIVO_BYTES) return "grande";
  const formato = tipoDoConteudo(conteudo);
  const ref = db.collection(APRESENTACOES_COLLECTION).doc(sessao);
  return db.runTransaction(async (tx) => {
    const apresentacao = asApresentacao((await tx.get(ref)).data());
    const papel = papelDe(apresentacao, segredo as string);
    if (!apresentacao || !papel) return "nao_encontrada";
    if (encerrada(apresentacao, agora)) return "encerrada";
    if (!formato || !ID_ARQUIVO.test(id)) return "formato";
    const arquivos = apresentacao.arquivos ?? [];
    if (arquivos.some((a) => a.id === id)) return "ok";
    if (arquivos.length >= MAX_ARQUIVOS_SESSAO) return "limite";
    tx.set(db.collection(ARQUIVOS_COLLECTION).doc(idDoArquivo(sessao, id)), {
      sessao,
      mime: formato.mime,
      conteudo: Buffer.from(conteudo).toString("base64"),
      expiraEm: apresentacao.estado.expiraEm,
    });
    tx.set(ref, { arquivos: [...arquivos, { id, papel, tipo: formato.tipo }] }, { merge: true });
    return "ok";
  });
}

export async function lerArquivo(
  db: AppDb,
  segredo: unknown,
  id: string,
  agora: number = Date.now(),
): Promise<{ mime: string; conteudo: Buffer } | undefined> {
  const acesso = await acessar(db, segredo);
  if (!acesso || encerrada(acesso.apresentacao, agora)) return undefined;
  if (!acesso.apresentacao.arquivos?.some((a) => a.id === id)) return undefined;
  const dados = (
    await db.collection(ARQUIVOS_COLLECTION).doc(idDoArquivo(acesso.apresentacao.id, id)).get()
  ).data();
  if (!dados) return undefined;
  return { mime: String(dados.mime), conteudo: Buffer.from(String(dados.conteudo), "base64") };
}
