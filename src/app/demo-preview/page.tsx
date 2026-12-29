"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";

import { agendaParaSkin, contatoDaPagina, CSS_SEM_ZAP, modoNaPublica } from "@/lib/demos/agendaNaPagina";
import type { ModoAgenda } from "@/lib/demos/agendaPor";
import { lerAncora, secaoAVista, voltarAncora, type Ancora } from "@/lib/demos/ancora";
import { resolverCamadaEfeito } from "@/lib/demos/efeitos/camada";
import { EfeitoCamada } from "@/lib/demos/efeitos/EfeitoCamada";
import { resolverEfeitoFundo } from "@/lib/demos/efeitos/registry";
import { fontesEscolhidas } from "@/lib/demos/fontes";
import {
  MSG_PREVIEW,
  MSG_PRONTO,
  MSG_RECORTES,
  MSG_SECAO,
  MSG_SLOT,
  SO_TRES,
  type RecorteDaPrevia,
  type ModoPrevia,
} from "@/lib/demos/mensagensPrevia";
import { getSkin } from "@/lib/demos/registry";
import type { DemoData, SkinProps, TemaPatch, Theme } from "@/lib/demos/types";
import type { Lead } from "@/lib/leads/types";
import type { SimulacaoDemo } from "@/lib/simulacao/tipos";
import { agendaDaPagina, comAgendaAVista } from "../demo/publica";
import { demoCoreFontsClassName, resolveExtraFontClassNames } from "../demo/fonts";
import { BotaoWhatsapp } from "@/components/demos/BotaoWhatsapp";
import { FocoDasFotos } from "@/components/demos/FocoDasFotos";

/**
 * Preview AO VIVO do editor de demos — carregada num iframe por
 * /leads/[id]/demo/editar. Não lê nada do banco: o editor manda o estado
 * completo (skinId + DemoData + Theme já montados) por postMessage a cada
 * mudança, e esta página só renderiza a skin. Rota protegida por senha
 * como o resto do app (só /demo/{leadId} é pública).
 *
 * No caminho contrário, clique em qualquer elemento com data-demo-slot
 * (os slots que a skin marca) devolve o caminho do slot ao editor — que
 * abre e foca o campo correspondente do painel.
 *
 * O que este preview DELIBERADAMENTE não monta é o `BarraNavegador` (a
 * cor da barra acompanhando a seção — ver lib/demos/barra): a barra do
 * navegador obedece ao documento de CIMA, e esta página é um iframe.
 * Montá-lo aqui escreveria numa meta tag que nenhum navegador lê,
 * gastando um listener de scroll por quadro pra nada — e, pior, daria a
 * impressão de que o preview mostra a barra. Quem mostra a cor escolhida
 * é a AMOSTRA no painel do editor (`BarraCorControl` em paineis.tsx).
 */

interface PreviewState {
  skinId: string;
  data: DemoData;
  theme: Theme;
  tema?: TemaPatch;
  idioma?: string;
  moeda?: string;
  /** Fontes que só algum formato da composição pede (ver lib/demos/visual.ts). */
  fontesExtras?: string[];
  /** Como o cliente agenda: muda que botões aparecem. */
  agendaPor?: ModoAgenda;
  /** De onde saem os horários à vista na página. */
  simulacao?: SimulacaoDemo;
  horarios?: Lead["horarios"];
  /** Ver `ModoPrevia`. Ausente = edição. */
  modo?: ModoPrevia;
  /** Seção com contorno, no modo sorteio. */
  secaoMarcada?: string;
}

/** As caixas em que a foto sai na página, uma por proporção (ver PontoPrincipal no editor). */
function recortesDaFoto(src: string): RecorteDaPrevia[] {
  const vistas = new Set<string>();
  return [...document.querySelectorAll("img")].flatMap((img) => {
    if (img.getAttribute("src") !== src) return [];
    const largura = Math.round(img.offsetWidth);
    const altura = Math.round(img.offsetHeight);
    if (largura < 24 || altura < 24) return [];
    // O círculo costuma ser do quadro, não da foto.
    const quadro = [img, img.parentElement, img.parentElement?.parentElement].find(
      (el) => el && getComputedStyle(el).borderTopLeftRadius !== "0px" && Math.abs(el.offsetWidth - largura) < 12,
    );
    const px = quadro ? parseFloat(getComputedStyle(quadro).borderTopLeftRadius) : 0;
    const redondo = quadro && (getComputedStyle(quadro).borderTopLeftRadius.includes("%") ? px >= 50 : px >= Math.min(largura, altura) / 2);
    const chave = `${(largura / altura).toFixed(1)}${redondo ? "o" : ""}`;
    if (vistas.has(chave)) return [];
    vistas.add(chave);
    return [{ largura, altura, raio: redondo ? "50%" : "0", posicao: getComputedStyle(img).objectPosition }];
  });
}

export default function DemoPreviewPage() {
  const [estado, setEstado] = useState<PreviewState | null>(null);
  const skin = getSkin(estado?.skinId);
  const [extraFontClassName, setExtraFontClassName] = useState("");
  const [varianteFontClassName, setVarianteFontClassName] = useState("");
  // Só para o PRIMEIRO desenho: sem isso, a skin pinta com a fonte core (ou
  // nenhuma, se a var ainda não existe) e troca de fonte assim que o import
  // dinâmico da fonte escolhida resolve — reflow de texto depois do
  // primeiro desenho, o defeito que este estado existe para evitar. Trocas
  // de fonte já em edição (o usuário mexendo na aba Tema) não passam por
  // aqui de novo: `jaMostrou` já travou em true e o preview segue ao vivo.
  const [jaMostrou, setJaMostrou] = useState(false);
  // Componente pesado da skin ativa — carregado sob demanda (ver o
  // comentário de SkinDefinition.componente em lib/demos/types.ts), nunca
  // no import estático do registro. Guarda o id junto: troca de skin (não
  // de tema/variante, que reaproveita o mesmo componente) refaz o import;
  // enquanto ele não resolve, o preview continua mostrando "Carregando…" —
  // em vez de piscar a skin ANTERIOR sob o estado NOVO.
  const [componenteCarregado, setComponenteCarregado] = useState<{
    skinId: string;
    Componente: ComponentType<SkinProps>;
  } | null>(null);

  useEffect(() => {
    const skinId = estado?.skinId;
    if (!skinId) return;
    let ignorar = false;
    getSkin(skinId)
      ?.componente()
      .then((Componente) => {
        if (!ignorar) setComponenteCarregado({ skinId, Componente });
      });
    return () => {
      ignorar = true;
    };
  }, [estado?.skinId]);

  // Trocar a composição muda a altura e a ordem do que está acima: a seção que
  // estava no meio da tela continua no meio da tela.
  const ancoraRef = useRef<Ancora | undefined>(undefined);
  const arranjo = JSON.stringify([estado?.theme.composicao, estado?.data.ordemSecoes]);
  useLayoutEffect(() => {
    voltarAncora(ancoraRef.current);
  }, [arranjo]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as { tipo?: string; src?: string } & Partial<PreviewState>;
      if (msg?.tipo === MSG_RECORTES && msg.src) {
        const { src } = msg;
        window.parent.postMessage({ tipo: MSG_RECORTES, src, recortes: recortesDaFoto(src) }, window.location.origin);
        return;
      }
      if (msg?.tipo === MSG_PREVIEW && msg.skinId && msg.data && msg.theme) {
        ancoraRef.current = lerAncora();
        setEstado({
          skinId: msg.skinId,
          data: msg.data,
          theme: msg.theme,
          tema: msg.tema,
          idioma: msg.idioma,
          moeda: msg.moeda,
          fontesExtras: msg.fontesExtras,
          agendaPor: msg.agendaPor,
          simulacao: msg.simulacao,
          horarios: msg.horarios,
          modo: msg.modo,
          secaoMarcada: msg.secaoMarcada,
        });
      }
    }
    window.addEventListener("message", onMessage);
    // Avisa o editor que o iframe está pronto para receber o estado.
    window.parent.postMessage({ tipo: MSG_PRONTO }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Import dinâmico só das fontes escolhidas no editor — o resto da lista
  // curada nunca chega a ser buscado neste preview. Quais são elas sai de
  // `fontesEscolhidas`, a mesma lista da rota pública (inclui a fonte do
  // TÍTULO HERO, que é uma escolha independente das outras duas).
  // Desestruturado em ids: o efeito depende dos VALORES, não do objeto
  // `tema` — que chega novo a cada tecla digitada no editor.
  const [fonteDisplay, fonteCorpo, fonteHero] = fontesEscolhidas(estado?.tema);
  // Fonte DEFAULT da variante (ver SkinDefinition.fontesVariante) — mesma
  // cadeia da rota pública, resolvida junto com as fontes escolhidas para
  // não haver DOIS reflows separados no primeiro desenho.
  const varianteId = estado?.theme.id;
  // Em texto, para o efeito depender do VALOR: a lista chega nova a cada tecla.
  const fontesExtras = (estado?.fontesExtras ?? []).join();
  useEffect(() => {
    let ignore = false;
    Promise.all([
      resolveExtraFontClassNames([fonteDisplay, fonteCorpo, fonteHero]),
      skin?.fontesVariante
        ? skin.fontesVariante(varianteId, fontesExtras ? fontesExtras.split(",") : [])
        : Promise.resolve(""),
    ]).then(([classe, varianteClasse]) => {
      if (ignore) return;
      setExtraFontClassName(classe);
      setVarianteFontClassName(varianteClasse);
      setJaMostrou(true);
    });
    return () => {
      ignore = true;
    };
  }, [fonteDisplay, fonteCorpo, fonteHero, skin, varianteId, fontesExtras]);

  const modo = estado?.modo ?? "edicao";
  useEffect(() => {
    if (modo !== "sorteio") return;
    let ultima: string | undefined;
    let quadro = 0;
    const avisar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const secao = secaoAVista()?.dataset.dSecao;
        if (!secao || secao === ultima) return;
        ultima = secao;
        window.parent.postMessage({ tipo: MSG_SECAO, secao }, window.location.origin);
      });
    };
    avisar();
    window.addEventListener("scroll", avisar, { passive: true });
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", avisar);
    };
  }, [modo]);

  useEffect(() => {
    // Clique em slot → foca o campo no painel do editor. Capture para
    // vencer os links/CTAs da skin (no preview eles não devem navegar).
    function onClick(event: MouseEvent) {
      if (modo !== "edicao") {
        event.preventDefault();
        event.stopPropagation();
        const secao = (event.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-d-secao]")
          ?.dataset.dSecao;
        if (secao || modo === "leve")
          window.parent.postMessage({ tipo: MSG_SECAO, secao, toque: true }, window.location.origin);
        return;
      }
      const alvo = (event.target as HTMLElement | null)?.closest?.("[data-demo-slot]");
      if (!alvo && (event.target as HTMLElement | null)?.closest?.("[data-lancheria-app]")) return;
      event.preventDefault();
      if (!(alvo instanceof HTMLElement)) return;
      event.stopPropagation();
      window.parent.postMessage(
        { tipo: MSG_SLOT, slot: alvo.dataset.demoSlot },
        window.location.origin,
      );
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [modo]);

  if (
    !estado ||
    !skin ||
    !jaMostrou ||
    componenteCarregado?.skinId !== skin.id
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-ink-muted">Carregando prévia…</p>
      </div>
    );
  }

  const Skin = componenteCarregado.Componente;
  // Mesma resolução da rota pública (ver /demo/[leadId]/page.tsx) — o
  // preview fica fiel ao que será publicado, inclusive o efeito de fundo.
  const efeitoFundo = resolverEfeitoFundo(
    estado.theme.fundoEfeito,
    estado.tema?.fundoEfeitoIntensidade,
    skin.nicho,
  );
  // Mesma resolução da rota pública (ver /demo/[leadId]/page.tsx#loadDemo).
  const camada = resolverCamadaEfeito({
    paleta: estado.theme.paleta,
    efeitoId: efeitoFundo?.efeito.id,
    efeitoCores: estado.theme.efeitoCores,
    auraCores: estado.tema?.auraCores,
  });
  const marcas = contatoDaPagina(estado.data)
    ? agendaParaSkin(skin, estado.theme.id, modoNaPublica(estado.agendaPor))
    : undefined;
  // Os horários à vista saem da mesma conta da página publicada.
  const { agenda } = comAgendaAVista(
    skin,
    marcas,
    skin.agendaAVista
      ? agendaDaPagina(skin, marcas, {
          demo: { themeId: estado.theme.id, simulacao: estado.simulacao },
          lead: { horarios: estado.horarios },
          data: estado.data,
          theme: estado.theme,
          idioma: estado.idioma ?? "pt-BR",
          moeda: estado.moeda ?? "BRL",
          nome: estado.data.nome,
        })
      : undefined,
  );
  return (
    <div className={`${demoCoreFontsClassName} ${extraFontClassName} ${varianteFontClassName}`}>
      {/* Affordance de edição: qualquer slot clicável ganha contorno no hover. */}
      {modo === "edicao" && (
        <style>{`
        [data-demo-slot] { cursor: pointer; }
        [data-demo-slot]:hover {
          outline: 2px dashed color-mix(in srgb, ${estado.theme.paleta.destaque} 80%, transparent);
          outline-offset: 4px;
        }
      `}</style>
      )}
      {modo === "leve" && <style>{SO_TRES}</style>}
      {estado.secaoMarcada && (
        <style>{`[data-d-secao="${CSS.escape(estado.secaoMarcada)}"] {
          outline: 3px dashed ${estado.theme.paleta.destaque};
          outline-offset: -6px;
        }`}</style>
      )}
      <FocoDasFotos data={estado.data} />
      {agenda?.modo === "site" && <style>{CSS_SEM_ZAP}</style>}
      <Skin data={estado.data} theme={estado.theme} idioma={estado.idioma} moeda={estado.moeda} agenda={agenda} />
      {modo !== "leve" && (
        <BotaoWhatsapp
          skinId={skin.id}
          theme={estado.theme}
          whatsapp={estado.data.whatsapp}
          idioma={estado.idioma}
          agenda={agenda}
        />
      )}
      {efeitoFundo && modo !== "leve" && (
        <EfeitoCamada
          id={efeitoFundo.efeito.id}
          intensidade={efeitoFundo.intensidade}
          cores={camada.cores}
          coresCss={camada.coresCss}
          coresAnimacao={camada.coresAnimacao}
        />
      )}
    </div>
  );
}
