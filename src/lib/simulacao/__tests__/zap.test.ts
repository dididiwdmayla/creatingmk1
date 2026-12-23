import { describe, expect, it } from "vitest";

import { falasDe, FALAS_POR_RAIZ } from "../falas";
import { aplicarEvento } from "../nucleo";
import { responderNaSessao } from "../servidor/zap";
import type { EstadoApresentacao } from "../tipos";
import { codigoNaMensagem, linkDaApresentacao, mensagemComCodigo, semCodigo, situacaoDoZap } from "../zap";
import { AGORA, evento, sessaoCompleta } from "./apoio";

const ZAP = { numero: "5516999990000", codigo: "7K2P" };
const sessao = (): EstadoApresentacao => ({ ...sessaoCompleta(), zap: ZAP });

describe("código", () => {
  it("vai no fim da mensagem do botão e volta inteiro, em todas as línguas", () => {
    for (const raiz of Object.keys(FALAS_POR_RAIZ)) {
      for (const pronta of ["", "Olá! Quero *Corte + barba* (R$ 70)"]) {
        const mensagem = mensagemComCodigo(pronta, "7K2P", raiz);
        expect(codigoNaMensagem(mensagem)).toBe("7K2P");
        expect(semCodigo(mensagem)).toBe(pronta || falasDe(raiz).zap.mensagem);
      }
    }
  });

  it("sobrevive a quem mexe na mensagem, e não vê código onde não há", () => {
    expect(codigoNaMensagem("oi (cod 7k2p) tudo bem?")).toBe("7K2P");
    expect(codigoNaMensagem("(cód. AAAA) (cód. 7K2P)")).toBe("7K2P");
    for (const t of ["oi", "7K2P", "(7K2P)", "cód. 7K2P", "Corte (promo)", "(cód. 7K2PX)", "(cód. 0O1I)"]) {
      expect(codigoNaMensagem(t)).toBeUndefined();
    }
  });

  it("o link é sempre o número da apresentação", () => {
    const url = new URL(linkDaApresentacao(ZAP, "Quero cortar", "pt-BR"));
    expect(url.origin + url.pathname).toBe("https://wa.me/5516999990000");
    expect(url.searchParams.get("text")).toBe("Quero cortar (cód. 7K2P)");
  });
});

describe("situação no painel", () => {
  const abrir = (em: number) => {
    const r = aplicarEvento(sessao(), evento("cliente", "zapAberto", {}, { modulo: "conversa", em }));
    if (!r.ok) throw new Error(r.motivo);
    return r.estado;
  };

  it("do botão à resposta: espera, avisa quando demora e cala quando chega", () => {
    expect(situacaoDoZap(sessaoCompleta(), AGORA)).toBeUndefined();
    expect(situacaoDoZap(sessao(), AGORA)).toBe("esperando");
    const aberto = abrir(AGORA);
    expect(situacaoDoZap(aberto, AGORA + 5_000)).toBe("abriu");
    expect(situacaoDoZap(aberto, AGORA + 20_000)).toBe("naoChegou");
    const chegou = responderNaSessao(aberto, { id: "chegou000001", texto: "onde fica?" }, AGORA + 21_000);
    expect(chegou.responder).toBeTruthy();
    expect(situacaoDoZap(chegou.estado, AGORA + 60_000)).toBeUndefined();
  });

  it("mensagem parada sem resposta: plano B em 6 segundos", () => {
    const base = responderNaSessao(sessao(), { id: "chegou000001", texto: "oi" }, AGORA).estado;
    const conversa = base.modulos.conversa!;
    const parada = {
      ...base,
      modulos: { ...base.modulos, conversa: { ...conversa, mensagens: conversa.mensagens.slice(0, 1) } },
    };
    expect(situacaoDoZap(parada, AGORA + 5_900)).toBeUndefined();
    expect(situacaoDoZap(parada, AGORA + 6_000)).toBe("semResposta");
  });

  it("sem o modo ligado, o cliente não marca que abriu o aplicativo", () => {
    expect(aplicarEvento(sessaoCompleta(), evento("cliente", "zapAberto", {}, { modulo: "conversa" })).ok).toBe(false);
  });
});
