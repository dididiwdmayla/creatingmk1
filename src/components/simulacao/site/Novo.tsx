"use client";

import { useState } from "react";

import { MAX_FOTOS_SITE } from "@/lib/simulacao/arquivos";
import { falasDe } from "@/lib/simulacao/falas";
import type { FalasGestor } from "@/lib/simulacao/falas/gestor";
import {
  fotosEmUso,
  MAX_NOME_ITEM,
  MAX_NOVOS,
  MAX_TEXTO_NOVO,
  novosNoSite,
  VALOR_ITEM,
  type ConfigSite,
  type EstadoSite,
} from "@/lib/simulacao/modulos/site";
import type { TipoDeNovo } from "@/lib/simulacao/ramos";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import { Janela, TopoDaFolha, type Ambientacao } from "../comum";
import { useEnvios } from "./envios";
import { EscolherFoto } from "./EscolherFoto";
import { juntarFotos } from "./recorte";
import type { Mandar } from "./Tela";
import { lerValor } from "./valor";

const CHAVE_NOVO = "novo:";
const CHAVE_PRONTO = "pronto";
/** A conversa mostra a foto quase quadrada; é também como o celular a segura. */
const RAZAO_DO_PRONTO = 1;

/** O que o campo do nome pergunta, por ramo. */
const NOME: Partial<Record<TipoDeNovo, keyof FalasGestor & `nome${string}` | "tituloDoComunicado">> = {
  foto: "nomeDoPet",
  carro: "nomeDoCarro",
  estoque: "nomeDoCarro",
  imovel: "nomeDoImovel",
  comunicado: "tituloDoComunicado",
};

/** O botão grande: o que ele acabou de fazer entra no site em primeiro lugar. */
export function Novo({
  canal,
  ambientacao,
  config,
  site,
  mandar,
}: {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  config: ConfigSite;
  site: EstadoSite;
  mandar: Mandar;
}) {
  const f = falasDe(config.idioma).gestor;
  const { novo, ramo } = config;
  const { lista, envios } = useEnvios(canal);
  const [aberto, setAberto] = useState<"novo" | "pronto">();
  const [dito, setDito] = useState<string>();
  if (!novo || !ramo) return null;
  const titulo = f.novos[ramo.novo];
  const cheio = novosNoSite(site).length >= MAX_NOVOS;
  const pendentes = lista.filter((e) => e.chave.startsWith(CHAVE_NOVO) || e.chave === CHAVE_PRONTO);
  const deCarro = ramo.novo === "carro";

  function avisar(foto: Blob) {
    setDito(undefined);
    envios.mandar(
      CHAVE_PRONTO,
      [foto],
      async ([arquivo]) => {
        const r = await canal.enviar("conversa", "anexo", { tipo: "foto", arquivo });
        if (r.tipo === "recusado") return false;
        await canal.enviar("conversa", "texto", { texto: deCarro ? f.recadoCarro : f.recadoPet });
        setDito(f.prontoFoi);
        return true;
      },
      { rotulo: f.pronto, para: "conversa" },
    );
  }

  return (
    <section className="apx-pilha" aria-label={titulo}>
      <button type="button" className="apx-botao apx-novo-item" disabled={cheio} onClick={() => setAberto("novo")}>
        <Mais />
        {titulo}
      </button>
      {ramo.funcoes.includes("pronto") && (
        <button type="button" className="apx-botao" data-leve="" onClick={() => setAberto("pronto")}>
          {f.pronto}
        </button>
      )}
      {cheio && <p className="apx-det">{f.cheio}</p>}
      {pendentes.map(({ chave, url, situacao, rotulo }) => (
        <div key={chave} className="apx-a-caminho" role="status">
          {/* eslint-disable-next-line @next/next/no-img-element -- a foto que ele acabou de tirar */}
          <img src={url} alt="" />
          <p>
            <b>{rotulo}</b>
            <span>{situacao === "enviando" ? f.enviando : situacao === "semSinal" && f.esperandoSinal}</span>
            {situacao === "falhou" && (
              <button type="button" onClick={() => envios.deNovo(chave)}>
                {f.naoFoi}
              </button>
            )}
          </p>
        </div>
      ))}
      {dito && pendentes.length === 0 && (
        <p className="apx-det" role="status">
          {dito}
        </p>
      )}
      {aberto && (
        <Janela rotulo={aberto === "novo" ? titulo : f.pronto} aoFechar={() => setAberto(undefined)}>
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <div className="apx-folha" data-curta="">
                <TopoDaFolha titulo={aberto === "novo" ? titulo : f.pronto} ambientacao={ambientacao} aoFechar={fechar} />
                <div className="apx-corpo">
                  {aberto === "pronto" ? (
                    <>
                      <p>{deCarro ? f.prontoCarro : f.prontoPet}</p>
                      <EscolherFoto
                        razao={RAZAO_DO_PRONTO}
                        f={f}
                        aoPronta={(foto) => {
                          avisar(foto);
                          fechar();
                        }}
                      />
                    </>
                  ) : (
                    <Formulario
                      config={config}
                      cheiaDeFotos={fotosEmUso(site).size >= MAX_FOTOS_SITE}
                      f={f}
                      aoPor={async ({ foto, ...dados }) => {
                        const entrou = f.entrou.replace("{nome}", () => dados.nome);
                        setDito(undefined);
                        const por = async (extra: { arquivo?: string }) => {
                          const foi = await mandar("novo", { ...dados, ...extra });
                          if (foi) setDito(entrou);
                          return foi;
                        };
                        if (foto) {
                          envios.mandar(`${CHAVE_NOVO}${Date.now()}`, [foto], ([arquivo]) => por({ arquivo }), { rotulo: dados.nome });
                        } else {
                          void por({});
                        }
                        fechar();
                      }}
                    />
                  )}
                </div>
              </div>
            </>
          )}
        </Janela>
      )}
    </section>
  );
}

interface DadosDoNovo {
  nome: string;
  valorCent?: number;
  texto?: string;
  disponivel?: true;
  foto?: Blob;
}

/** Foto, nome e preço: três campos, e só os que o ramo tem. */
function Formulario({
  config,
  cheiaDeFotos,
  f,
  aoPor,
}: {
  config: ConfigSite;
  cheiaDeFotos: boolean;
  f: FalasGestor;
  aoPor(dados: DadosDoNovo): void;
}) {
  const novo = config.novo!;
  const ramo = config.ramo!;
  const falas = falasDe(config.idioma).site;
  const [foto, setFoto] = useState<{ blob: Blob; url: string }>();
  const [enquadrando, setEnquadrando] = useState(false);
  const [nome, setNome] = useState("");
  const [texto, setTexto] = useState("");
  const [preco, setPreco] = useState("");
  const [disponivel, setDisponivel] = useState(false);
  const comTexto = ramo.novo === "comunicado";
  const valor = lerValor(preco);
  const valorServe = preco.trim() ? !!valor && valor >= VALOR_ITEM.min && valor <= VALOR_ITEM.max : novo.preco !== "sempre";
  const serve = !!nome.trim() && (!novo.preco || valorServe) && (novo.foto !== "precisa" || !!foto) && !enquadrando;

  return (
    <form
      className="apx-pilha apx-form-novo"
      onSubmit={(e) => {
        e.preventDefault();
        if (!serve) return;
        aoPor({
          nome: nome.trim(),
          ...(novo.preco && valor && { valorCent: valor }),
          ...(comTexto && texto.trim() && { texto: texto.trim() }),
          ...(disponivel && { disponivel: true }),
          ...(foto && { foto: foto.blob }),
        });
      }}
    >
      {novo.foto &&
        (cheiaDeFotos ? (
          <p>{f.fotosCheias}</p>
        ) : foto ? (
          <div className="apx-escolhida">
            {/* eslint-disable-next-line @next/next/no-img-element -- a foto que ele acabou de enquadrar */}
            <img src={foto.url} alt="" />
            <button type="button" onClick={() => setFoto(undefined)}>
              {f.outraFoto}
            </button>
          </div>
        ) : (
          <FotoDoNovo
            razao={novo.razao ?? 1}
            f={f}
            dupla={ramo.funcoes.includes("antesDepois")}
            aoEnquadrar={setEnquadrando}
            aoPronta={(blob) => setFoto({ blob, url: URL.createObjectURL(blob) })}
          />
        ))}
      {!enquadrando && (
        <>
          <label>
            <span className="apx-rotulo">{f[NOME[ramo.novo] ?? "nomeDoItem"]}</span>
            <input className="apx-campo" value={nome} maxLength={MAX_NOME_ITEM} enterKeyHint="next" onChange={(e) => setNome(e.target.value)} />
          </label>
          {comTexto && (
            <label>
              <span className="apx-rotulo">{f.textoDoComunicado}</span>
              <textarea className="apx-campo" rows={3} value={texto} maxLength={MAX_TEXTO_NOVO} onChange={(e) => setTexto(e.target.value)} />
            </label>
          )}
          {novo.preco && (
            <label>
              <span className="apx-rotulo">{novo.preco === "sempre" ? falas.preco : f.precoSeQuiser}</span>
              <input
                className="apx-campo"
                inputMode="decimal"
                value={preco}
                maxLength={16}
                aria-invalid={!!preco.trim() && !valorServe}
                onChange={(e) => setPreco(e.target.value)}
              />
            </label>
          )}
          {ramo.funcoes.includes("disponivel") && (
            <div>
              <button type="button" className="apx-opcao" aria-pressed={disponivel} onClick={() => setDisponivel(!disponivel)}>
                {f.desenhoDisponivel}
              </button>
            </div>
          )}
          <button type="submit" className="apx-botao" disabled={!serve}>
            {f.porNoSite}
          </button>
        </>
      )}
    </form>
  );
}

/** Uma foto, ou o antes e o depois, que viram uma só lado a lado. */
function FotoDoNovo({
  razao,
  f,
  dupla,
  aoEnquadrar,
  aoPronta,
}: {
  razao: number;
  f: FalasGestor;
  dupla: boolean;
  aoEnquadrar(sim: boolean): void;
  aoPronta(foto: Blob): void;
}) {
  const [duas, setDuas] = useState(false);
  const [antes, setAntes] = useState<Blob>();
  // Deitada, as duas ficam lado a lado; em pé, uma em cima da outra.
  const metade = razao >= 1 ? razao / 2 : razao * 2;
  return (
    <>
      {dupla && (
        <div className="apx-tres" data-quatro="">
          {[false, true].map((sim) => (
            <button
              key={String(sim)}
              type="button"
              className="apx-opcao"
              aria-pressed={duas === sim}
              onClick={() => {
                setDuas(sim);
                setAntes(undefined);
                aoEnquadrar(false);
              }}
            >
              {sim ? f.antesDepois : f.umaFoto}
            </button>
          ))}
        </div>
      )}
      {duas && <h3 className="apx-rotulo">{antes ? f.depois : f.antes}</h3>}
      <EscolherFoto
        key={`${duas}${!!antes}`}
        razao={duas ? metade : razao}
        f={f}
        aoEnquadrar={aoEnquadrar}
        aoPronta={async (foto) => {
          aoEnquadrar(false);
          if (!duas) return aoPronta(foto);
          if (!antes) return setAntes(foto);
          const juntas = await juntarFotos([antes, foto], razao, [f.antes, f.depois]);
          if (juntas) aoPronta(juntas);
          else setAntes(undefined);
        }}
      />
    </>
  );
}

function Mais() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}
