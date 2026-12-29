"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BotaoApresentar } from "@/components/apresentar/BotaoApresentar";
import { Button } from "@/components/Button";
import { CapturasSecao } from "@/components/capturas/CapturasSecao";
import { NIVEIS_IA, NIVEL_IA_PADRAO, nivelIaValido, type NivelIA } from "@/lib/ai/nivel";
import type { SugestaoDemo } from "@/lib/ai/sugestao";
import type { ConteudoTraduzivel } from "@/lib/ai/traducaoDemo";
import { ApiError, api } from "@/lib/api-client";
import type { AppConfig } from "@/lib/config";
import { ABAS_EDITOR, type AbaEditor } from "@/lib/demos/abasEditor";
import { EscolhaAgenda } from "@/components/demos/EscolhaAgenda";
import { avisoDeWhatsapp, faltaParaAgendar } from "@/lib/demos/agendaNaPagina";
import { MODO_AGENDA_PADRAO, type ModoAgenda } from "@/lib/demos/agendaPor";
import type { Composicao } from "@/lib/demos/composicao";
import { projecaoTraducaoDemo } from "@/lib/demos/custoTraducaoDemo";
import { demoUrlComToken } from "@/lib/demos/envio";
import { getFonte } from "@/lib/demos/fontes";
import { baseImagemSlot } from "@/lib/demos/imagens-modo";
import { comFoco } from "@/lib/demos/foto/foco";
import {
  MSG_PREVIEW,
  MSG_PRONTO,
  MSG_RECORTES,
  MSG_SECAO,
  MSG_SLOT,
  type RecorteDaPrevia,
} from "@/lib/demos/mensagensPrevia";
import { montarPatch } from "@/lib/demos/patch";
import { DEFAULT_SKIN, getSkin, getTheme } from "@/lib/demos/registry";
import { exemploDaSkin, temaCalibrado } from "@/lib/demos/variantes";
import { resolverVisual, seguirOrdem } from "@/lib/demos/visual";
import { aplicarSugestaoTexto } from "@/lib/demos/sugestaoTexto";
import { migrarTemaPatch } from "@/lib/demos/tema";
import { aplicarTraducaoDemo } from "@/lib/demos/traducaoTexto";
import {
  temTextoDeOutraVariante,
  trocarAgenda,
  trocarVariante,
  type MontagemDemo,
} from "@/lib/demos/trocaVariante";
import type { DemoData, ImagensModo, TemaPatch } from "@/lib/demos/types";
import { formatBRL } from "@/lib/format";
import { IDIOMA_PADRAO, idiomaLabelRegional } from "@/lib/idioma";
import { MOEDA_PADRAO } from "@/lib/moeda";
import { limparSimulacao } from "@/lib/simulacao/config";
import { modulosDaDemo } from "@/lib/simulacao/nichos";
import type { SimulacaoDemo } from "@/lib/simulacao/tipos";
import { CompararTres } from "./CompararTres";
import { clienteDaDemo, type ClienteDemo, type RegistroDemo, type TipoDemo } from "./cliente";
import {
  buscarContexto,
  primeiraComposicao,
  useComposicao,
  type Escolha,
} from "./composicaoEditor";
import { medirImagem, prepararImagem } from "./comprimir";
import { EstadoSalvar } from "./EstadoSalvar";
import { BarraSorteio, BlocoComposicao, ComposicaoDaSecao } from "./PainelComposicao";
import {
  PainelConteudo,
  PainelEstrutura,
  PainelImagens,
  PainelTema,
} from "./paineis";
import { PainelSimulacao } from "./PainelSimulacao";

/**
 * Editor visual de demos: preview ao vivo (iframe /demo-preview, estado
 * completo via postMessage) + painel de edição por abas. O painel edita o
 * DemoData EFETIVO; ao salvar, montarPatch reduz ao diff contra a base e o
 * PUT normal da demo persiste. Clicar num slot do preview foca o campo
 * correspondente aqui (mapa slot→campo). Em telas pequenas o painel vira
 * um drawer inferior.
 *
 * O MESMO editor serve as duas famílias de demo — a de um lead e a avulsa
 * (sem lead associado). Nada aqui sabe qual é: tudo o que difere (de onde
 * o registro vem, pra onde o PUT vai, se existe a camada `dadosDoLead` na
 * montagem, se a IA oferece sugestão de texto) entra por `ClienteDemo`,
 * em ./cliente.ts.
 */


/** Rótulo + explicação curta de cada nível de intervenção da IA (ver lib/ai/nivel.ts). */
const NIVEL_INFO: Record<NivelIA, { rotulo: string; descricao: string }> = {
  "toque-leve": { rotulo: "Toque leve", descricao: "Só paleta e fonte — nenhum texto." },
  equilibrado: {
    rotulo: "Equilibrado",
    descricao: "Paleta, fonte, animação + slogan e descrições curtas.",
  },
  completo: {
    rotulo: "Completo",
    descricao:
      "Tudo do equilibrado + reescreve os textos de todas as seções no tom do nicho e no idioma da região.",
  },
};

/** Estado inicial do editor a partir do registro (ou ao trocar de skin). */
async function estadoInicial(
  cliente: ClienteDemo,
  registro: RegistroDemo,
  agendaPor: ModoAgenda | undefined,
  skinPedida?: string,
) {
  const skin = getSkin(skinPedida ?? registro.demo?.skinId) ?? DEFAULT_SKIN;
  const daSkin = registro.demo?.skinId === skin.id;
  const themeSalvo = daSkin ? registro.demo?.themeId : undefined;
  const themeId = getTheme(skin, themeSalvo).id;
  const contexto = await buscarContexto(skin, registro.id, cliente.tipo === "avulsa");
  const patch = daSkin ? registro.demo?.dados : undefined;
  // Demo que nasce (ou troca de template) ganha a composição ANTES de
  // aparecer: o que se viu é o que o Salvar publica. A que já existe fica
  // como está, com ou sem composição.
  const composicao = daSkin
    ? registro.demo?.composicao
    : primeiraComposicao(
        skin,
        themeId,
        registro.id,
        contexto,
        cliente.montar(registro, skin, patch, themeId, undefined, agendaPor),
        cliente.base(registro, skin, themeId, undefined, agendaPor),
      );
  return {
    contexto,
    composicao,
    skinId: skin.id,
    themeId,
    // migrarTemaPatch: uma demo salva com um efeito que saiu do registro
    // abre já apontando pro substituto (ver EFEITOS_MIGRADOS), então o
    // seletor mostra a escolha certa e o próximo Salvar grava o id novo.
    tema: migrarTemaPatch((daSkin ? registro.demo?.tema : undefined) ?? {}),
    dados: cliente.montar(registro, skin, patch, themeId, composicao, agendaPor),
    idioma: skin.localeFixo?.idioma ?? registro.demo?.idioma ?? registro.idiomaPadrao,
  };
}

/** Grupo do painel Conteúdo que contém o campo do slot. */
function grupoDoSlot(slot: string): string {
  if (slot.startsWith("servicos.")) return "servicos";
  if (slot.startsWith("depoimentos.")) return "depoimentos";
  if (slot.startsWith("secoes.")) return `secao-${slot.split(".")[1]}`;
  return "negocio";
}

export function DemoEditorClient({ id, tipo = "lead" }: { id: string; tipo?: TipoDemo }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const cliente = clienteDaDemo(tipo);
  const [registro, setRegistro] = useState<RegistroDemo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [skinId, setSkinId] = useState(DEFAULT_SKIN.id);
  const [themeId, setThemeId] = useState(DEFAULT_SKIN.themeDefault.id);
  const [tema, setTema] = useState<TemaPatch>({});
  const [dados, setDados] = useState<DemoData | null>(null);
  const [idioma, setIdioma] = useState<string>(IDIOMA_PADRAO);
  // Fora de `estadoInicial`: a simulação é do negócio, não da skin, e
  // trocar de skin não a desfaz.
  const [simulacao, setSimulacao] = useState<SimulacaoDemo>({});
  // Também do comércio, não da skin. `undefined` = demo de antes desta escolha,
  // que segue como está até alguém escolher.
  const [agendaPor, setAgendaPor] = useState<ModoAgenda | undefined>();
  const [sujo, setSujo] = useState(false);
  // A demo SALVA chegou com textos de outra variante (ver
  // `temTextoDeOutraVariante`). Só o que veio do banco conta: o aviso nunca
  // nasce do que o operador faz com o editor aberto.
  const [abriuMisturada, setAbriuMisturada] = useState(false);

  const [aba, setAba] = useState<AbaEditor>("conteudo");
  const [painelAberto, setPainelAberto] = useState(false);
  const [previewMobile, setPreviewMobile] = useState(false);
  const [abertos, setAbertos] = useState<Record<string, boolean>>({ negocio: true });

  const [salvando, setSalvando] = useState(false);
  const [salvouAgora, setSalvouAgora] = useState(false);
  /** Em que caixas a prévia desenha a foto cujo ponto principal está aberto. */
  const [recortes, setRecortes] = useState<{ src: string; lista: RecorteDaPrevia[] } | undefined>();
  const [salvarErro, setSalvarErro] = useState<string | null>(null);
  // Erro de excluir, copiar link ou trocar o país: não diz nada sobre a demo
  // estar salva, então fica fora da faixa de estado.
  const [acaoErro, setAcaoErro] = useState<string | null>(null);
  const [linkCopiado, setLinkCopiado] = useState(false);
  // Conta as edições. O salvamento só limpa `sujo` se nenhuma chegou enquanto
  // ele acontecia: o que se edita durante o "Salvando…" ainda não foi salvo.
  const edicoesRef = useRef(0);
  const pedidoSkinRef = useRef(0);
  const [confirmaExcluir, setConfirmaExcluir] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [uploadSlot, setUploadSlot] = useState<string | null>(null);
  const [imgErro, setImgErro] = useState<string | null>(null);
  const [uploadVideoSlot, setUploadVideoSlot] = useState<string | null>(null);
  const [videoErro, setVideoErro] = useState<string | null>(null);
  // País da avulsa (de onde saem idioma e moeda). Persiste sozinho, fora
  // do PUT da demo: não é `LeadDemo`, é identidade do registro — e o PUT
  // recusa chave desconhecida, como deve continuar recusando.
  const [salvandoPais, setSalvandoPais] = useState(false);

  // Modo sorteio (celular): o painel recolhe e fica a barra, com a seção à
  // vista na prévia ou a que a pessoa tocou.
  const [sorteando, setSorteando] = useState(false);
  const [secaoSorteio, setSecaoSorteio] = useState<{ id: string; tocada: boolean } | undefined>();
  const [comparando, setComparando] = useState<Composicao[] | null>(null);

  // IA na Forja: sem GEMINI_API_KEY o botão fica oculto (nada quebra).
  const [iaDisponivel, setIaDisponivel] = useState<boolean | null>(null);
  const [mostrarIA, setMostrarIA] = useState(false);
  // Nível de intervenção (toque-leve/equilibrado/completo): escolhido ANTES
  // da chamada — o modal abre nesta etapa antes de gerar (exceto no fluxo
  // ?ia=1, que já chega com o nível escolhido no passo de escolha de skin).
  const [escolhendoNivel, setEscolhendoNivel] = useState(false);
  // ?nivel= vem do passo de escolha (checkbox "começar com sugestões de
  // IA") — lido já no valor inicial (sem setState num efeito) porque
  // useSearchParams resolve de forma síncrona no client.
  const [nivelIA, setNivelIA] = useState<NivelIA>(() => {
    const nivelDaUrl = searchParams.get("nivel");
    return nivelIaValido(nivelDaUrl) ? nivelDaUrl : NIVEL_IA_PADRAO;
  });
  // Fica true assim que ?nivel= (URL) ou o último nível salvo (GET /api/ia/nivel)
  // resolver — o fluxo ?ia=1 espera isso pra não gerar com o padrão errado.
  const [nivelResolvido, setNivelResolvido] = useState(() =>
    nivelIaValido(searchParams.get("nivel")),
  );
  const [gerandoIA, setGerandoIA] = useState(false);
  const [sugestao, setSugestao] = useState<SugestaoDemo | null>(null);
  const [iaErro, setIaErro] = useState<string | null>(null);
  // ?ia=1 (checkbox "começar com sugestões de IA" do passo de escolha).
  const [iaAuto, setIaAuto] = useState(false);
  const iaAutoDisparadaRef = useRef(false);

  // 4ª ação do botão de IA: TRADUZIR o texto atual do editor (não gera
  // nada novo) — radio próprio ao lado dos 3 níveis, escolhido na MESMA
  // etapa (`escolhendoNivel`). `traduzirSelecionado` decide qual das duas
  // chamadas o botão "Continuar" dispara e qual preview a etapa seguinte
  // mostra; nunca os dois ao mesmo tempo.
  const [traduzirSelecionado, setTraduzirSelecionado] = useState(false);
  const [traduzindoIA, setTraduzindoIA] = useState(false);
  const [traducaoResultado, setTraducaoResultado] = useState<ConteudoTraduzivel | null>(null);
  const [traducaoErro, setTraducaoErro] = useState<string | null>(null);
  // Custo/cota da tradução (SKU aiGeneration) — buscados ao abrir o modal,
  // só pra mostrar o preço ANTES do clique (cortesia; o bloqueio real é do
  // servidor). null = ainda não chegou ou falhou — o texto avisa em vez de
  // inventar número.
  const [usoIAGeracao, setUsoIAGeracao] = useState<{ usado: number; teto: number } | null>(null);
  const [precosConfig, setPrecosConfig] = useState<AppConfig["precos"] | null>(null);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let ignore = false;
    cliente
      .carregar(id)
      .then(async (carregado) => {
        // ?skin= vem do passo de escolha (/leads/{id}/demo/escolher) — só
        // vale pra demo NOVA; uma já salva mantém o skin dela (a troca
        // continua disponível na aba Tema).
        const skinDaUrl = !carregado.demo ? searchParams.get("skin") : null;
        // Demo que nasce aqui já nasce com o padrão da casa, à vista.
        const modo = carregado.demo
          ? carregado.demo.agendaPor
          : await api
              .getConfig()
              .then(({ config }) => config.agendaPor)
              .catch(() => MODO_AGENDA_PADRAO);
        const inicial = await estadoInicial(cliente, carregado, modo, skinDaUrl ?? undefined);
        if (ignore) return;
        setRegistro(carregado);
        setAgendaPor(modo);
        abrir(inicial);
        setSimulacao(carregado.demo?.simulacao ?? {});
        setAbriuMisturada(
          Boolean(carregado.demo) &&
            temTextoDeOutraVariante({
              montagem: montagemCom(() => inicial.composicao, modo),
              registro: carregado,
              skin: getSkin(inicial.skinId) ?? DEFAULT_SKIN,
              dados: inicial.dados,
              themeId: inicial.themeId,
            }),
        );
        // Só demo NOVA começa com sugestões de IA — nunca por cima de algo salvo.
        if (!carregado.demo && searchParams.get("ia") === "1") setIaAuto(true);
      })
      .catch((error) => {
        if (ignore) return;
        if (error instanceof ApiError && error.code === "not_found") setNotFound(true);
        else setErro(error instanceof ApiError ? error.message : `Falha ao carregar ${cliente.rotulo === "lead" ? "o lead" : "a demo"}.`);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- searchParams só é lido no load inicial; `cliente` é constante por tipo.
  }, [id]);

  useEffect(() => {
    let ignore = false;
    api
      .iaStatus()
      .then(({ disponivel }) => {
        if (!ignore) setIaDisponivel(disponivel);
      })
      .catch(() => {
        if (!ignore) setIaDisponivel(false);
      });
    // Sem ?nivel= na URL (já aplicado no valor inicial do estado), busca o
    // último nível que o próprio usuário escolheu.
    if (!nivelIaValido(searchParams.get("nivel"))) {
      api
        .iaNivel()
        .then(({ nivel }) => {
          if (!ignore) setNivelIA(nivel);
        })
        .catch(() => {
          /* sem sessão/erro: mantém o padrão já no estado inicial. */
        })
        .finally(() => {
          if (!ignore) setNivelResolvido(true);
        });
    }
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- searchParams só é lido no load inicial.
  }, []);

  const skin = getSkin(skinId) ?? DEFAULT_SKIN;
  /** A base do diff com uma dada composição: a ordem das seções vem dela. */
  function baseDe(escolha: Escolha): DemoData {
    return registro
      ? cliente.base(registro, skin, themeId, escolha, agendaPor)
      : exemploDaSkin(skin, themeId, escolha, agendaPor);
  }
  const comp = useComposicao({
    demoId: id,
    skin,
    themeId,
    dados,
    baseDe,
    aoTrocar: (antes, depois) =>
      atualizar((d) => (antes === depois ? d : seguirOrdem(d, baseDe(antes), baseDe(depois)))),
  });
  const { escolha } = comp;
  const { theme: themeEfetivo, fontesExtras } = useMemo(
    () => resolverVisual(skin, { themeId, tema, composicao: escolha }),
    [skin, themeId, tema, escolha],
  );
  // BASE do diff mínimo — `exemplo ← dadosDoLead` na demo de lead,
  // `exemplo ← identidade em branco` na avulsa (ver ./cliente.ts).
  const base = useMemo(
    // A variante escolhida É a camada de exemplo (ver lib/demos/variantes.ts),
    // então trocar de variante troca a base do diff — sem isso o conteúdo da
    // variante nova entraria no patch como se fosse edição do operador.
    () =>
      registro
        ? cliente.base(registro, skin, themeId, escolha, agendaPor)
        : exemploDaSkin(skin, themeId, escolha, agendaPor),
    [cliente, skin, registro, themeId, escolha, agendaPor],
  );
  // Some assim que os textos deixam de estar misturados, por qualquer caminho
  // (o botão do aviso, trocar de variante, reescrever tudo).
  const misturada = useMemo(
    () =>
      abriuMisturada &&
      registro !== null &&
      dados !== null &&
      temTextoDeOutraVariante({
        montagem: {
          base: (r, s, t) => cliente.base(r, s, t, escolha, agendaPor),
          montar: (r, s, p, t) => cliente.montar(r, s, p, t, escolha, agendaPor),
        },
        registro,
        skin,
        dados,
        themeId,
      }),
    [abriuMisturada, cliente, registro, skin, dados, themeId, escolha, agendaPor],
  );
  // Moeda deriva do país (do endereço do lead ou do que foi digitado na
  // avulsa), como o idioma — mas sem sobrescrita manual: ao contrário do
  // tom do texto, a moeda de um preço não é escolha do operador.
  const moeda = registro?.moeda ?? MOEDA_PADRAO;

  /** Toda edição passa por aqui: daí em diante há o que salvar. */
  const marcarEdicao = useCallback(() => {
    edicoesRef.current += 1;
    setSujo(true);
    setSalvarErro(null);
  }, []);

  /** Única porta de edição do conteúdo. */
  const atualizar = useCallback(
    (fn: (atual: DemoData) => DemoData) => {
      setDados((atual) => (atual ? fn(atual) : atual));
      marcarEdicao();
    },
    [marcarEdicao],
  );

  const horarios = registro?.horarios;
  const enviarPreview = useCallback(() => {
    if (!dados) return;
    iframeRef.current?.contentWindow?.postMessage(
      {
        tipo: MSG_PREVIEW,
        skinId: skin.id,
        data: dados,
        theme: themeEfetivo,
        tema,
        idioma,
        moeda,
        fontesExtras,
        agendaPor,
        simulacao,
        horarios,
        modo: sorteando ? "sorteio" : "edicao",
        secaoMarcada: sorteando && secaoSorteio?.tocada ? secaoSorteio.id : undefined,
      },
      window.location.origin,
    );
  }, [dados, skin.id, themeEfetivo, tema, idioma, moeda, fontesExtras, agendaPor, simulacao, horarios, sorteando, secaoSorteio]);

  /** O que a prévia desenha para outra composição, sem trocar a do editor. */
  const estadoDaPrevia = useCallback(
    (composicao: Composicao) => {
      const visual = resolverVisual(skin, { themeId, tema, composicao });
      return {
        skinId: skin.id,
        data: dados && registro
          ? seguirOrdem(
              dados,
              cliente.base(registro, skin, themeId, escolha, agendaPor),
              cliente.base(registro, skin, themeId, composicao, agendaPor),
            )
          : dados,
        theme: { ...visual.theme, animacao: "nenhuma" as const },
        tema,
        idioma,
        moeda,
        fontesExtras: visual.fontesExtras,
        agendaPor,
        simulacao,
        horarios,
      };
    },
    [cliente, dados, registro, skin, themeId, tema, escolha, agendaPor, simulacao, horarios, idioma, moeda],
  );

  /** "Outra combinação": no celular o painel sai da frente e fica a barra. */
  function handleOutra() {
    comp.outra();
    if (window.matchMedia("(max-width: 47.999rem)").matches) {
      setPainelAberto(false);
      setSorteando(true);
    }
  }

  // Preview ao vivo: reposta a cada mudança de conteúdo/tema.
  useEffect(() => {
    enviarPreview();
  }, [enviarPreview]);

  // Mensagens do iframe: "pronto" (reenviar estado) e clique em slot.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      // A comparação tem prévias próprias: aqui só fala a do editor.
      if (event.source !== iframeRef.current?.contentWindow) return;
      const msg = event.data as {
        tipo?: string;
        slot?: string;
        secao?: string;
        toque?: boolean;
        src?: string;
        recortes?: RecorteDaPrevia[];
      };
      if (msg?.tipo === MSG_RECORTES && msg.src) setRecortes({ src: msg.src, lista: msg.recortes ?? [] });
      if (msg?.tipo === MSG_PRONTO) enviarPreview();
      if (msg?.tipo === MSG_SECAO && msg.secao) setSecaoSorteio({ id: msg.secao, tocada: msg.toque === true });
      if (msg?.tipo === MSG_SLOT && typeof msg.slot === "string") {
        const slot = msg.slot;
        if (slot.startsWith("imagens.")) {
          setAba("imagens");
        } else {
          setAba("conteudo");
          const grupo = grupoDoSlot(slot);
          setAbertos((atual) => ({ ...atual, [grupo]: true }));
        }
        setPainelAberto(true);
        // Espera o painel/grupo abrir para focar e centralizar o campo.
        setTimeout(() => {
          const el =
            document.getElementById(`campo-${slot}`) ??
            document.getElementById(`slot-${slot.replace(/^imagens\./, "")}`);
          if (el instanceof HTMLElement) {
            el.focus({ preventScroll: true });
            el.scrollIntoView({ block: "center", behavior: "smooth" });
          }
        }, 120);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [enviarPreview]);

  // Chegou com ?ia=1: o nível já foi escolhido no passo de escolha de skin
  // (?nivel= na URL) — gera direto assim que lead + disponibilidade + nível
  // resolverem, abrindo o MESMO preview aplicar/descartar do botão: a demo
  // "começa com sugestões", mas nada entra sem confirmação.
  useEffect(() => {
    const gerar = cliente.gerarSugestao;
    if (!gerar || !iaAuto || iaDisponivel !== true || !registro || !nivelResolvido || getSkin(skinId)?.themeDefault.lancheria)
      return;
    if (iaAutoDisparadaRef.current) return;
    iaAutoDisparadaRef.current = true;
    setMostrarIA(true);
    setGerandoIA(true);
    gerar(registro.id, skinId, nivelIA, idioma, agendaPor)
      .then(({ sugestao: nova }) => setSugestao(nova))
      .catch((error) =>
        setIaErro(error instanceof ApiError ? error.message : "Falha ao gerar sugestões."),
      )
      .finally(() => setGerandoIA(false));
  }, [cliente, iaAuto, iaDisponivel, registro, skinId, nivelResolvido, nivelIA, idioma, agendaPor]);

  // Rede de segurança contra fechar a aba com edição não salva.
  useEffect(() => {
    if (!sujo) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [sujo]);

  /** Põe na tela um estado inicial: demo recém-carregada, ou outro template. */
  function abrir(inicial: Awaited<ReturnType<typeof estadoInicial>>) {
    setSkinId(inicial.skinId);
    setThemeId(inicial.themeId);
    setTema(inicial.tema);
    setIdioma(inicial.idioma);
    setDados(inicial.dados);
    comp.iniciar(inicial.contexto, inicial.composicao);
  }

  async function handleSkinChange(novaSkinId: string) {
    if (!registro) return;
    const pedido = ++pedidoSkinRef.current;
    const inicial = await estadoInicial(cliente, registro, agendaPor, novaSkinId);
    // Dois toques seguidos: só o último vale.
    if (pedidoSkinRef.current !== pedido) return;
    abrir(inicial);
    marcarEdicao();
  }

  /** O cliente com a composição de cada variante já dentro (a ordem vem dela). */
  function montagemCom(
    composicaoEm: (themeId?: string) => Escolha,
    modo = agendaPor,
  ): MontagemDemo<RegistroDemo> {
    return {
      base: (r, s, t) => cliente.base(r, s, t, composicaoEm(t), modo),
      montar: (r, s, p, t) => cliente.montar(r, s, p, t, composicaoEm(t), modo),
    };
  }

  /**
   * Os dados na variante `para` (ver lib/demos/trocaVariante.ts). Todo
   * caminho que muda `themeId` com a demo aberta passa por aqui: `themeId`
   * sozinho troca a base do diff e deixa os textos da anterior na tela.
   */
  function dadosNaVariante(atual: DemoData, para: string, destino: Escolha = escolha): DemoData {
    if (!registro) return atual;
    return trocarVariante({
      montagem: montagemCom((t) => (t === para ? destino : escolha)),
      registro,
      skin,
      dados: atual,
      de: themeId,
      para,
    });
  }

  /** Troca a personalidade levando a composição: fica o que serve, avisa o que mudou. */
  function trocarPersonalidade(para: string, depois: (d: DemoData) => DemoData = (d) => d) {
    if (para === themeId) return atualizar(depois);
    const destino = comp.naPersonalidade(para);
    atualizar((d) => depois(dadosNaVariante(d, para, destino)));
    setThemeId(para);
  }

  /** Outro jeito de agendar: o texto que ninguém escreveu acompanha. */
  function handleAgendaPorChange(novo: ModoAgenda) {
    if (!registro || novo === agendaPor) return;
    atualizar((d) =>
      trocarAgenda({
        antes: montagemCom(() => escolha),
        depois: montagemCom(() => escolha, novo),
        registro,
        skin,
        dados: d,
        themeId,
      }),
    );
    setAgendaPor(novo);
  }

  function handleVarianteChange(para: string) {
    if (para !== themeId) trocarPersonalidade(para);
  }

  const idiomaPadrao = registro?.idiomaPadrao ?? IDIOMA_PADRAO;

  async function handleSalvar() {
    if (!registro || !dados) return;
    const edicoes = edicoesRef.current;
    setSalvando(true);
    setSalvarErro(null);
    try {
      const temaLimpo = Object.fromEntries(
        Object.entries(tema).filter(([, v]) => v !== undefined && v !== ""),
      ) as TemaPatch;
      const simulacaoLimpa = limparSimulacao(simulacao);
      const atualizado = await cliente.salvar(id, {
        skinId: skin.id,
        themeId,
        dados: montarPatch(base, dados, skin),
        ...(Object.keys(temaLimpo).length > 0 && { tema: temaLimpo }),
        ...(idioma !== idiomaPadrao && { idioma }),
        ...(simulacaoLimpa && { simulacao: simulacaoLimpa }),
        ...(comp.paraSalvar !== undefined && { composicao: comp.paraSalvar }),
        ...(agendaPor && { agendaPor }),
      });
      setRegistro(atualizado);
      setSalvouAgora(true);
      if (edicoesRef.current === edicoes) setSujo(false);
    } catch (error) {
      setSalvarErro(error instanceof ApiError ? error.message : "Falha ao salvar a demo.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir() {
    if (!confirmaExcluir) {
      setConfirmaExcluir(true);
      return;
    }
    setExcluindo(true);
    setAcaoErro(null);
    try {
      await cliente.excluir(id);
      setSujo(false);
      router.push(cliente.voltarPara(id));
    } catch (error) {
      setAcaoErro(error instanceof ApiError ? error.message : "Falha ao excluir a demo.");
      setExcluindo(false);
      setConfirmaExcluir(false);
    }
  }

  async function handleUpload(slot: string, file: File) {
    setImgErro(null);
    setUploadSlot(slot);
    try {
      const preparado = await prepararImagem(file);
      const medida = await medirImagem(preparado).catch(() => undefined);
      const { url } = await cliente.uploadImagem(id, slot, preparado, skin.id);
      atualizar((d) => ({
        ...d,
        imagens: { ...d.imagens, [slot]: url },
        // Foto nova, ponto novo: o de antes era da outra.
        imagensFoco: comFoco(d.imagensFoco, slot, medida),
      }));
    } catch (error) {
      setImgErro(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Falha ao subir a imagem.",
      );
    } finally {
      setUploadSlot(null);
    }
  }

  async function handleRemoverImagem(slot: string) {
    setImgErro(null);
    setUploadSlot(slot);
    try {
      setRegistro(await cliente.removerImagem(id, slot));
      atualizar((d) => {
        const imagens = { ...d.imagens };
        const svgPadrao = skin.demoDataExemplo.imagens[slot];
        if (svgPadrao) {
          // Restaura a base do modo ATIVO (foto/gráfico), não o SVG fixo.
          imagens[slot] = baseImagemSlot(skin.id, slot, svgPadrao, d.imagensModo ?? "foto", d.imagensPadrao);
        } else {
          delete imagens[slot];
        }
        return { ...d, imagens, imagensFoco: comFoco(d.imagensFoco, slot, undefined) };
      });
    } catch (error) {
      setImgErro(error instanceof ApiError ? error.message : "Falha ao remover a imagem.");
    } finally {
      setUploadSlot(null);
    }
  }

  /**
   * Troca o modo de base das imagens (aba Imagens). Só reescreve slots que
   * ainda estavam na base do modo ANTIGO — um slot com upload de verdade do
   * lead (valor diferente de qualquer base conhecida) nunca é tocado.
   */
  function handleImagensModoChange(novoModo: ImagensModo) {
    atualizar((d) => {
      const modoAntigo = d.imagensModo ?? "foto";
      if (modoAntigo === novoModo) return d;
      const imagens = { ...d.imagens };
      for (const [slot, svgPadrao] of Object.entries(skin.demoDataExemplo.imagens)) {
        const baseAntiga = baseImagemSlot(skin.id, slot, svgPadrao, modoAntigo, d.imagensPadrao);
        if ((d.imagens[slot] ?? baseAntiga) === baseAntiga) {
          imagens[slot] = baseImagemSlot(skin.id, slot, svgPadrao, novoModo, d.imagensPadrao);
        }
      }
      return { ...d, imagensModo: novoModo, imagens };
    });
  }

  async function handleUploadVideo(slot: string, file: File) {
    setVideoErro(null);
    setUploadVideoSlot(slot);
    try {
      const { url } = await cliente.uploadVideo(id, slot, file, skin.id);
      atualizar((d) => ({ ...d, videos: { ...d.videos, [slot]: url } }));
    } catch (error) {
      setVideoErro(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Falha ao subir o vídeo.",
      );
    } finally {
      setUploadVideoSlot(null);
    }
  }

  async function handleRemoverVideo(slot: string) {
    setVideoErro(null);
    setUploadVideoSlot(slot);
    try {
      setRegistro(await cliente.removerVideo(id, slot, skin.id));
      atualizar((d) => {
        const videos = { ...d.videos };
        delete videos[slot];
        return { ...d, videos };
      });
    } catch (error) {
      setVideoErro(error instanceof ApiError ? error.message : "Falha ao remover o vídeo.");
    } finally {
      setUploadVideoSlot(null);
    }
  }

  /**
   * Salva o país da avulsa. O idioma default e a MOEDA derivam dele, então
   * o registro recarregado já traz os dois recalculados — e o preview
   * repinta com a moeda certa sem precisar salvar a demo.
   */
  async function handlePaisChange(novoPais: string) {
    if (!cliente.salvarPais) return;
    setSalvandoPais(true);
    setAcaoErro(null);
    try {
      const atualizado = await cliente.salvarPais(id, novoPais);
      setRegistro(atualizado);
      // O seletor de idioma segue o novo default enquanto o usuário não
      // tiver escolhido um manualmente (idioma salvo em LeadDemo.idioma).
      if (!atualizado.demo?.idioma) setIdioma(atualizado.idiomaPadrao);
    } catch (error) {
      setAcaoErro(error instanceof ApiError ? error.message : "Falha ao salvar o país.");
    } finally {
      setSalvandoPais(false);
    }
  }

  /** Botão "Gerar com IA": abre o escolhedor de ação ANTES de chamar o Gemini. */
  function handleAbrirGerarIA() {
    setMostrarIA(true);
    setEscolhendoNivel(true);
    setIaErro(null);
    setSugestao(null);
    // Sem sugestão de texto nesta família (a avulsa não tem lead pra dar
    // contexto ao prompt), a única ação é traduzir — já vem marcada.
    setTraduzirSelecionado(!cliente.gerarSugestao);
    setTraducaoResultado(null);
    setTraducaoErro(null);
    // Custo/cota da tradução (SKU aiGeneration) — cortesia, mostrada antes
    // do clique; falha aqui não impede escolher os outros 3 níveis.
    api
      .getUsage()
      .then(({ usage, caps }) => setUsoIAGeracao({ usado: usage.aiGeneration, teto: caps.aiGeneration }))
      .catch(() => setUsoIAGeracao(null));
    api
      .getConfig()
      .then(({ config }) => setPrecosConfig(config.precos))
      .catch(() => setPrecosConfig(null));
  }

  /** Confirma o nível escolhido (persiste como último nível) e gera. */
  function handleConfirmarNivel() {
    setEscolhendoNivel(false);
    setIaErro(null);
    setGerandoIA(true);
    api.salvarIaNivel(nivelIA).catch(() => {
      /* preferência não salvou — não impede a geração desta vez. */
    });
    cliente
      .gerarSugestao?.(id, skin.id, nivelIA, idioma, agendaPor)
      .then(({ sugestao: nova }) => setSugestao(nova))
      .catch((error) =>
        setIaErro(error instanceof ApiError ? error.message : "Falha ao gerar sugestões."),
      )
      .finally(() => setGerandoIA(false));
  }

  /** Aplica a sugestão ao estado do editor — nada persiste sem "Salvar". */
  function handleAplicarSugestao() {
    if (!sugestao) return;
    const aplicada = sugestao;
    // Skins de tema CALIBRADO leem exclusivamente quente/frio — destaque/
    // fonteDisplay/animacao não têm efeito nelas (ver aplicarTema, ramo
    // preset.lancheria, em lib/demos/tema.ts).
    // Com cor do site escolhida, as cores da sugestão não entram: elas foram
    // pensadas para o preset, e a do letreiro é a que fica.
    setTema((atual) =>
      temaCalibrado(skin)
        ? { ...atual, ...(!atual.corSite && { quente: aplicada.quente, frio: aplicada.frio }) }
        : {
            ...atual,
            ...(!atual.corSite && { destaque: aplicada.destaque }),
            fonteDisplay: aplicada.fonteDisplay,
            animacao: aplicada.animacao,
          },
    );

    // Primeiro a variante sugerida, depois os textos da IA por cima dela.
    trocarPersonalidade(aplicada.themeId, (d) => aplicarSugestaoTexto(aplicada, d));

    setMostrarIA(false);
    setSugestao(null);
  }

  /**
   * Confirma "Traduzir": traduz o texto ATUAL do editor (`dados` em
   * memória, não os slots da skin) para o idioma efetivo — o mesmo que a
   * aba Tema já resolve (sobrescrita manual → default derivado do
   * endereço, com a variante regional certa em países plurilíngues). 1
   * chamada, sem retry — ver lib/ai/traducaoDemo.ts.
   */
  function handleConfirmarTraducao() {
    if (!dados) return;
    setEscolhendoNivel(false);
    setTraducaoErro(null);
    setTraduzindoIA(true);
    cliente
      .traduzir(id, skin.id, idioma, dados)
      .then(({ traducao }) => setTraducaoResultado(traducao))
      .catch((error) =>
        setTraducaoErro(error instanceof ApiError ? error.message : "Falha ao traduzir."),
      )
      .finally(() => setTraduzindoIA(false));
  }

  /** Aplica a tradução ao estado do editor — nada persiste sem "Salvar". */
  function handleAplicarTraducao() {
    if (!traducaoResultado) return;
    atualizar((d) => aplicarTraducaoDemo(traducaoResultado, d));
    setMostrarIA(false);
    setTraducaoResultado(null);
  }

  function handleDescartarSugestao() {
    setMostrarIA(false);
    setEscolhendoNivel(false);
    setSugestao(null);
    setIaErro(null);
    setTraducaoResultado(null);
    setTraducaoErro(null);
  }

  function handleVoltar() {
    if (sujo && !window.confirm("Sair sem salvar? As edições não salvas serão perdidas.")) {
      return;
    }
    router.push(cliente.voltarPara(id));
  }

  async function handleCopiarLink() {
    try {
      // Canal "link", igual à ficha e a /demos — não queima o token que
      // possa estar numa mensagem de WhatsApp já montada (EnvioDemo.canal).
      const tokenLink = registro ? cliente.tokenLink(registro) : undefined;
      const url = demoUrlComToken(window.location.origin, id, tokenLink, tipo === "avulsa");
      await navigator.clipboard.writeText(url);
      setLinkCopiado(true);
      setAcaoErro(null);
      setTimeout(() => setLinkCopiado(false), 3000);
    } catch {
      setAcaoErro("Não deu pra copiar. Copie da barra de endereço da demo.");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <p className="text-sm text-ink-muted">Carregando editor…</p>
      </div>
    );
  }

  if (notFound || !registro || !dados) {
    const oQue = tipo === "avulsa" ? "Demo avulsa" : "Lead";
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3">
        <p className="text-sm text-ink-muted">
          {notFound ? `${oQue} não encontrado${tipo === "avulsa" ? "a" : ""}.` : (erro ?? "Falha ao carregar.")}
        </p>
        <Link href={tipo === "avulsa" ? "/demos" : "/leads"} className="text-sm text-accent">
          {tipo === "avulsa" ? "Voltar para demos" : "Voltar para leads"}
        </Link>
      </div>
    );
  }

  // Custo/cota da tradução (SKU aiGeneration) — só some quando falta uso OU
  // preço; cortesia pra mostrar o preço antes do clique (o bloqueio real é
  // sempre do servidor).
  const projecaoTraducao =
    usoIAGeracao && precosConfig
      ? projecaoTraducaoDemo(
          usoIAGeracao.usado,
          usoIAGeracao.teto,
          { usdPer1000: precosConfig.usdPor1000.aiGeneration, freeQuota: precosConfig.cotaGratis.aiGeneration },
          precosConfig.usdBrl,
        )
      : null;
  const idiomaEhPortugues = idioma === IDIOMA_PADRAO;

  // Uma peça só, nas abas Estrutura e Simulação: é o mesmo campo.
  const escolhaAgenda = (
    <EscolhaAgenda
      modulos={modulosDaDemo(skin.nicho, simulacao)}
      valor={agendaPor}
      nota={
        agendaPor
          ? faltaParaAgendar(skin, agendaPor, dados, !!horarios?.faixas?.length || !!simulacao?.funcionamento)
          : "Ainda não escolhido: a página pública segue como sempre foi, e a apresentação usa Os dois."
      }
      onChange={handleAgendaPorChange}
    />
  );
  const abas = ABAS_EDITOR.filter((tab) => !tab.soAvulsa || tipo === "avulsa");

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      {/* ── Barra superior ─────────────────────────────────────── */}
      <header className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-3 py-2">
        <button
          type="button"
          onClick={handleVoltar}
          className="text-xs text-ink-muted hover:text-foreground"
        >
          {cliente.voltarRotulo}
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{registro.nome}</p>
          <p className="text-[11px] text-ink-muted">
            {tipo === "avulsa" ? "Editor de demo · avulsa" : "Editor de demo"}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center rounded border border-line md:flex" role="group">
            <button
              type="button"
              onClick={() => setPreviewMobile(false)}
              aria-pressed={!previewMobile}
              className={`px-2.5 py-1.5 text-xs ${!previewMobile ? "bg-surface-2 text-foreground" : "text-ink-muted hover:text-foreground"}`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMobile(true)}
              aria-pressed={previewMobile}
              className={`px-2.5 py-1.5 text-xs ${previewMobile ? "bg-surface-2 text-foreground" : "text-ink-muted hover:text-foreground"}`}
            >
              Celular
            </button>
          </div>
          {iaDisponivel && (
            <button
              type="button"
              onClick={handleAbrirGerarIA}
              disabled={gerandoIA}
              className="rounded border border-line px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent disabled:opacity-50"
            >
              ✨ <span className="hidden sm:inline">Gerar com IA</span>
              <span className="sm:hidden">IA</span>
            </button>
          )}
          <Button onClick={handleSalvar} loading={salvando}>
            Salvar
          </Button>
        </div>
      </header>
      <EstadoSalvar
        salvando={salvando}
        erro={salvarErro}
        sujo={sujo}
        publicadoEm={registro.demo?.atualizadoEm}
        salvouAgora={salvouAgora}
        onTentarDeNovo={handleSalvar}
      />

      {/* ── Preview + painel ───────────────────────────────────── */}
      <div className="relative flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 bg-background p-0 md:p-3">
          <div
            className={
              previewMobile
                ? "mx-auto h-full w-[390px] max-w-full overflow-hidden rounded-lg border border-line"
                : "h-full w-full overflow-hidden md:rounded-lg md:border md:border-line"
            }
          >
            <iframe
              ref={iframeRef}
              src="/demo-preview"
              title="Prévia da demo"
              className="h-full w-full"
            />
          </div>
        </div>

        {/* Painel: coluna fixa no desktop; drawer inferior no celular. */}
        <aside
          className={`fixed inset-x-0 bottom-0 z-40 flex h-[72dvh] flex-col rounded-t-xl border-t border-line bg-surface shadow-2xl transition-transform md:static md:z-auto md:h-auto md:w-[400px] md:shrink-0 md:translate-y-0 md:rounded-none md:border-l md:border-t-0 md:shadow-none ${
            painelAberto ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-2 md:hidden">
            <span className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Editar demo
            </span>
            <button
              type="button"
              onClick={() => setPainelAberto(false)}
              className="px-3 py-2 text-xs text-ink-muted hover:text-foreground"
            >
              Fechar ✕
            </button>
          </div>

          <nav
            className="flex shrink-0 overflow-x-auto border-b border-line [scrollbar-width:none]"
            aria-label="Abas do editor"
          >
            {abas.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAba(tab.id)}
                aria-current={aba === tab.id}
                className={`flex-1 border-b-2 px-1.5 py-2.5 text-xs font-medium transition-colors ${
                  aba === tab.id
                    ? "border-accent text-foreground"
                    : "border-transparent text-ink-muted hover:text-foreground"
                }`}
              >
                {tab.rotulo}
              </button>
            ))}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {aba === "conteudo" && (
              <PainelConteudo
                dados={dados}
                skin={skin}
                abertos={abertos}
                setAberto={(grupo, aberto) =>
                  setAbertos((atual) => ({ ...atual, [grupo]: aberto }))
                }
                atualizar={atualizar}
                idioma={idioma}
                moeda={moeda}
                avisoDoTexto={(slot, valor) => avisoDeWhatsapp(skin, themeId, agendaPor, slot, valor)}
              />
            )}
            {aba === "imagens" && skin.themeDefault.lancheria && (
              <p className="mb-4 text-xs text-ink-muted">
                A foto de cada LANCHE vem do acervo calibrado e é escolhida em Conteúdo —
                o raio-x depende da calibração dela. As fotos da página são slots normais,
                abaixo.
              </p>
            )}
            {aba === "imagens" && (
              <PainelImagens
                dados={dados}
                skin={skin}
                themeId={themeId}
                ocultas={comp.ocultas}
                onMostrar={comp.mostrarImagem}
                uploadSlot={uploadSlot}
                erro={imgErro}
                onUpload={handleUpload}
                onRemover={handleRemoverImagem}
                recortes={recortes}
                onAbrirPonto={(src) =>
                  iframeRef.current?.contentWindow?.postMessage(
                    { tipo: MSG_RECORTES, src },
                    window.location.origin,
                  )
                }
                onFocoChange={(slot, foco) =>
                  atualizar((d) => ({ ...d, imagensFoco: comFoco(d.imagensFoco, slot, foco) }))
                }
                onAltChange={(slot, texto) =>
                  atualizar((d) => ({ ...d, imagensAlt: { ...d.imagensAlt, [slot]: texto } }))
                }
                imagensModo={dados.imagensModo ?? "foto"}
                onImagensModoChange={handleImagensModoChange}
                uploadVideoSlot={uploadVideoSlot}
                videoErro={videoErro}
                onUploadVideo={handleUploadVideo}
                onRemoverVideo={handleRemoverVideo}
              />
            )}
            {aba === "tema" && (
              <PainelTema
                skinId={skinId}
                onSkinChange={handleSkinChange}
                skin={skin}
                themeId={themeId}
                setThemeId={handleVarianteChange}
                onUsarTextosDaVariante={
                  misturada ? () => atualizar((d) => dadosNaVariante(d, themeId)) : undefined
                }
                tema={tema}
                setTema={(patch) => {
                  setTema(patch);
                  marcarEdicao();
                }}
                idioma={idioma}
                idiomaPadrao={idiomaPadrao}
                origemDoPadrao={tipo === "avulsa" ? "do país digitado" : "do endereço do lead"}
                setIdioma={(valor) => {
                  setIdioma(valor);
                  marcarEdicao();
                }}
                pais={cliente.salvarPais ? (registro.pais ?? "") : undefined}
                onPaisChange={handlePaisChange}
                paisSalvando={salvandoPais}
              />
            )}
            {aba === "estrutura" && (
              <PainelEstrutura
                dados={dados}
                skin={skin}
                composicao={
                  <BlocoComposicao
                    comp={comp}
                    onOutra={handleOutra}
                    onComparar={() => setComparando(comp.tres())}
                  />
                }
                composicaoDaSecao={(secao) => <ComposicaoDaSecao comp={comp} secao={secao} />}
                atualizar={atualizar}
                tema={tema}
                setTema={(patch) => {
                  setTema(patch);
                  marcarEdicao();
                }}
                agendaPor={agendaPor}
                escolhaAgenda={escolhaAgenda}
              />
            )}
            {aba === "simulacao" && (
              <PainelSimulacao
                nicho={skin.nicho}
                simulacao={simulacao}
                horarioReal={registro.horarioReal}
                escolhaAgenda={escolhaAgenda}
                onChange={(nova) => {
                  setSimulacao(nova);
                  marcarEdicao();
                }}
              />
            )}
            {aba === "capturas" && (
              // Só a demo avulsa mostra esta aba: a de lead já tem a seção
              // de capturas na ficha, que é de onde o operador trabalha.
              // A avulsa não tem ficha — o editor é o único lugar dela.
              <CapturasSecao
                id={id}
                nome={registro.nome}
                temDemo={Boolean(registro.demo?.skinId)}
                capturasIniciais={registro.capturas}
                composicaoEm={registro.demo?.composicaoEm}
                avulsa
              />
            )}
          </div>

          {acaoErro && (
            <p
              role="alert"
              className="shrink-0 border-t border-critical/30 bg-critical/10 px-3 py-1.5 text-xs text-critical"
            >
              {acaoErro}
            </p>
          )}
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-line px-3 py-2">
            <a
              href={cliente.caminhoPublico(id)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-accent hover:underline"
            >
              Abrir demo ↗
            </a>
            <button
              type="button"
              onClick={handleCopiarLink}
              className="text-xs text-ink-muted hover:text-foreground"
            >
              {linkCopiado ? "Link copiado!" : "Copiar link"}
            </button>
            <BotaoApresentar
              demoId={id}
              avulsa={tipo === "avulsa"}
              nome={registro.nome}
              disabled={!registro.demo}
              title={registro.demo ? undefined : "Salve a demo primeiro"}
              aviso={
                sujo ? "Há alterações não salvas: a apresentação usa a última versão salva." : undefined
              }
              className="text-xs text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className="ml-auto" />
            {confirmaExcluir && (
              <span className="text-[11px] text-critical">
                {tipo === "avulsa"
                  ? "Apaga a demo avulsa inteira e as imagens."
                  : "Apaga registro e imagens; /demo volta a 404."}
              </span>
            )}
            <Button
              variant="danger"
              onClick={handleExcluir}
              loading={excluindo}
              disabled={!registro.demo}
              title={registro.demo ? undefined : "Nada salvo ainda"}
              className="!px-2 !py-1 text-xs"
            >
              {confirmaExcluir ? "Confirmar exclusão" : "Excluir demo"}
            </Button>
            {confirmaExcluir && !excluindo && (
              <button
                type="button"
                onClick={() => setConfirmaExcluir(false)}
                className="text-xs text-ink-muted hover:text-foreground"
              >
                Cancelar
              </button>
            )}
          </div>
        </aside>
      </div>

      {sorteando && (
        <BarraSorteio
          comp={comp}
          secao={secaoSorteio?.id}
          tocada={secaoSorteio?.tocada === true}
          onPronto={() => {
            setSorteando(false);
            setSecaoSorteio(undefined);
          }}
        />
      )}
      {comparando && comp.decl && (
        <CompararTres
          decl={comp.decl}
          tres={comparando}
          estadoDe={estadoDaPrevia}
          onEscolher={(c) => {
            comp.usar(c);
            setComparando(null);
          }}
          onOutras={() => setComparando(comp.tres(comparando))}
          onFechar={() => setComparando(null)}
        />
      )}

      {/* Preview das sugestões de IA: aplicar ou descartar — nunca escreve
          por cima sem confirmação, e nada persiste sem o Salvar normal.
          Antes de chamar o Gemini, o usuário escolhe o nível de intervenção
          (toque-leve/equilibrado/completo — ver lib/ai/nivel.ts). */}
      {mostrarIA && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">
                {escolhendoNivel
                  ? "✨ Gerar com IA"
                  : traduzirSelecionado
                    ? "✨ Tradução"
                    : "✨ Sugestões de IA"}
              </h2>
              <button
                type="button"
                onClick={handleDescartarSugestao}
                className="text-xs text-ink-muted hover:text-foreground"
              >
                Fechar ✕
              </button>
            </div>

            {escolhendoNivel ? (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm">
                  <p className="mb-3 text-xs text-ink-muted">
                    {cliente.gerarSugestao
                      ? "Quanto a IA pode mexer nesta geração?"
                      : "Uma demo avulsa não tem lead pra dar contexto ao prompt — a IA aqui só traduz o texto que já está no editor."}
                  </p>
                  <div className="flex flex-col gap-2">
                    {(cliente.gerarSugestao ? NIVEIS_IA : []).map((valor) => (
                      <label
                        key={valor}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm text-foreground transition-colors ${
                          !traduzirSelecionado && nivelIA === valor
                            ? "border-accent bg-surface-2"
                            : "border-line hover:border-accent/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="nivel-ia"
                          checked={!traduzirSelecionado && nivelIA === valor}
                          onChange={() => {
                            setTraduzirSelecionado(false);
                            setNivelIA(valor);
                          }}
                          className="mt-0.5 accent-[var(--accent)]"
                        />
                        <span>
                          {NIVEL_INFO[valor].rotulo}
                          <span className="block text-xs text-ink-muted">
                            {NIVEL_INFO[valor].descricao}
                          </span>
                        </span>
                      </label>
                    ))}
                    <label
                      className={`flex items-start gap-2 rounded-lg border p-3 text-sm text-foreground transition-colors ${
                        idiomaEhPortugues
                          ? "cursor-not-allowed border-line/50 opacity-50"
                          : "cursor-pointer"
                      } ${
                        traduzirSelecionado
                          ? "border-accent bg-surface-2"
                          : "border-line hover:border-accent/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="nivel-ia"
                        checked={traduzirSelecionado}
                        disabled={idiomaEhPortugues}
                        onChange={() => setTraduzirSelecionado(true)}
                        className="mt-0.5 accent-[var(--accent)]"
                      />
                      <span>
                        Traduzir
                        <span className="block text-xs text-ink-muted">
                          Não reescreve, não melhora, não muda o tom — traduz exatamente o texto
                          que já está no editor.
                        </span>
                        {idiomaEhPortugues ? (
                          <span className="mt-1 block text-xs text-ink-muted">
                            O idioma da demo é português do Brasil — nada para traduzir.
                          </span>
                        ) : (
                          <span className="mt-1 block text-xs text-foreground">
                            Idioma de destino: <strong>{idiomaLabelRegional(idioma)}</strong>
                          </span>
                        )}
                        {traduzirSelecionado && !idiomaEhPortugues && (
                          <span className="mt-1 block text-[11px] text-ink-muted">
                            {projecaoTraducao ? (
                              <>
                                1 chamada de IA. Custo: {formatBRL(projecaoTraducao.custoBRL)}.
                                Gerações de IA este mês: {projecaoTraducao.usado}/
                                {projecaoTraducao.teto}.
                                {projecaoTraducao.podeEstourar &&
                                  " Atenção: esta chamada passa do teto do mês e o servidor pode recusar."}
                              </>
                            ) : (
                              "1 chamada de IA. Não deu pra carregar a cota do mês — o servidor ainda barra se o teto estourar."
                            )}
                          </span>
                        )}
                      </span>
                    </label>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
                  <button
                    type="button"
                    onClick={handleDescartarSugestao}
                    className="rounded border border-line px-3 py-1.5 text-xs text-ink-muted hover:text-foreground"
                  >
                    Cancelar
                  </button>
                  <Button
                    onClick={traduzirSelecionado ? handleConfirmarTraducao : handleConfirmarNivel}
                    disabled={traduzirSelecionado && idiomaEhPortugues}
                    className="!px-3 !py-1.5 text-xs"
                  >
                    {traduzirSelecionado ? "Traduzir" : "Gerar sugestões"}
                  </Button>
                </div>
              </>
            ) : traduzirSelecionado ? (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm">
                  {traduzindoIA && (
                    <p className="py-6 text-center text-ink-muted">
                      Traduzindo para {idiomaLabelRegional(idioma)}…
                    </p>
                  )}
                  {traducaoErro && !traduzindoIA && (
                    <p className="rounded border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
                      {traducaoErro}
                    </p>
                  )}
                  {traducaoResultado && !traduzindoIA && (
                    <div className="flex flex-col gap-3">
                      {traducaoResultado.slogan !== undefined && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Slogan
                          </p>
                          <p className="mt-1.5 text-xs text-foreground">{traducaoResultado.slogan}</p>
                        </div>
                      )}
                      {Object.entries(traducaoResultado.secoes).map(([idSecao, textos]) => (
                        <div key={idSecao} className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            {skin.secoes.find((s) => s.id === idSecao)?.nome ?? idSecao}
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {textos.rotulo !== undefined && <li>Rótulo: {textos.rotulo}</li>}
                            {textos.titulo !== undefined && <li>Título: {textos.titulo}</li>}
                            {textos.texto !== undefined && <li>Texto: {textos.texto}</li>}
                            {textos.cta !== undefined && <li>CTA: {textos.cta}</li>}
                            {textos.ctaSecundaria !== undefined && (
                              <li>CTA secundária: {textos.ctaSecundaria}</li>
                            )}
                            {textos.itens && textos.itens.length > 0 && (
                              <li>
                                Itens:
                                <ul className="pl-2 text-ink-muted">
                                  {textos.itens.map((item, i) =>
                                    Object.keys(item).length === 0 ? null : (
                                      <li key={i}>
                                        {[item.titulo, item.subtitulo, item.detalhe, item.texto]
                                          .filter(Boolean)
                                          .join(" — ")}
                                      </li>
                                    ),
                                  )}
                                </ul>
                              </li>
                            )}
                          </ul>
                        </div>
                      ))}
                      {traducaoResultado.servicos.some((s) => Object.keys(s).length > 0) && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Serviços
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {traducaoResultado.servicos.map((servico, i) =>
                              Object.keys(servico).length === 0 ? null : (
                                <li key={i}>
                                  {servico.nome && <span className="font-medium">{servico.nome}</span>}
                                  {servico.precoPrefixo && (
                                    <span className="text-ink-muted"> — {servico.precoPrefixo}</span>
                                  )}
                                  {servico.descricao && (
                                    <span className="text-ink-muted"> — {servico.descricao}</span>
                                  )}
                                </li>
                              ),
                            )}
                          </ul>
                        </div>
                      )}
                      {traducaoResultado.depoimentos.some((d) => Object.keys(d).length > 0) && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Depoimentos
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {traducaoResultado.depoimentos.map((dep, i) =>
                              !dep.texto ? null : <li key={i}>{dep.texto}</li>,
                            )}
                          </ul>
                        </div>
                      )}
                      <p className="text-[11px] text-ink-muted">
                        Aplicar só muda o rascunho do editor — nada é publicado sem Salvar.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
                  {traducaoErro && !traduzindoIA && (
                    <Button onClick={handleConfirmarTraducao} className="!px-3 !py-1.5 text-xs">
                      Tentar de novo
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={handleDescartarSugestao}
                    className="rounded border border-line px-3 py-1.5 text-xs text-ink-muted hover:text-foreground"
                  >
                    Descartar
                  </button>
                  {traducaoResultado && !traduzindoIA && (
                    <Button onClick={handleAplicarTraducao} className="!px-3 !py-1.5 text-xs">
                      Aplicar tradução
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 text-sm">
                  {gerandoIA && (
                    <p className="py-6 text-center text-ink-muted">
                      Gerando sugestões para {registro.nome}…
                    </p>
                  )}
                  {iaErro && !gerandoIA && (
                    <p className="rounded border border-critical/30 bg-critical/10 px-3 py-2 text-xs text-critical">
                      {iaErro}
                    </p>
                  )}
                  {sugestao && !gerandoIA && (
                    <div className="flex flex-col gap-3">
                      <div className="rounded border border-line bg-surface-2 p-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                          Tema
                        </p>
                        <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                          <li>
                            {temaCalibrado(skin) ? "Variante" : "Preset"}:{" "}
                            {skin.themePresets.find((p) => p.id === sugestao.themeId)?.nome ??
                              sugestao.themeId}
                          </li>
                          {tema.corSite && <li>Cor do site: continua a que você escolheu</li>}
                          {temaCalibrado(skin) ? (
                            !tema.corSite && <>
                              <li className="flex items-center gap-1.5">
                                Comida (quente):
                                <span
                                  className="inline-block h-3.5 w-3.5 rounded-full border border-line"
                                  style={{ backgroundColor: sugestao.quente }}
                                />
                                <code className="font-mono">{sugestao.quente}</code>
                              </li>
                              <li className="flex items-center gap-1.5">
                                Sistema (frio):
                                <span
                                  className="inline-block h-3.5 w-3.5 rounded-full border border-line"
                                  style={{ backgroundColor: sugestao.frio }}
                                />
                                <code className="font-mono">{sugestao.frio}</code>
                              </li>
                            </>
                          ) : (
                            <>
                              {!tema.corSite && (
                                <li className="flex items-center gap-1.5">
                                  Cor dos botões:
                                  <span
                                    className="inline-block h-3.5 w-3.5 rounded-full border border-line"
                                    style={{ backgroundColor: sugestao.destaque }}
                                  />
                                  <code className="font-mono">{sugestao.destaque}</code>
                                </li>
                              )}
                              <li>
                                Fonte dos títulos:{" "}
                                {getFonte(sugestao.fonteDisplay)?.nome ?? sugestao.fonteDisplay}
                              </li>
                              <li>Animação: {sugestao.animacao}</li>
                            </>
                          )}
                        </ul>
                      </div>
                      {sugestao.lancheriaTextos && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Textos
                          </p>
                          {sugestao.lancheriaTextos.heroTitulo !== undefined && (
                            <p className="mt-1.5 text-xs text-foreground">
                              <span className="text-ink-muted">Título de abertura:</span>{" "}
                              {sugestao.lancheriaTextos.heroTitulo}
                            </p>
                          )}
                          {sugestao.lancheriaTextos.heroDescricao !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">Descrição de abertura:</span>{" "}
                              {sugestao.lancheriaTextos.heroDescricao}
                            </p>
                          )}
                          {sugestao.lancheriaTextos.historiaTitulo !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">Título da história:</span>{" "}
                              {sugestao.lancheriaTextos.historiaTitulo}
                            </p>
                          )}
                          {sugestao.lancheriaTextos.historia !== undefined && (
                            <ul className="mt-1 flex flex-col gap-0.5 pl-2 text-xs text-ink-muted">
                              {sugestao.lancheriaTextos.historia.map((paragrafo, i) => (
                                <li key={i}>{paragrafo}</li>
                              ))}
                            </ul>
                          )}
                          {sugestao.lancheriaTextos.carimbo !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">Carimbo:</span>{" "}
                              {sugestao.lancheriaTextos.carimbo}
                            </p>
                          )}
                        </div>
                      )}
                      {sugestao.lanches && sugestao.lanches.length > 0 && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Lanches
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {sugestao.lanches.map((lanche, i) => (
                              <li key={i}>{lanche.nome}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {sugestao.extras && sugestao.extras.length > 0 && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Bebidas e acompanhamentos
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {sugestao.extras.map((extra, i) => (
                              <li key={i}>{extra.nome}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {(sugestao.slogan !== undefined ||
                        sugestao.descricao !== undefined ||
                        sugestao.heroRotulo !== undefined ||
                        sugestao.heroCta !== undefined ||
                        sugestao.heroCtaSecundaria !== undefined) && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Textos
                          </p>
                          {sugestao.slogan !== undefined && (
                            <p className="mt-1.5 text-xs text-foreground">
                              <span className="text-ink-muted">Slogan:</span> {sugestao.slogan}
                            </p>
                          )}
                          {sugestao.descricao !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">Descrição:</span>{" "}
                              {sugestao.descricao}
                            </p>
                          )}
                          {sugestao.heroRotulo !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">Rótulo do hero:</span>{" "}
                              {sugestao.heroRotulo}
                            </p>
                          )}
                          {sugestao.heroCta !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">CTA do hero:</span>{" "}
                              {sugestao.heroCta}
                            </p>
                          )}
                          {sugestao.heroCtaSecundaria !== undefined && (
                            <p className="mt-1 text-xs text-foreground">
                              <span className="text-ink-muted">CTA secundária do hero:</span>{" "}
                              {sugestao.heroCtaSecundaria}
                            </p>
                          )}
                          {sugestao.heroItens && sugestao.heroItens.length > 0 && (
                            <ul className="mt-1 flex flex-col gap-0.5 pl-2 text-xs text-ink-muted">
                              {sugestao.heroItens.map((item, i) => (
                                <li key={i}>
                                  {[item.titulo, item.subtitulo, item.detalhe, item.texto]
                                    .filter(Boolean)
                                    .join(" — ")}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                      {sugestao.titulosSecoes &&
                        Object.keys(sugestao.titulosSecoes).length > 0 && (
                          <div className="rounded border border-line bg-surface-2 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                              Títulos de seções
                            </p>
                            <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                              {Object.entries(sugestao.titulosSecoes).map(([idSecao, titulo]) => (
                                <li key={idSecao}>
                                  <span className="text-ink-muted">
                                    {skin.secoes.find((s) => s.id === idSecao)?.nome ?? idSecao}:
                                  </span>{" "}
                                  {titulo}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      {sugestao.textosSecoes &&
                        Object.keys(sugestao.textosSecoes).length > 0 && (
                          <div className="rounded border border-line bg-surface-2 p-3">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                              Textos de seções
                            </p>
                            <ul className="mt-1.5 flex flex-col gap-2 text-xs text-foreground">
                              {Object.entries(sugestao.textosSecoes).map(([idSecao, textos]) => (
                                <li key={idSecao}>
                                  <span className="font-medium">
                                    {skin.secoes.find((s) => s.id === idSecao)?.nome ?? idSecao}
                                  </span>
                                  <ul className="mt-0.5 flex flex-col gap-0.5 pl-2 text-ink-muted">
                                    {textos.rotulo !== undefined && (
                                      <li>Rótulo: {textos.rotulo}</li>
                                    )}
                                    {textos.titulo !== undefined && (
                                      <li>Título: {textos.titulo}</li>
                                    )}
                                    {textos.texto !== undefined && <li>Texto: {textos.texto}</li>}
                                    {textos.cta !== undefined && <li>CTA: {textos.cta}</li>}
                                    {textos.ctaSecundaria !== undefined && (
                                      <li>CTA secundária: {textos.ctaSecundaria}</li>
                                    )}
                                    {textos.itens && textos.itens.length > 0 && (
                                      <li>
                                        Itens:
                                        <ul className="pl-2">
                                          {textos.itens.map((item, i) => (
                                            <li key={i}>
                                              {[item.titulo, item.subtitulo, item.detalhe, item.texto]
                                                .filter(Boolean)
                                                .join(" — ")}
                                            </li>
                                          ))}
                                        </ul>
                                      </li>
                                    )}
                                  </ul>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      {sugestao.servicos && sugestao.servicos.length > 0 && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Serviços
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {sugestao.servicos.map((servico, i) => (
                              <li key={i}>
                                <span className="font-medium">{servico.nome}</span>
                                {servico.descricao && (
                                  <span className="text-ink-muted"> — {servico.descricao}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {sugestao.depoimentos && sugestao.depoimentos.length > 0 && (
                        <div className="rounded border border-line bg-surface-2 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                            Depoimentos
                          </p>
                          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-foreground">
                            {sugestao.depoimentos.map((dep, i) => (
                              <li key={i}>
                                <span className="text-ink-muted">{dep.autor}:</span> {dep.texto}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <p className="text-[11px] text-ink-muted">
                        Aplicar só muda o rascunho do editor — nada é publicado sem Salvar.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
                  {iaErro && !gerandoIA && (
                    <Button onClick={handleConfirmarNivel} className="!px-3 !py-1.5 text-xs">
                      Tentar de novo
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={handleDescartarSugestao}
                    className="rounded border border-line px-3 py-1.5 text-xs text-ink-muted hover:text-foreground"
                  >
                    Descartar
                  </button>
                  {sugestao && !gerandoIA && (
                    <Button onClick={handleAplicarSugestao} className="!px-3 !py-1.5 text-xs">
                      Aplicar sugestões
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Botão flutuante que abre o painel no celular. */}
      {!painelAberto && !sorteando && (
        <button
          type="button"
          onClick={() => setPainelAberto(true)}
          className="fixed bottom-4 right-4 z-40 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-ink shadow-lg md:hidden"
        >
          Editar
        </button>
      )}
    </div>
  );
}
