import { describe, expect, it, vi } from "vitest";

import { getSkin } from "@/lib/demos/registry";
import type { DemoData } from "@/lib/demos/types";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { arquivosDaRota, arquivosNaMemoria } from "../arquivos";
import { montarConfigSessao } from "../config";
import { mudouAlgo } from "../modulos/site";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { assinaturaDaPagina, fotosNaPagina } from "../site";
import type { EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, CONVERSA, evento } from "./apoio";

/** A foto do dono: o que o evento guarda, quem pode, e a conta dos arquivos. */

const ID = "foto00000001";
const OUTRO = "foto00000002";

function abrir(skinId: string): { estado: EstadoApresentacao; data: DemoData } {
  const skin = getSkin(skinId)!;
  const data = exemploDaSkin(skin, skin.themeDefault.id);
  const config = montarConfigSessao({
    nicho: skin.nicho,
    skinId,
    variante: skin.themeDefault.id,
    data,
    idioma: "pt-BR",
    moeda: "BRL",
    offsetMin: -180,
    generico: "Atendimento",
    cliente: "Cliente teste",
    palavras: CONVERSA.palavras,
    negocio: "Casa",
    semPreco: skin.semPreco,
    restrito: !!skin.regrasTexto?.length,
  });
  return { estado: iniciarEstado(config, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" }), data };
}
const s = (tipo: string, dados: Record<string, unknown>, autor: PapelApresentacao = "painel") => evento(autor, tipo, dados, { modulo: "site" });
const depois = (estado: EstadoApresentacao, ...eventos: ReturnType<typeof evento>[]) =>
  eventos.reduce((atual, e) => {
    const r = aplicarEvento(atual, e);
    if (!r.ok) throw new Error(`${e.tipo}: ${r.motivo}`);
    return r.estado;
  }, estado);

describe("trocar foto", () => {
  const { estado } = abrir("barbearia2-sul");

  it("guarda só o espaço e o id; a página não se refaz por isso", () => {
    const e = depois(estado, s("foto", { slot: "galeria-2", arquivo: ID }));
    expect(e.modulos.site).toEqual({ itens: {}, fotos: { "galeria-2": ID } });
    expect(assinaturaDaPagina(e.modulos.site)).toBe("");
    expect(fotosNaPagina(e.config.site!, e.modulos.site!, {})).toEqual([{ slot: "galeria-2", arquivo: ID }]);
  });

  it("trocar de novo substitui, e sem arquivo volta à original", () => {
    const e = depois(estado, s("foto", { slot: "hero", arquivo: ID }), s("foto", { slot: "hero", arquivo: OUTRO }));
    expect(e.modulos.site!.fotos).toEqual({ hero: OUTRO });
    const volta = depois(e, s("foto", { slot: "hero" }));
    expect(volta.modulos.site).toEqual(estado.modulos.site);
    expect(mudouAlgo(volta.modulos.site!)).toBe(false);
  });

  it("desfazer tudo leva as fotos", () => {
    const e = depois(estado, s("foto", { slot: "hero", arquivo: ID }), s("desfazer", {}));
    expect(e.modulos.site).toEqual(estado.modulos.site);
  });

  it.each([
    ["espaço que não é dele", { slot: "mapa", arquivo: ID }],
    ["endereço no lugar do id", { slot: "hero", arquivo: "https://exemplo.com/x.jpg" }],
    ["campo a mais", { slot: "hero", arquivo: ID, url: "x" }],
    ["sem espaço", { arquivo: ID }],
  ])("recusa %s", (_, dados) => {
    expect(aplicarEvento(estado, s("foto", dados))).toMatchObject({ ok: false });
  });

  it("o cliente não troca foto", () => {
    expect(aplicarEvento(estado, s("foto", { slot: "hero", arquivo: ID }, "cliente")).ok).toBe(false);
  });

  it("onde a skin não deixa, não há foto nenhuma", () => {
    const { estado: semFotos } = abrir("lancheria-2");
    expect(semFotos.config.site!.fotos).toBeUndefined();
    expect(aplicarEvento(semFotos, s("foto", { slot: "hero", arquivo: ID })).ok).toBe(false);
  });
});

describe("os arquivos", () => {
  const foto = () => new Blob([new Uint8Array(10)], { type: "image/jpeg" });

  it("reenviar o mesmo conteúdo usa o mesmo id", async () => {
    const pedidos: string[] = [];
    let cai = true;
    const buscar = vi.fn(async (url: string) => {
      pedidos.push(String(url));
      if (cai) throw new TypeError("rede");
      return new Response("{}");
    });
    const canal = arquivosDaRota({ segredo: "s", rota: "/a", buscar: buscar as unknown as typeof fetch });
    const conteudo = foto();
    expect(await canal.enviar(conteudo, "site")).toBeUndefined();
    cai = false;
    const id = await canal.enviar(conteudo, "site");
    expect(new Set(pedidos).size).toBe(1);
    expect(pedidos[0]).toBe(`/a?id=${id}&para=site`);
  });

  it("num celular só, a foto do site fica guardada com a aba, e só as 12 últimas", async () => {
    const guarda = new Map<string, string>();
    const onde = {
      getItem: (k: string) => guarda.get(k) ?? null,
      setItem: (k: string, v: string) => void guarda.set(k, v),
      removeItem: (k: string) => void guarda.delete(k),
    };
    vi.stubGlobal(
      "FileReader",
      class {
        result = "";
        onload?: () => void;
        readAsDataURL() {
          this.result = "data:image/jpeg;base64,AAAA";
          this.onload?.();
        }
      },
    );
    try {
      const canal = arquivosNaMemoria({ onde, chave: "k" });
      const ids: string[] = [];
      for (let i = 0; i < 14; i += 1) ids.push((await canal.enviar(foto(), "site"))!);
      expect([...guarda.keys()]).toEqual(ids.slice(-12).map((id) => `k:${id}`));
      // A conversa não deixa nada no aparelho.
      await canal.enviar(foto());
      expect(guarda.size).toBe(12);
      const outraAba = arquivosNaMemoria({ onde, chave: "k" });
      expect(await outraAba.abrir(ids[13])).toMatch(/^blob:/);
      expect(await outraAba.abrir(ids[0])).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
