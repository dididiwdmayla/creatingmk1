"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/Button";
import {
  ConfigDemoCampos,
  configDemoInicial,
  type ConfigDemo,
} from "@/components/demos/ConfigDemoCampos";
import { ApiError, api } from "@/lib/api-client";
import { AvisoJaExiste } from "@/components/demos/AvisoJaExiste";
import type { CampoIdentidadeAvulsa } from "@/lib/demos/avulsas/identidade";
import type { ResultadoImportacao } from "@/lib/demos/avulsas/googleMaps";
import type { DemoAvulsa } from "@/lib/demos/avulsas/types";
import { patchCriacaoLote } from "@/lib/demos/lote";
import { getSkin } from "@/lib/demos/registry";
import { formatDateTime } from "@/lib/format";
import { PAISES_COM_IDIOMA } from "@/lib/idioma";

/**
 * "Nova demo avulsa" — cria uma demo SEM lead associado.
 *
 * Duas metades: os MESMOS quatro seletores do diálogo de geração em lote
 * (skin, preset, efeito, modo de imagem — `ConfigDemoCampos`, componente
 * compartilhado), mais a cor do site, e os campos de identidade, digitados à mão.
 *
 * Campo de identidade deixado vazio SOME da página publicada — não cai no
 * texto de exemplo do template (ver `identidadeEmBranco` em
 * lib/demos/avulsas/identidade.ts). O nome é o único obrigatório: sem ele
 * não há título hero nem rótulo na listagem.
 *
 * Uma avulsa não vira lead, não conta em meta, não entra na penetração por
 * nicho/cidade e não aparece em /leads nem na fila de /hoje.
 */

const INPUT_CLASS =
  "w-full rounded border border-line bg-surface-2 px-2 py-1.5 text-sm text-foreground outline-none focus:border-accent";

/** Os campos de identidade, na ordem em que fazem sentido preencher. */
const CAMPOS: Array<{
  chave: CampoIdentidadeAvulsa;
  rotulo: string;
  exemplo: string;
  multilinha?: boolean;
}> = [
  { chave: "cidade", rotulo: "Cidade", exemplo: "Maringá - PR" },
  { chave: "endereco", rotulo: "Endereço", exemplo: "Av. Brasil, 2785" },
  { chave: "telefone", rotulo: "Telefone", exemplo: "(44) 3222-1111" },
  { chave: "whatsapp", rotulo: "WhatsApp", exemplo: "+55 44 99999-0000" },
  { chave: "instagram", rotulo: "Instagram", exemplo: "@seunegocio" },
  {
    chave: "horarios",
    rotulo: "Horários",
    exemplo: "Terça a sábado, 9h às 19h",
    multilinha: true,
  },
  {
    chave: "registroProfissional",
    rotulo: "Registro profissional",
    exemplo: "OAB/PR 0.000",
  },
];

/** O motivo e, sempre, a saída que continua aberta: preencher à mão. */
function mensagemDeErro(error: unknown): string {
  const manual = "Você também pode preencher tudo à mão, aqui embaixo.";
  if (!(error instanceof ApiError)) return `Não foi possível buscar esse comércio. ${manual}`;
  if (error.code === "user_quota_exceeded") {
    return (
      `Sua cota de enriquecimentos acabou (${error.extra.used} de ${error.extra.limite}). ` +
      `Volta em ${formatDateTime(String(error.extra.resetaEm))}. ${manual}`
    );
  }
  if (error.code === "quota_exceeded") {
    return `O teto do mês para esta busca acabou (${error.extra.used} de ${error.extra.cap}). ${manual}`;
  }
  return `${error.message} ${manual}`;
}

type Identidade = Record<(typeof CAMPOS)[number]["chave"], string>;

const IDENTIDADE_VAZIA: Identidade = {
  cidade: "",
  endereco: "",
  telefone: "",
  whatsapp: "",
  horarios: "",
  instagram: "",
  registroProfissional: "",
};

export function NovaDemoAvulsaDialog({
  onFechar,
  onCriada,
}: {
  onFechar: () => void;
  /** A avulsa recém-criada — o caller insere na listagem e leva pro editor. */
  onCriada: (avulsa: DemoAvulsa) => void;
}) {
  const [config, setConfig] = useState<ConfigDemo>(configDemoInicial);
  const [original, setOriginal] = useState(false);
  const [nome, setNome] = useState("");
  const [pais, setPais] = useState("");
  const [identidade, setIdentidade] = useState<Identidade>(IDENTIDADE_VAZIA);
  const [linkMaps, setLinkMaps] = useState("");
  const [cotacao, setCotacao] = useState<{
    chamadas: number;
    sku: string;
    custo: { usd: number; brl: number };
  } | null>(null);
  const [buscandoMaps, setBuscandoMaps] = useState(false);
  const [erroMaps, setErroMaps] = useState<string | null>(null);
  const [achado, setAchado] = useState<ResultadoImportacao | null>(null);
  const [criando, setCriando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // Só os campos que a skin escolhida desenha (ver SkinDefinition.camposIdentidade).
  const opcionais = getSkin(config.skinId)?.camposIdentidade ?? [];
  const campos = CAMPOS.filter(
    ({ chave }) => chave !== "registroProfissional" || opcionais.includes(chave),
  );
  const temComposicao = Boolean(getSkin(config.skinId)?.composicao);
  const nomeValido = nome.trim().length > 0;

  useEffect(() => {
    let ativo = true;
    api
      .cotacaoImportacaoMaps()
      .then((valor) => ativo && setCotacao(valor))
      .catch(() => ativo && setCotacao(null));
    return () => {
      ativo = false;
    };
  }, []);

  async function buscarNoMaps(forcar = false) {
    if (!linkMaps.trim() || buscandoMaps || criando) return;
    setBuscandoMaps(true);
    setErroMaps(null);
    setAchado(null);
    try {
      const resultado = await api.importarDemoAvulsaMaps(linkMaps.trim(), forcar);
      const dados = resultado.identidade;
      setNome(dados.nome);
      setPais(dados.pais ?? "");
      // O Google não conhece registro profissional: preserva o digitado.
      setIdentidade((atual) => ({
        ...atual,
        cidade: dados.cidade ?? "",
        endereco: dados.endereco ?? "",
        telefone: dados.telefone ?? "",
        whatsapp: dados.whatsapp ?? "",
        horarios: dados.horarios ?? "",
        instagram: dados.instagram ?? "",
      }));
      setAchado(resultado);
    } catch (error) {
      setErroMaps(mensagemDeErro(error));
    } finally {
      setBuscandoMaps(false);
    }
  }

  async function criar() {
    if (!nomeValido || criando) return;
    setCriando(true);
    setErro(null);
    try {
      // Mesmo patch de criação do lote: efeito "nenhum" e modo "foto" (os
      // defaults) não escrevem nada — o registro nasce sem ruído.
      const { dados, tema } = patchCriacaoLote(config);
      const preenchidos = Object.fromEntries(
        campos
          .map(({ chave }) => [chave, identidade[chave].trim()])
          .filter(([, valor]) => valor !== ""),
      );
      const { avulsa } = await api.criarDemoAvulsa({
        nome: nome.trim(),
        ...(pais.trim() && { pais: pais.trim() }),
        ...preenchidos,
        skinId: config.skinId,
        themeId: config.themeId,
        dados,
        ...(tema && { tema }),
        ...(temComposicao && original && { composicao: null }),
      });
      onCriada(avulsa);
    } catch (error) {
      setErro(error instanceof ApiError ? error.message : "Falha ao criar a demo avulsa.");
    } finally {
      setCriando(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={criando ? undefined : onFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Nova demo avulsa"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-y-auto rounded-lg border border-line bg-surface p-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">Nova demo avulsa</h2>
          {!criando && (
            <button
              type="button"
              onClick={onFechar}
              className="text-xs text-ink-muted hover:text-foreground"
            >
              Fechar
            </button>
          )}
        </div>

        <p className="mt-1 text-xs text-ink-muted">
          Uma demo sem lead associado — não vira lead, não conta em metas, não entra na penetração
          por nicho/cidade e não aparece em /leads nem na fila de hoje. Render do Firestore,
          gratuito, não consome cota.
        </p>

        <div className="mt-3">
          <ConfigDemoCampos config={config} onChange={setConfig} desabilitado={criando} comCorDoSite />
          {temComposicao && (
            <label className="mt-3 block text-xs text-ink-secondary">
              Combinação
              <select
                value={original ? "original" : "propria"}
                onChange={(event) => setOriginal(event.target.value === "original")}
                disabled={criando}
                className={`mt-1 ${INPUT_CLASS}`}
              >
                <option value="propria">Própria (recomendado)</option>
                <option value="original">Original do template</option>
              </select>
              <span className="mt-0.5 block text-[11px] text-ink-muted">
                A própria é montada para este comércio. Dá para trocar depois, na aba Estrutura.
              </span>
            </label>
          )}
        </div>

        <section className="mt-4 rounded-md border border-line bg-surface-2 p-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Preencher pelo Google Maps
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            Cole o link do comércio, ou escreva o nome e a cidade. Nada é buscado só por colar, e
            nenhuma demo é gravada nesta etapa. Se o comércio já for um lead, os dados vêm do lead
            e nada é gasto.
          </p>
          <label className="mt-2 block text-xs text-ink-secondary">
            Link do Google Maps ou nome e cidade
            <input
              type="text"
              value={linkMaps}
              onChange={(event) => setLinkMaps(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                if (cotacao) void buscarNoMaps();
              }}
              placeholder="https://maps.app.goo.gl/… ou Barbearia do Zé, Sarandi"
              disabled={criando || buscandoMaps}
              className={`mt-1 ${INPUT_CLASS}`}
            />
          </label>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-ink-muted">
              {cotacao ? (
                <>
                  <strong className="text-foreground">{cotacao.chamadas} chamada</strong> · SKU{" "}
                  <code>{cotacao.sku}</code> · custo agora: R${" "}
                  {cotacao.custo.brl.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })}
                </>
              ) : (
                "Custo indisponível — a busca fica desabilitada; o preenchimento manual continua livre."
              )}
            </p>
            <Button
              variant="secondary"
              onClick={() => buscarNoMaps()}
              loading={buscandoMaps}
              disabled={!cotacao || !linkMaps.trim() || criando}
            >
              Buscar detalhes
            </Button>
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            Usa sua cota individual de enriquecimentos. Não busca fotos.
          </p>
          {erroMaps && (
            <p role="alert" className="mt-2 text-xs text-critical">
              {erroMaps}
            </p>
          )}
          {achado && (
            <AvisoJaExiste
              resultado={achado}
              buscando={buscandoMaps}
              onBuscarMesmoAssim={() => buscarNoMaps(true)}
            />
          )}
        </section>

        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Identidade do negócio
        </h3>
        <p className="mt-1 text-xs text-ink-muted">
          Campo deixado em branco <strong className="text-foreground">some da página</strong> — não
          vira o texto de exemplo do template. Dá pra editar tudo depois, no editor.
        </p>

        <div className="mt-2 flex flex-col gap-2">
          <label className="block text-xs text-ink-secondary">
            Nome <span className="text-critical">*</span>
            <input
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder="Barbearia do Zé"
              autoFocus
              disabled={criando}
              className={`mt-1 ${INPUT_CLASS}`}
            />
          </label>

          <label className="block text-xs text-ink-secondary">
            País
            <input
              type="text"
              value={pais}
              onChange={(event) => setPais(event.target.value)}
              list="paises-avulsa"
              placeholder="Brasil"
              disabled={criando}
              className={`mt-1 ${INPUT_CLASS}`}
            />
            <datalist id="paises-avulsa">
              {PAISES_COM_IDIOMA.map((nomePais) => (
                <option key={nomePais} value={nomePais} />
              ))}
            </datalist>
            <span className="mt-0.5 block text-[11px] text-ink-muted">
              De onde saem o idioma dos textos e a moeda dos preços.
            </span>
          </label>

          {campos.map(({ chave, rotulo, exemplo, multilinha }) => (
            <label key={chave} className="block text-xs text-ink-secondary">
              {rotulo}
              {multilinha ? (
                <textarea
                  value={identidade[chave]}
                  onChange={(event) =>
                    setIdentidade((atual) => ({ ...atual, [chave]: event.target.value }))
                  }
                  placeholder={exemplo}
                  rows={2}
                  disabled={criando}
                  className={`mt-1 ${INPUT_CLASS}`}
                />
              ) : (
                <input
                  type="text"
                  value={identidade[chave]}
                  onChange={(event) =>
                    setIdentidade((atual) => ({ ...atual, [chave]: event.target.value }))
                  }
                  placeholder={exemplo}
                  disabled={criando}
                  className={`mt-1 ${INPUT_CLASS}`}
                />
              )}
            </label>
          ))}
        </div>

        {erro && <p className="mt-3 text-sm text-critical">{erro}</p>}

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={onFechar} disabled={criando}>
            Cancelar
          </Button>
          <Button onClick={criar} loading={criando} disabled={!nomeValido}>
            Criar e abrir no editor
          </Button>
        </div>
      </div>
    </div>
  );
}
