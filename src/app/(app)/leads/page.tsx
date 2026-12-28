"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/Button";
import { CotaIndicador, cotaEsgotada } from "@/components/CotaIndicador";
import { CapturasLoteAcao } from "@/components/capturas/CapturasLoteAcao";
import { GerarDemosLoteDialog } from "@/components/GerarDemosLoteDialog";
import { CabecalhoBusca } from "@/components/CabecalhoBusca";
import { LeadCard } from "@/components/LeadCard";
import { LegendaStatus } from "@/components/StatusBadge";
import { GRADE_DENSIDADE, SeletorDensidade } from "@/components/SeletorDensidade";
import { usePreferenciasListas } from "@/components/usePreferenciasListas";
import { PrecificacaoCard, PrecificacaoCardSkeleton } from "@/components/PrecificacaoCard";
import { RadarSweep } from "@/components/RadarSweep";
import { Skeleton, SkeletonRows } from "@/components/Skeleton";
import { ApiError, api, type TermoLocalResponse } from "@/lib/api-client";
import { agruparPorBusca } from "@/lib/buscas/agrupar";
import { penetracaoParaLead } from "@/lib/buscas/penetracao";
import type { Busca } from "@/lib/buscas/types";
import type { FiltroPresenca } from "@/lib/config";
import type { NomesUsuarios } from "@/lib/contato-selo";
import type { UsoUsuario } from "@/lib/costs";
import { formatDateTime } from "@/lib/format";
import { argumentoForte } from "@/lib/leads/penetracao";
import { calculaScore } from "@/lib/leads/score";
import type { Lead, LeadStatus } from "@/lib/leads/types";
import { textoDeBusca } from "@/lib/texto";

/** Quantos leads (por lista/grupo) ganham o 🎯 na ordenação por prioridade. */
const TOP_SCORE_N = 3;

/** IDs dos leads mais bem pontuados dentro da lista dada (badge 🎯 do card). */
function topScoreIds(leads: Lead[], n = TOP_SCORE_N): Set<string> {
  return new Set(
    [...leads]
      .filter((lead) => !lead.descartado)
      .sort((a, b) => calculaScore(b) - calculaScore(a))
      .slice(0, n)
      .map((lead) => lead.placeId),
  );
}

/** Descartados sempre no fim; por prioridade ordena o resto por score desc. */
function ordenarPorPrioridade(leads: Lead[]): Lead[] {
  return [...leads].sort(
    (a, b) =>
      Number(a.descartado === true) - Number(b.descartado === true) ||
      calculaScore(b) - calculaScore(a) ||
      b.criadoEm.localeCompare(a.criadoEm),
  );
}

const STATUS_OPTIONS: Array<{ value: LeadStatus | ""; label: string }> = [
  { value: "", label: "Todos os status" },
  { value: "novo", label: "Novo" },
  { value: "contactado", label: "Contactado" },
  { value: "respondeu", label: "Respondeu" },
  { value: "fechado", label: "Fechado" },
];

const PRESENCA_OPTIONS: Array<{ value: FiltroPresenca; label: string }> = [
  { value: "qualquer", label: "Qualquer" },
  { value: "com", label: "Com" },
  { value: "sem", label: "Sem" },
];

const AUTO_ENRICH_MAX = 5;
const QUANTIDADE_MAX = 40;
/** Posição de scroll da lista, para restaurar ao voltar da ficha. */
const SCROLL_KEY = "radar:leads:scroll";
/**
 * Marca gravada só no instante em que o operador SAI de `/leads` para a
 * ficha de um lead (`LeadCard`, via `onAbrirFicha`) — é o único jeito
 * confiável de diferenciar "voltando da ficha" de qualquer outra chegada em
 * `/leads` (nav inferior, aba nova, deep link). `SCROLL_KEY` sozinho não
 * bastava: ele é reescrito a cada scroll e nunca é limpo, então uma vez
 * rolada a lista, QUALQUER entrada em `/leads` reaplicava a posição antiga
 * — inclusive tocar "Leads" na nav inferior vindo de outra aba, que deveria
 * abrir no topo. Consumida (lida e apagada) uma vez só, no mount que decide
 * restaurar ou não.
 */
const VOLTA_DA_FICHA_KEY = "radar:leads:volta-da-ficha";
/**
 * Última querystring da lista (filtros, ordenação, agrupamento aberto,
 * grupo ativo) — navegação hierárquica (ficha → Leads) sempre aponta pra
 * "/leads" fixo, sem querystring; é esta chave que devolve o operador pro
 * estado exato de onde saiu, em vez de resetar pros filtros default.
 */
const QUERY_KEY = "radar:leads:query";

/** Placeholder do nome da busca, espelhando o default do servidor. */
function nomeDefaultHint(nicho: string): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  return `${nicho || "nicho"} ${dd}/${mm}`;
}

interface LeadFiltersState {
  status: LeadStatus | "";
  temSite: FiltroPresenca;
  temTelefone: FiltroPresenca;
  soFavoritos: boolean;
  buscaId?: string;
}

/** Fetcher puro (não mexe em estado) — reaproveitado pelo efeito de filtro e pela busca. */
function fetchLeads(filters: LeadFiltersState): Promise<Lead[]> {
  return api
    .listLeads({
      status: filters.status,
      temSite: filters.temSite,
      temTelefone: filters.temTelefone,
      buscaId: filters.buscaId,
      favorito: filters.soFavoritos ? "1" : undefined,
    })
    .then((res) => res.leads);
}

/**
 * Enriquecimento automático em série via POST /enrich (cada chamada passa
 * pelo reserveQuota do servidor). Para no teto ou no primeiro erro e
 * devolve o resumo do que aconteceu.
 */
async function autoEnrichSerial(
  leads: Lead[],
  n: number,
): Promise<{ feitos: number; alvo: number; parou?: string }> {
  const alvos = leads.filter((lead) => !lead.enriquecido).slice(0, n);
  let feitos = 0;
  for (const lead of alvos) {
    try {
      await api.enrichLead(lead.placeId);
      feitos += 1;
    } catch (error) {
      if (error instanceof ApiError && error.code === "quota_exceeded") {
        return { feitos, alvo: alvos.length, parou: "teto mensal atingido" };
      }
      return {
        feitos,
        alvo: alvos.length,
        parou: error instanceof ApiError ? error.message : "erro no enriquecimento",
      };
    }
  }
  return { feitos, alvo: alvos.length };
}

/** Penetração do nicho dele é >60% — badge "argumento forte" no card. */
function leadArgumentoForte(lead: Lead, buscas: Busca[]): boolean {
  const info = penetracaoParaLead(lead, buscas);
  return info !== undefined && argumentoForte(info.penetracao);
}

/** Dado principal da linha colapsada do bloco de Penetração de site. */
function resumoPenetracao(penetracao: NonNullable<Busca["penetracao"]>): string {
  return penetracao.percentuais ? `${penetracao.percentuais.comSiteProprio}% com site` : "amostra pequena";
}

export default function LeadsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Carregando…</p>}>
      <LeadsPageInner />
    </Suspense>
  );
}

function LeadsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ── Estado da LISTA na URL (voltar da ficha restaura tudo) ────────────
  const buscaId = searchParams.get("buscaId") ?? undefined;
  const buscaNome = searchParams.get("buscaNome") ?? undefined;
  const status = (searchParams.get("status") ?? "") as LeadStatus | "";
  const temSite = (searchParams.get("site") ?? "qualquer") as FiltroPresenca;
  const temTelefone = (searchParams.get("tel") ?? "qualquer") as FiltroPresenca;
  const soFavoritos = searchParams.get("fav") === "1";
  const agrupar = searchParams.get("plano") !== "1";
  const ordem = (searchParams.get("ordem") ?? "recentes") as "recentes" | "prioridade";

  // Grupos dobrados e densidade NÃO moram na URL: são preferência do
  // usuário, persistida no doc dele (ver "Compactação de /leads e /buscas").
  const {
    preferencias,
    pronto,
    densidadeDe,
    alternarGrupoLista,
    definirDensidadeLista,
    blocoAberto,
    alternarBloco,
  } = usePreferenciasListas();
  const fechados = useMemo(
    () => new Set(preferencias?.gruposFechados.leads ?? []),
    [preferencias],
  );

  function updateParams(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    const qs = params.toString();
    router.replace(qs ? `/leads?${qs}` : "/leads", { scroll: false });
  }

  /** Grava o param com o valor, ou remove quando é o default (URL limpa). */
  function setParam(key: string, value: string | null) {
    updateParams((params) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
  }

  // Busca por nome: local, sobre os leads já carregados. O texto mora no
  // estado (digitar não pode esperar a rota) e é espelhado em `?q=` sem
  // navegar, para a volta da ficha encontrar a mesma lista.
  const [procura, setProcura] = useState(() => searchParams.get("q") ?? "");
  function procurarPorNome(texto: string) {
    setProcura(texto);
    const params = new URLSearchParams(window.location.search);
    if (texto.trim()) params.set("q", texto);
    else params.delete("q");
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/leads?${qs}` : "/leads");
  }

  const [leads, setLeads] = useState<Lead[] | null>(null);
  // null = ainda não carregou (distinto de "carregou e não tem nenhuma") —
  // é o que deixa a lista e o grupo esperarem o dado de verdade antes do
  // primeiro desenho, em vez de mostrar "sem argumento forte"/"sem
  // penetração" e trocar depois (ver "Deslocamento de layout" no
  // ARCHITECTURE.md).
  const [buscas, setBuscas] = useState<Busca[] | null>(null);
  const [nomes, setNomes] = useState<NomesUsuarios>({});
  const [erroLista, setErroLista] = useState<string | null>(null);

  // `?nicho=`/`?regiao=` na URL são o PRÉ-PREENCHIMENTO vindo de /mundo
  // ("abra a busca deste país neste nicho") — lidos no valor INICIAL do
  // campo, não empurrados por efeito depois do primeiro desenho. A BUSCA
  // não é disparada em hipótese nenhuma: ela é request pago e continua
  // atrás do clique em "Buscar", com reserveQuota no servidor.
  const [nicho, setNicho] = useState(() => searchParams.get("nicho") ?? "");
  const [subNicho, setSubNicho] = useState("");
  const [regiao, setRegiao] = useState(() => searchParams.get("regiao") ?? "");
  /** A região pré-preenchida, guardada porque o param some da URL logo depois. */
  const regiaoPrefill = useRef(searchParams.get("regiao") ?? "");
  const [nomeBusca, setNomeBusca] = useState("");
  const [quantidade, setQuantidade] = useState(20);
  const [soSemSite, setSoSemSite] = useState(false);
  const [autoEnrich, setAutoEnrich] = useState(false);
  const [autoEnrichN, setAutoEnrichN] = useState(3);
  const [buscando, setBuscando] = useState(false);
  const [buscaMsg, setBuscaMsg] = useState<string | null>(null);
  const [buscaAviso, setBuscaAviso] = useState<string | null>(null);
  const [buscaErro, setBuscaErro] = useState<string | null>(null);

  // "Buscando em: X" — região resolvida pelo geocoding (com cache no servidor).
  const [regiaoDefault, setRegiaoDefault] = useState("");
  const [regiaoResolvida, setRegiaoResolvida] = useState<string | null>(null);
  const [regiaoErro, setRegiaoErro] = useState<string | null>(null);

  // Sugestão de termo local (só para região de país não-lusófono, com IA
  // disponível): dica discreta e dispensável abaixo do campo de nicho.
  const [nichoDefault, setNichoDefault] = useState("");
  const [termoLocal, setTermoLocal] = useState<TermoLocalResponse | null>(null);
  const [termoLocalDispensado, setTermoLocalDispensado] = useState(false);

  // Análise de grupo com IA (só existe na página de um grupo, buscaId setado).
  const [iaDisponivel, setIaDisponivel] = useState(false);
  const [analisando, setAnalisando] = useState(false);
  const [iaErro, setIaErro] = useState<string | null>(null);

  // Diálogo "Gerar demos em lote" (só existe na página de um grupo, buscaId setado).
  const [loteAberto, setLoteAberto] = useState(false);
  // Confirmação persistente do último lote — o diálogo pode fechar sozinho
  // antes do operador ter tempo de ler algo DENTRO dele (ver GerarDemosLoteDialog).
  const [loteMsg, setLoteMsg] = useState<string | null>(null);

  // Cota individual de buscas — indicador permanente, atualizado após cada busca.
  const [cotaBuscas, setCotaBuscas] = useState<UsoUsuario | null>(null);
  function recarregarCotaBuscas() {
    api
      .getCotas()
      .then(({ buscas: uso }) => setCotaBuscas(uso))
      .catch(() => {
        // indicador é cortesia — o bloqueio real é do servidor
      });
  }

  const filters: LeadFiltersState = { status, temSite, temTelefone, soFavoritos, buscaId };

  useEffect(() => {
    let ignore = false;
    fetchLeads({ status, temSite, temTelefone, soFavoritos, buscaId })
      .then((data) => {
        if (ignore) return;
        setLeads(data);
        setErroLista(null);
      })
      .catch((error) => {
        if (ignore) return;
        setErroLista(error instanceof ApiError ? error.message : "Falha ao carregar leads.");
      });
    return () => {
      ignore = true;
    };
  }, [status, temSite, temTelefone, soFavoritos, buscaId]);

  useEffect(() => {
    let ignore = false;
    api
      .listBuscas()
      .then(({ buscas: data }) => {
        if (!ignore) setBuscas(data);
      })
      .catch(() => {
        // agrupamento/cores degradam para a lista plana; sem erro fatal —
        // mas precisa sair de `null`, senão a lista fica presa no esqueleto.
        if (!ignore) setBuscas([]);
      });
    api
      .getConfig()
      .then(({ config }) => {
        if (!ignore) {
          setRegiaoDefault(config.regiao);
          setNichoDefault(config.nicho);
        }
      })
      .catch(() => {
        // placeholder fica genérico; a busca ainda resolve no servidor
      });
    api
      .iaStatus()
      .then(({ disponivel }) => {
        if (!ignore) setIaDisponivel(disponivel);
      })
      .catch(() => {
        if (!ignore) setIaDisponivel(false);
      });
    api
      .getCotas()
      .then(({ buscas: uso }) => {
        if (!ignore) setCotaBuscas(uso);
      })
      .catch(() => {
        // indicador é cortesia — o bloqueio real é do servidor
      });
    api
      .listNomesUsuarios()
      .then(({ usuarios }) => {
        if (!ignore) {
          setNomes(Object.fromEntries(usuarios.map((u) => [u.id, u.nome])));
        }
      })
      .catch(() => {
        // selo cai no fallback "usuário removido" — não é bloqueante
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function analisarGrupoComIA() {
    if (!buscaId || analisando) return;
    setAnalisando(true);
    setIaErro(null);
    try {
      const { busca: atualizada } = await api.gerarAnaliseBusca(buscaId);
      setBuscas((atual) => (atual ?? []).map((b) => (b.id === atualizada.id ? atualizada : b)));
    } catch (error) {
      if (error instanceof ApiError && error.code === "quota_exceeded") {
        setIaErro(
          `Teto mensal atingido para ${error.extra.sku} (${error.extra.used}/${error.extra.cap} em ${error.extra.period}).`,
        );
      } else {
        setIaErro(error instanceof ApiError ? error.message : "Falha ao analisar com IA.");
      }
    } finally {
      setAnalisando(false);
    }
  }

  /** Mescla um lead atualizado na lista local (ex.: demo criada em lote) sem refetch. */
  function atualizarLeadLocal(lead: Lead) {
    setLeads((atual) => atual?.map((l) => (l.placeId === lead.placeId ? lead : l)) ?? atual);
  }

  // Resolve a região efetiva (campo ou default da config) para mostrar
  // "Buscando em: X" antes de confirmar. Roda no blur do campo e quando o
  // default carrega; o cache do servidor faz o hit custar zero.
  function resolverRegiao(texto: string) {
    const efetiva = texto.trim() || regiaoDefault.trim();
    if (!efetiva) {
      setRegiaoResolvida(null);
      return;
    }
    setRegiaoErro(null);
    api
      .geocode(efetiva)
      .then((geo) => setRegiaoResolvida(geo.endereco))
      .catch((error) => {
        setRegiaoResolvida(null);
        setRegiaoErro(
          error instanceof ApiError && error.code === "validation_error"
            ? `Região não encontrada: "${efetiva}".`
            : null, // erro transitório: some em silêncio, a busca reporta
        );
      });
  }

  // Hint "Buscando em: X" da região que o formulário vai usar sem ninguém
  // digitar nada: a PRÉ-PREENCHIDA (chegada de /mundo), quando houver, ou a
  // default da config. Mesmo geocode de sempre, com o cache permanente do
  // servidor — e nada além do hint: nenhuma busca sai daqui.
  useEffect(() => {
    const alvo = regiaoPrefill.current || regiaoDefault;
    if (!alvo) return;
    let ignore = false;
    api
      .geocode(alvo)
      .then((geo) => {
        if (!ignore) setRegiaoResolvida((atual) => atual ?? geo.endereco);
      })
      .catch(() => {
        // silencioso: o campo em branco só perde o hint
      });
    return () => {
      ignore = true;
    };
  }, [regiaoDefault]);

  // Sugestão de termo local: debounce (o usuário ainda está digitando o
  // nicho) + guard de região válida — sem isso, cada tecla dispararia uma
  // chamada (cacheada no servidor, mas ainda assim desnecessária aqui).
  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(() => {
      if (ignore) return;
      const nichoEfetivo = nicho.trim() || nichoDefault.trim();
      if (!regiaoResolvida || regiaoErro || !nichoEfetivo) {
        setTermoLocal(null);
        return;
      }
      api
        .termoLocal(nichoEfetivo, regiao.trim() || regiaoDefault.trim())
        .then((res) => {
          if (ignore) return;
          // Sugestão igual ao nicho já digitado (ex.: acabou de aplicá-la) —
          // nada a sugerir, evita o loop "clicar aplica → dispara de novo".
          if (res.disponivel && res.termo.trim().toLowerCase() === nichoEfetivo.toLowerCase()) {
            setTermoLocal(null);
            return;
          }
          setTermoLocal(res);
          setTermoLocalDispensado(false);
        })
        .catch(() => {
          if (!ignore) setTermoLocal(null);
        });
    }, 600);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [nicho, nichoDefault, regiao, regiaoDefault, regiaoResolvida, regiaoErro]);

  function aplicarTermoLocal() {
    if (termoLocal?.disponivel) {
      setNicho(termoLocal.termo);
      setTermoLocalDispensado(true);
    }
  }

  // ── Restauração da querystring: "/leads" limpo (chegada hierárquica da
  // ficha) recupera os últimos filtros/ordenação/grupo desta sessão, em vez
  // de resetar pro default. Uma URL já com params (deep link de /buscas,
  // por exemplo) nunca é sobrescrita — só o mount inicial em branco dispara
  // a restauração; qualquer alteração de filtro depois disso só grava.
  //
  // `querystringPronta` fica falsa enquanto o `router.replace` do restauro
  // não voltou com a URL final — a rolagem (abaixo) depende disto: sem
  // esperar, ela podia assentar numa /leads AINDA sem `buscaId` (a versão
  // limpa, de passagem, antes do replace aplicar), medindo uma altura menor
  // do que a que a tela realmente vai ter quando "Mostrando leads da
  // busca"/Precificação entrarem.
  const [querystringPronta, setQuerystringPronta] = useState(false);
  const queryInicial = useRef(true);
  useEffect(() => {
    const qs = searchParams.toString();
    if (queryInicial.current) {
      queryInicial.current = false;
      if (!qs) {
        const salvo = sessionStorage.getItem(QUERY_KEY);
        if (salvo) {
          // Uma vez, no mount: o campo segue a URL que está sendo restaurada.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setProcura(new URLSearchParams(salvo).get("q") ?? "");
          router.replace(`/leads?${salvo}`, { scroll: false });
          return; // não marca pronta agora — o efeito roda de novo quando a URL chegar
        }
      }
    }
    if (qs) sessionStorage.setItem(QUERY_KEY, qs);
    else sessionStorage.removeItem(QUERY_KEY);
    setQuerystringPronta(true);
  }, [searchParams, router]);

  // Consumo dos params de pré-preenchimento: resolve a região pro hint
  // "Buscando em: X" (o mesmo geocode cacheado que a página já faz sozinha
  // pela região default) e APAGA os dois params da URL. Eles descrevem uma
  // chegada, não um estado da lista — deixados ali ficariam grudados no
  // `QUERY_KEY` e repreencheriam o formulário em toda visita futura.
  const prefillConsumido = useRef(false);
  useEffect(() => {
    if (prefillConsumido.current) return;
    if (!searchParams.has("nicho") && !searchParams.has("regiao")) return;
    prefillConsumido.current = true;
    updateParams((params) => {
      params.delete("nicho");
      params.delete("regiao");
    });
    // `updateParams` é função do corpo do componente (recriada a cada
    // render) e o efeito roda uma vez só, guardado pelo ref — listá-la nas
    // dependências só faria o efeito reavaliar à toa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // ── Scroll restoration: SÓ volta da ficha, e só depois de tudo assentar ──
  // As causas do "abre rolado" achadas ao reproduzir: (1) a leitura de
  // SCROLL_KEY não distinguia "voltando da ficha" de qualquer outra chegada
  // em /leads — corrigido com VOLTA_DA_FICHA_KEY, gravada só por quem SAI
  // daqui para uma ficha (ver onAbrirFicha em LeadCard); (2) a restauração
  // disparava assim que `leads` chegava, antes de `querystringPronta`/
  // `buscas`/densidade resolverem e do navegador pintar a altura FINAL da
  // grade — dava scrollTo numa página ainda curta (ex.: "Mostrando leads da
  // busca"/Precificação nem tinham entrado, porque a URL ainda não tinha
  // voltado o `buscaId`), que o navegador recorta pro scroll máximo do
  // instante, não o do tamanho final. Preso ao mesmo trio que decide se a
  // grade sai do esqueleto, mais `querystringPronta`, e a duas rAF de folga
  // pra garantir que o layout do conteúdo real já assentou.
  const scrollRestaurado = useRef(false);
  useEffect(() => {
    if (scrollRestaurado.current) return;
    if (!querystringPronta || leads === null || buscas === null || !pronto) return;
    scrollRestaurado.current = true;
    if (sessionStorage.getItem(VOLTA_DA_FICHA_KEY) !== "1") return;
    sessionStorage.removeItem(VOLTA_DA_FICHA_KEY);
    const salvo = sessionStorage.getItem(SCROLL_KEY);
    if (!salvo) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo(0, Number(salvo));
      });
    });
  }, [querystringPronta, leads, buscas, pronto]);

  function onLeadChange(updated: Lead) {
    setLeads((current) =>
      current
        ? current.map((lead) => (lead.placeId === updated.placeId ? updated : lead))
        : current,
    );
  }

  /**
   * Único ponto que grava VOLTA_DA_FICHA_KEY e SCROLL_KEY — ver o comentário
   * na constante. A posição É capturada AQUI, na hora de sair (não por um
   * listener de scroll contínuo, que era a terceira causa achada ao
   * reproduzir): a navegação em si dispara um scroll pra 0 no MESMO
   * `window`, e um listener sempre ligado grava esse 0 por cima de qualquer
   * posição real antes de a página antiga acabar de desmontar — a
   * restauração então "funcionava", só que sempre voltava pro topo.
   */
  function marcarVoltaDaFicha() {
    sessionStorage.setItem(VOLTA_DA_FICHA_KEY, "1");
    sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
  }

  // Guarda sincrona contra reenvio (toque duplo/triplo no mobile antes do
  // re-render desabilitar o botão): checada e setada ANTES de qualquer
  // await, então nenhuma segunda chamada síncrona passa.
  const buscandoRef = useRef(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (buscandoRef.current) return;
    buscandoRef.current = true;
    setBuscando(true);
    setBuscaMsg(null);
    setBuscaAviso(null);
    setBuscaErro(null);
    try {
      const body: Parameters<typeof api.search>[0] = {};
      if (nicho.trim()) body.nicho = nicho.trim();
      if (subNicho.trim()) body.subNicho = subNicho.trim();
      if (regiao.trim()) body.regiao = regiao.trim();
      if (nomeBusca.trim()) body.nome = nomeBusca.trim();
      body.quantidade = Math.min(Math.max(quantidade, 1), QUANTIDADE_MAX);
      if (soSemSite) body.soSemSite = true;
      const result = await api.search(body);
      setRegiaoResolvida(result.regiaoResolvida);

      const partes = [
        `Busca "${result.busca.nome}" em ${result.regiaoResolvida}: ` +
          `${result.criados} novo(s), ${result.existentes} já existente(s) ` +
          `em ${result.paginas} página(s).`,
      ];
      if (result.aviso) setBuscaAviso(`Busca parcial: ${result.aviso}.`);
      if (autoEnrich) {
        const n = Math.min(Math.max(autoEnrichN, 1), AUTO_ENRICH_MAX);
        const resumo = await autoEnrichSerial(result.leads, n);
        if (resumo.alvo === 0) {
          partes.push("Nada a enriquecer.");
        } else if (resumo.parou) {
          setBuscaErro(
            `Enriquecimento automático parou (${resumo.parou}): ${resumo.feitos} de ${resumo.alvo} feito(s).`,
          );
        } else {
          partes.push(`${resumo.feitos} enriquecido(s) automaticamente.`);
        }
      }
      setBuscaMsg(partes.join(" "));

      const [data, buscasData] = await Promise.all([fetchLeads(filters), api.listBuscas()]);
      setLeads(data);
      setBuscas(buscasData.buscas);
      setErroLista(null);
    } catch (error) {
      if (error instanceof ApiError && error.code === "quota_exceeded") {
        setBuscaErro(
          `Teto mensal atingido para ${error.extra.sku} (${error.extra.used}/${error.extra.cap} em ${error.extra.period}).`,
        );
      } else if (error instanceof ApiError && error.code === "user_quota_exceeded") {
        const janela = error.extra.janela as string;
        const janelaLabel = janela === "dia" ? "diário" : janela === "semana" ? "semanal" : "mensal";
        setBuscaErro(
          `Limite ${janelaLabel} de buscas atingido (${error.extra.used}/${error.extra.limite}). ` +
            `Reseta em ${formatDateTime(error.extra.resetaEm as string)}.`,
        );
      } else if (error instanceof ApiError && error.code === "places_error") {
        setBuscaErro(error.message);
      } else if (error instanceof ApiError && error.code === "validation_error") {
        setBuscaErro(error.message);
      } else {
        setBuscaErro(error instanceof ApiError ? error.message : "Falha na busca.");
      }
    } finally {
      buscandoRef.current = false;
      setBuscando(false);
      recarregarCotaBuscas();
    }
  }

  const cores: Record<string, string> = Object.fromEntries(
    (buscas ?? []).map((busca) => [busca.id, busca.cor]),
  );
  const agrupado = agrupar && !buscaId;
  const alvoProcura = textoDeBusca(procura);
  const procurando = alvoProcura !== "";
  const leadsAchados = useMemo(
    () =>
      leads && alvoProcura
        ? leads.filter((lead) => textoDeBusca(lead.nome).includes(alvoProcura))
        : leads,
    [leads, alvoProcura],
  );
  const leadsOrdenados =
    ordem === "prioridade" && leadsAchados ? ordenarPorPrioridade(leadsAchados) : leadsAchados;
  const comFiltro = Boolean(
    status || temSite !== "qualquer" || temTelefone !== "qualquer" || soFavoritos || buscaId,
  );
  const grupos =
    agrupado && leadsOrdenados
      ? agruparPorBusca(leadsOrdenados, buscas ?? [], (lead) => lead.buscaId)
      : [];
  // Top da lista toda quando plana; top DENTRO de cada grupo quando agrupado.
  const topFlat = !agrupado && leadsOrdenados ? topScoreIds(leadsOrdenados) : new Set<string>();
  const buscaAtual = buscaId ? (buscas ?? []).find((b) => b.id === buscaId) : undefined;
  const densidade = densidadeDe("leads");
  const grade = `grid gap-2 ${GRADE_DENSIDADE[densidade]}`;
  // Falta `buscas` (penetração/argumento forte/cores) OU `leads` (ações em
  // lote do grupo) — nenhum dos dois pode chegar DEPOIS do primeiro desenho
  // do bloco "Mostrando leads da busca"/grade de cards, senão é exatamente o
  // "elemento que entra depois e empurra o resto" que o portão de CLS reprova.
  const prontoGrupo = buscas !== null && leads !== null;
  // Precificação e Penetração nascem colapsadas (ver blocosAbertos) — a
  // escolha de expandir é por usuário, no mesmo padrão de densidade/grupos.
  const abertoPenetracao = blocoAberto("penetracao");
  const abertoPrecificacao = blocoAberto("precificacao");

  return (
    <div className="flex flex-col gap-6">
      <div role="search">
        <label className="block text-xs font-semibold text-ink-secondary">
          Achar um lead pelo nome
          <span className="mt-1 flex items-center gap-2">
            <input
              type="text"
              value={procura}
              onChange={(event) => procurarPorNome(event.target.value)}
              placeholder="Barbearia do Zé"
              autoComplete="off"
              className="min-w-0 flex-1 rounded border border-line bg-surface-2 px-3 py-2 text-sm font-normal text-foreground outline-none focus:border-accent"
            />
            {procurando && (
              <button
                type="button"
                onClick={() => procurarPorNome("")}
                className="shrink-0 text-xs font-medium text-accent hover:underline"
              >
                Limpar
              </button>
            )}
          </span>
        </label>
        <p role="status" className="mt-1 text-xs text-ink-muted">
          {!procurando
            ? "Procura só nos leads que já temos. Não gasta cota."
            : leadsAchados === null
              ? "Procurando…"
              : `${leadsAchados.length === 1 ? "1 lead encontrado" : `${leadsAchados.length} leads encontrados`}${
                  comFiltro ? ", com os filtros ligados" : ""
                }.`}{" "}
          {procurando && comFiltro && (
            <button
              type="button"
              onClick={() =>
                updateParams((params) => {
                  for (const chave of ["status", "site", "tel", "fav", "buscaId", "buscaNome"]) {
                    params.delete(chave);
                  }
                })
              }
              className="font-medium text-accent hover:underline"
            >
              Procurar em todos
            </button>
          )}
        </p>
      </div>

      {/* Procurando um nome, o formulário de busca paga sai da frente: a lista
          sobe para junto do campo. Só escondido, para não perder o digitado. */}
      <form
        onSubmit={handleSearch}
        className={`rounded-lg border border-line bg-surface p-4 ${procurando ? "hidden" : ""}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Nova busca
          </h2>
          {cotaBuscas && <CotaIndicador titulo="Sua cota" uso={cotaBuscas} />}
        </div>
        <div className="mt-3 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              value={nicho}
              onChange={(event) => setNicho(event.target.value)}
              placeholder="Nicho (padrão: da config)"
              className="w-full rounded border border-line bg-surface-2 px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
            <input
              value={subNicho}
              onChange={(event) => setSubNicho(event.target.value)}
              placeholder="Sub-nicho (opcional)"
              className="w-full rounded border border-line bg-surface-2 px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </div>
          {termoLocal?.disponivel && !termoLocalDispensado && (
            <p className="flex items-start justify-between gap-2 rounded border border-accent/30 bg-accent/5 px-2 py-1.5 text-xs text-ink-secondary">
              <span>
                Buscando em {termoLocal.pais}: termos em {termoLocal.idioma} costumam render
                mais resultados — ex.:{" "}
                <button
                  type="button"
                  onClick={aplicarTermoLocal}
                  className="font-semibold text-accent hover:underline"
                >
                  &quot;{termoLocal.termo}&quot;
                </button>
              </span>
              <button
                type="button"
                onClick={() => setTermoLocalDispensado(true)}
                aria-label="Dispensar dica"
                className="shrink-0 text-ink-muted hover:text-foreground"
              >
                ✕
              </button>
            </p>
          )}
          <input
            value={regiao}
            onChange={(event) => setRegiao(event.target.value)}
            onBlur={(event) => resolverRegiao(event.target.value)}
            placeholder={
              regiaoDefault ? `Região (padrão: ${regiaoDefault})` : "Região (padrão: da config)"
            }
            className="w-full rounded border border-line bg-surface-2 px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
          />
          {regiaoResolvida && !regiaoErro && (
            <p className="text-xs text-ink-muted">
              Buscando em: <span className="text-ink-secondary">{regiaoResolvida}</span>{" "}
              <span aria-hidden>·</span> só resultados dentro da região
            </p>
          )}
          {regiaoErro && <p className="text-xs text-critical">{regiaoErro}</p>}
          <input
            value={nomeBusca}
            onChange={(event) => setNomeBusca(event.target.value)}
            placeholder={`Nome da busca (padrão: ${nomeDefaultHint(nicho)})`}
            className="w-full rounded border border-line bg-surface-2 px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-1 text-sm text-ink-secondary">
            <label className="flex items-center gap-2">
              <span>Novos</span>
              <input
                type="number"
                min={1}
                max={QUANTIDADE_MAX}
                value={quantidade}
                onChange={(event) =>
                  setQuantidade(
                    Math.min(Math.max(Number(event.target.value) || 1, 1), QUANTIDADE_MAX),
                  )
                }
                className="w-16 rounded border border-line bg-surface-2 px-2 py-1 text-center text-sm text-foreground outline-none focus:border-accent"
              />
              <span className="text-xs text-ink-muted">
                (pagina até juntar N inéditos; cada página = 1 request)
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={soSemSite}
                onChange={(event) => setSoSemSite(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>
                Só sem site{" "}
                <span className="text-xs text-ink-muted">
                  (qualificada: site + telefone de graça, tier Enterprise — quem tem site
                  próprio nem entra no resultado)
                </span>
              </span>
            </label>
          </div>
          <label className="flex items-center gap-2 py-1 text-sm text-ink-secondary">
            <input
              type="checkbox"
              checked={autoEnrich}
              onChange={(event) => setAutoEnrich(event.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Enriquecer os primeiros</span>
            <input
              type="number"
              min={1}
              max={AUTO_ENRICH_MAX}
              value={autoEnrichN}
              disabled={!autoEnrich}
              onChange={(event) =>
                setAutoEnrichN(
                  Math.min(Math.max(Number(event.target.value) || 1, 1), AUTO_ENRICH_MAX),
                )
              }
              className="w-14 rounded border border-line bg-surface-2 px-2 py-1 text-center text-sm text-foreground outline-none focus:border-accent disabled:opacity-50"
            />
            <span>automaticamente (máx. {AUTO_ENRICH_MAX})</span>
          </label>
          <Button type="submit" loading={buscando} disabled={cotaEsgotada(cotaBuscas)}>
            Buscar
          </Button>
        </div>
        {buscando && (
          <div className="mt-3 flex items-center gap-3 rounded border border-line bg-surface-2 p-3">
            <RadarSweep size={44} />
            <div className="min-w-0">
              <p className="text-sm text-foreground">Varrendo a região…</p>
              {regiaoResolvida && (
                <p className="truncate text-xs text-ink-muted">Buscando em: {regiaoResolvida}</p>
              )}
            </div>
          </div>
        )}
        {buscaMsg && <p className="mt-2 text-sm text-good">{buscaMsg}</p>}
        {buscaAviso && <p className="mt-2 text-sm text-warning">{buscaAviso}</p>}
        {buscaErro && <p className="mt-2 text-sm text-critical">{buscaErro}</p>}
      </form>

      {buscaId && (
        <div className="flex flex-col gap-2 rounded border border-accent/40 bg-accent/10 px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm text-ink-secondary">
              Mostrando leads da busca{" "}
              <span className="font-medium text-foreground">{buscaNome ?? buscaId}</span>
            </p>
            <button
              type="button"
              onClick={() =>
                updateParams((params) => {
                  params.delete("buscaId");
                  params.delete("buscaNome");
                })
              }
              className="shrink-0 text-xs font-medium text-accent hover:underline"
            >
              Limpar
            </button>
          </div>

          {!prontoGrupo && (
            <div className="border-t border-accent/20 pt-2">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-3 w-32" />
                <span className="flex items-center gap-1.5">
                  <Skeleton className="h-3 w-14" />
                  <span aria-hidden className="text-xs text-ink-muted">
                    {abertoPenetracao ? "▾" : "▸"}
                  </span>
                </span>
              </div>
              {abertoPenetracao && (
                <>
                  <Skeleton className="mt-1.5 h-3.5 w-11/12" />
                  <Skeleton className="mt-1 h-3 w-2/3" />
                </>
              )}
            </div>
          )}

          {prontoGrupo && buscaAtual?.penetracao && (
            <div className="border-t border-accent/20 pt-2">
              <button
                type="button"
                onClick={() => alternarBloco("penetracao")}
                aria-expanded={abertoPenetracao}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Penetração de site
                </h3>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-ink-secondary">
                  {resumoPenetracao(buscaAtual.penetracao)}
                  <span aria-hidden className="text-ink-muted">
                    {abertoPenetracao ? "▾" : "▸"}
                  </span>
                </span>
              </button>
              {abertoPenetracao && (
                <>
                  {buscaAtual.penetracao.percentuais ? (
                    <p className="mt-1 text-sm text-ink-secondary">
                      Neste nicho nesta cidade:{" "}
                      <strong className="font-semibold text-foreground">
                        {buscaAtual.penetracao.percentuais.comSiteProprio}%
                      </strong>{" "}
                      têm site próprio · {buscaAtual.penetracao.percentuais.soRedeSocial}% só rede
                      social · {buscaAtual.penetracao.percentuais.semNada}% sem presença{" "}
                      <span className="text-xs text-ink-muted">
                        (base: {buscaAtual.penetracao.total} estabelecimento
                        {buscaAtual.penetracao.total === 1 ? "" : "s"})
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-ink-muted">
                      Base pequena demais ({buscaAtual.penetracao.total} estabelecimento
                      {buscaAtual.penetracao.total === 1 ? "" : "s"} mapeado
                      {buscaAtual.penetracao.total === 1 ? "" : "s"}) para mostrar percentual.
                    </p>
                  )}
                  {buscaAtual.penetracao.desconhecidos > 0 && (
                    <p className="mt-1 text-xs text-ink-muted">
                      + {buscaAtual.penetracao.desconhecidos} lead(s) com site desconhecido (ainda
                      não enriquecido nem de busca qualificada).
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {prontoGrupo && iaDisponivel && (
            <div className="border-t border-accent/20 pt-2">
              {analisando ? (
                <p className="text-xs text-ink-muted">Analisando o grupo com IA…</p>
              ) : buscaAtual?.analiseIA ? (
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm text-ink-secondary">{buscaAtual.analiseIA.texto}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-ink-muted">
                      Gerada em {formatDateTime(buscaAtual.analiseIA.geradaEm)}
                    </span>
                    <button
                      type="button"
                      onClick={analisarGrupoComIA}
                      className="shrink-0 text-xs font-medium text-accent hover:underline"
                    >
                      Regenerar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={analisarGrupoComIA}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  ✨ Analisar com IA
                </button>
              )}
              {iaErro && <p className="mt-1 text-xs text-critical">{iaErro}</p>}
            </div>
          )}

          <div className="border-t border-accent/20 pt-2">
            <button
              type="button"
              onClick={() => {
                setLoteMsg(null);
                setLoteAberto(true);
              }}
              className="text-xs font-medium text-accent hover:underline"
            >
              🧩 Gerar demos em lote
            </button>
            {loteMsg && <p className="mt-1 text-xs text-good">{loteMsg}</p>}
          </div>

          {/* Equivalente em lote do botão da ficha: enfileira o grupo num
              disparo só e mostra o andamento agregado. */}
          {prontoGrupo && leads && <CapturasLoteAcao leads={leads} />}
        </div>
      )}

      {loteAberto && leads && (
        <GerarDemosLoteDialog
          leads={leads}
          nicho={buscaAtual?.nicho}
          iaDisponivel={iaDisponivel}
          onFechar={() => setLoteAberto(false)}
          onLeadAtualizado={atualizarLeadLocal}
          onConcluido={setLoteMsg}
        />
      )}

      {buscaId && !prontoGrupo && <PrecificacaoCardSkeleton aberto={abertoPrecificacao} />}
      {prontoGrupo && buscaAtual && (
        <PrecificacaoCard
          key={buscaAtual.id}
          nicho={buscaAtual.nicho}
          regiaoTexto={buscaAtual.regiao}
          colapsavel
          aberto={abertoPrecificacao}
          onToggleAberto={() => alternarBloco("precificacao")}
        />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(event) => setParam("status", event.target.value || null)}
          className="rounded border border-line bg-surface-2 px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={temSite}
          onChange={(event) =>
            setParam("site", event.target.value === "qualquer" ? null : event.target.value)
          }
          className="rounded border border-line bg-surface-2 px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent"
        >
          {PRESENCA_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Site próprio: {opt.label}
            </option>
          ))}
        </select>
        <select
          value={temTelefone}
          onChange={(event) =>
            setParam("tel", event.target.value === "qualquer" ? null : event.target.value)
          }
          className="rounded border border-line bg-surface-2 px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent"
        >
          {PRESENCA_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Tel: {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setParam("fav", soFavoritos ? null : "1")}
          aria-pressed={soFavoritos}
          className={`rounded border px-2 py-1.5 text-xs ${
            soFavoritos
              ? "border-warning/60 bg-warning/10 text-warning"
              : "border-line bg-surface-2 text-ink-secondary hover:text-foreground"
          }`}
        >
          ★ Favoritos
        </button>
        <select
          value={ordem}
          onChange={(event) =>
            setParam("ordem", event.target.value === "recentes" ? null : event.target.value)
          }
          className="rounded border border-line bg-surface-2 px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent"
        >
          <option value="recentes">Ordenar: mais recentes</option>
          <option value="prioridade">Ordenar: por prioridade</option>
        </select>
        {/* Densidade da grade, no lugar do antigo "≡ Compacto/Completo":
            governa a mesma coisa (quanto do card aparece) com um controle
            só, e cada botão tem largura fixa — um controle que mudasse de
            tamanho ao alternar empurraria a barra de filtros. */}
        <SeletorDensidade
          valor={densidade}
          onEscolher={(escolhida) => definirDensidadeLista("leads", escolhida)}
          desabilitado={!pronto}
        />
        {!buscaId && (
          <label className="ml-auto flex items-center gap-1.5 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={agrupar}
              onChange={(event) => setParam("plano", event.target.checked ? null : "1")}
              className="h-3.5 w-3.5 accent-[var(--accent)]"
            />
            Agrupar por busca
          </label>
        )}
      </div>

      {densidade === 4 && <LegendaStatus className="sm:hidden" />}

      {erroLista && <p className="text-sm text-critical">{erroLista}</p>}

      {leads === null || buscas === null || !pronto ? (
        <SkeletonRows count={4} className="h-24 rounded-lg border border-line" />
      ) : (leadsAchados ?? []).length === 0 ? (
        <p className="text-sm text-ink-muted">
          {procurando
            ? "Nenhum lead com esse nome."
            : "Nenhum lead encontrado. Ajuste os filtros ou faça uma busca."}
        </p>
      ) : agrupado ? (
        <div className="flex flex-col gap-3">
          {grupos.map((grupo) => {
            // Procurando, grupo com resultado aparece aberto, sem mexer na
            // dobra que a pessoa salvou.
            const fechado = !procurando && fechados.has(grupo.chave);
            const topDoGrupo = topScoreIds(grupo.itens);
            return (
              <section key={grupo.chave}>
                <CabecalhoBusca
                  titulo={grupo.titulo}
                  cor={grupo.cor}
                  busca={grupo.busca}
                  contagem={grupo.itens.length}
                  contagemTitulo="Leads deste grupo (com os filtros atuais)"
                  aberto={!fechado}
                  onToggle={() => alternarGrupoLista("leads", grupo.chave)}
                  nomes={nomes}
                />
                {!fechado && (
                  <ul className={`mt-1.5 ${grade}`}>
                    {grupo.itens.map((lead) => (
                      <li key={`${grupo.chave}-${lead.placeId}`} className="min-w-0">
                        <LeadCard
                          lead={lead}
                          cores={cores}
                          score={calculaScore(lead)}
                          destaque={topDoGrupo.has(lead.placeId)}
                          argumentoForte={leadArgumentoForte(lead, buscas ?? [])}
                          nomes={nomes}
                          densidade={densidade}
                          onChange={onLeadChange}
                          onAbrirFicha={marcarVoltaDaFicha}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <ul className={grade}>
          {(leadsOrdenados ?? []).map((lead) => (
            <li key={lead.placeId} className="min-w-0">
              <LeadCard
                lead={lead}
                cores={cores}
                score={calculaScore(lead)}
                destaque={topFlat.has(lead.placeId)}
                argumentoForte={leadArgumentoForte(lead, buscas ?? [])}
                nomes={nomes}
                densidade={densidade}
                onChange={onLeadChange}
                onAbrirFicha={marcarVoltaDaFicha}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
