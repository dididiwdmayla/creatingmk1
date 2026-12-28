import { describe, expect, it } from "vitest";

import { impressaoDe, distancia, regrasFeridas, fatosDoComercio } from "@/lib/demos/composicao";
import { SKINS } from "@/lib/demos/registry";
import { exemploDaSkin } from "@/lib/demos/variantes";

import { montarConfigSessao } from "../config";
import { mudancasDoDono } from "../mudancas";
import { mudouAlgo } from "../modulos/site";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { assinaturaDaPagina, caraDe, lerAssinatura } from "../site";
import type { EstadoApresentacao, PapelApresentacao } from "../tipos";
import { composicaoDaCara, versoesDoSite } from "../versoes";
import { AGORA, CONVERSA, evento } from "./apoio";

/** "A cara do seu site": as três versões e o que acontece quando o dono toca. */

const COM = SKINS.filter((s) => s.composicao);

function cara(skin = COM[0], themeId = skin.themeDefault.id, id = "lead-1") {
  return versoesDoSite({
    id,
    skin,
    demo: { themeId, dados: {}, composicao: undefined },
    data: exemploDaSkin(skin, themeId),
    direcaoPadrao: "equilibrada",
  });
}

function sessao(skin = COM[0]): EstadoApresentacao {
  const variante = skin.themeDefault.id;
  const config = montarConfigSessao({
    nicho: skin.nicho,
    skinId: skin.id,
    variante,
    data: exemploDaSkin(skin, variante),
    idioma: "pt-BR",
    moeda: "BRL",
    offsetMin: -180,
    generico: "Atendimento",
    cliente: "Cliente teste",
    palavras: CONVERSA.palavras,
    negocio: "Casa",
    cara: cara(skin),
  });
  return iniciarEstado(config, { agora: AGORA, expiraEm: AGORA + 3_600_000, semente: "x" });
}
const tocar = (estado: EstadoApresentacao, dados: Record<string, unknown>, autor: PapelApresentacao = "painel") =>
  aplicarEvento(estado, evento(autor, "cara", dados, { modulo: "site" }));
function ok(estado: EstadoApresentacao, versao: number): EstadoApresentacao {
  const r = tocar(estado, { versao });
  if (!r.ok) throw new Error(r.motivo);
  return r.estado;
}

describe.each(COM.map((s) => [s.id, s] as const))("as três versões em %s", (_, skin) => {
  const decl = skin.composicao!;
  it.each(skin.themePresets.map((t) => t.id))("%s: diferentes entre si, dentro das regras e sempre as mesmas", (themeId) => {
    const { versoes } = cara(skin, themeId)!;
    expect(versoes).toHaveLength(3);
    expect(versoes[0].composicao, "a primeira é a demo como está").toBeUndefined();
    const [b, c] = versoes.slice(1).map((v) => v.composicao!);
    const data = exemploDaSkin(skin, themeId);
    const fatos = fatosDoComercio({ decl, secoes: skin.secoes, data, ordemAMao: false });
    for (const v of [b, c]) expect(regrasFeridas(decl, themeId, v, fatos)).toEqual([]);
    expect(b.formatos.hero).not.toBe(c.formatos.hero);
    expect(decl.original[themeId].hero).not.toBe(b.formatos.hero);
    expect(distancia(decl, impressaoDe(decl, themeId, b), impressaoDe(decl, themeId, c))).toBeGreaterThan(0.5);
    expect(cara(skin, themeId)).toEqual(cara(skin, themeId));
  });
});

describe("o toque do dono", () => {
  it("troca, volta e some ao desfazer; só o painel pode", () => {
    const inicio = sessao();
    const { cara: config } = inicio.config.site!;
    expect(tocar(inicio, { versao: 1 }, "cliente")).toMatchObject({ ok: false, motivo: "proibido" });
    for (const versao of [3, -1, "1", 0.5]) expect(tocar(inicio, { versao })).toMatchObject({ ok: false });

    const segunda = ok(inicio, 1);
    expect(composicaoDaCara(config, segunda.modulos.site)).toEqual(config!.versoes[1].composicao);
    expect(mudouAlgo(segunda.modulos.site!)).toBe(true);
    const [linha] = mudancasDoDono(segunda);
    expect(linha).toMatchObject({ texto: "A cara do seu site: Versão 2", voltar: { tipo: "cara", dados: { versao: 0 } } });

    const primeira = ok(ok(segunda, 2), 0);
    expect(composicaoDaCara(config, primeira.modulos.site)).toBeUndefined();
    expect(mudouAlgo(primeira.modulos.site!)).toBe(false);

    const tudo = aplicarEvento(segunda, evento("painel", "desfazer", {}, { modulo: "site" }));
    expect(tudo.ok && tudo.estado.modulos.site!.cara).toBeUndefined();
  });

  it("viaja na assinatura da página, e só número de versão que existe volta dela", () => {
    const { config, modulos } = ok(sessao(), 2);
    const texto = assinaturaDaPagina(modulos.site);
    expect(caraDe(texto)).toBe("2");
    expect(lerAssinatura(texto, config.site).cara).toBe(2);
    expect(lerAssinatura('[["=",7]]', config.site).cara).toBeUndefined();
    expect(caraDe(assinaturaDaPagina({ itens: { 0: { nome: '["=",1]' } } })), "nome de item não se passa por versão").toBe("0");
  });

  it("skin sem composição não tem o bloco", () => {
    const sem = SKINS.find((s) => !s.composicao)!;
    expect(versoesDoSite({ id: "x", skin: sem, demo: { themeId: sem.themeDefault.id, dados: {} }, data: sem.demoDataExemplo, direcaoPadrao: "equilibrada" })).toBeUndefined();
  });
});
