import type { ReactNode } from "react";

import { SecaoMarcada } from "@/lib/demos/animacao/SecaoMarcada";
import { botaoNoBloco, folhaNaCor } from "@/lib/demos/corSite";
import { secaoAnimada, secoesVisiveis } from "@/lib/demos/estrutura";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import type { Densidade, SkinProps, TatuagemComposicao } from "@/lib/demos/types";

import { TATUAGEM_A_VISTA } from "./aVista";
import { nomeDe } from "./composicao";
import { BOTICA } from "./identidades/botica";
import { BASE_CSS, estilo, type Cena, type Dado, type Identidade } from "./identidades/comum";
import { DECALQUE } from "./identidades/decalque";
import { VITRAL } from "./identidades/vitral";
import { XILOGRAVURA } from "./identidades/xilogravura";
import { LedEdges } from "./interactive/LedEdges";
import { Menu } from "./interactive/Menu";
import { SectionReveal, type RevealTipo } from "./interactive/SectionReveal";
import { medidaDe } from "./medidas";
import { TATUAGEM_SECOES } from "./secoes";

/**
 * Skin "Tatuagem Editorial Sombria": quatro identidades, cada uma com
 * marcação e folha próprias (./identidades/). Aqui mora só o que é contrato e
 * vale para as quatro: ordem das seções, `data-d-secao`, menu, dados do lead,
 * canal de contato e tokens do tema.
 *
 * Componente PURO: todo texto e imagem vem de `data`. O que some inteiro sem
 * o dado: cada linha de contato, todo botão (sem WhatsApp nem telefone) e a
 * seção de depoimentos.
 */
const IDENTIDADES: Record<TatuagemComposicao["identidade"], Identidade> = {
  vitral: VITRAL,
  decalque: DECALQUE,
  botica: BOTICA,
  xilogravura: XILOGRAVURA,
};

const SECTION_PAD: Record<Densidade, string> = {
  compacta: "clamp(2.25rem, 7vw, 5rem)",
  confortavel: "clamp(3.25rem, 9vw, 7.5rem)",
  arejada: "clamp(4.25rem, 11vw, 9.5rem)",
};

function telefoneHref(telefone: string | undefined): string | undefined {
  const limpo = (telefone ?? "").replace(/[^\d+]/g, "");
  return limpo ? `tel:${limpo}` : undefined;
}

/** WhatsApp com mensagem pronta → telefone → nada (o botão não existe). */
function canalDeContato(data: SkinProps["data"], mensagem: string): string | undefined {
  const digitos = (data.whatsapp ?? "").replace(/\D/g, "");
  if (digitos) return `https://wa.me/${digitos}?text=${encodeURIComponent(mensagem)}`;
  return telefoneHref(data.telefone);
}

export function TatuagemEditorial({ data, theme, idioma, moeda, agenda }: SkinProps) {
  const { paleta, fontes, heroTitulo } = theme;
  const m = microcopiaDemo(idioma);
  const identidade = theme.tatuagem?.identidade ?? "vitral";
  const { css, objetos = "", secoes } = IDENTIDADES[identidade];
  const s = data.secoes;
  const nome = data.nome.trim();

  const dados = [
    data.endereco && { slot: "endereco", rotulo: m.endereco, valor: data.endereco },
    data.horarios && { slot: "horarios", rotulo: m.horario, valor: data.horarios },
    data.telefone && { slot: "telefone", rotulo: m.telefone, valor: data.telefone, href: telefoneHref(data.telefone) },
    data.instagram && {
      slot: "instagram",
      rotulo: "Instagram",
      valor: data.instagram,
      href: `https://instagram.com/${data.instagram.trim().replace(/^@/, "")}`,
    },
  ].filter((d): d is Dado => Boolean(d));

  const cena: Cena = {
    data,
    theme,
    idioma,
    moeda,
    agenda,
    identidade,
    m,
    nome,
    titulo: s.hero?.titulo?.trim() || nome,
    agendar: canalDeContato(data, m.horarioMensagem(nome)),
    dados,
  };

  const doNome = nomeDe(identidade, theme.corSite);
  const vars = estilo({
    "--d-bg": paleta.fundo,
    "--d-bg-alt": paleta.fundoAlt,
    "--d-bg-elev": paleta.fundoElevado,
    "--d-accent": paleta.destaque,
    ...botaoNoBloco(theme),
    "--d-accent-ink": paleta.destaqueInk,
    "--d-accent-2": paleta.acentoSecundario,
    "--d-accent-3": paleta.acentoTerciario,
    "--d-text": paleta.texto,
    "--d-muted": paleta.textoSuave,
    "--d-border": paleta.borda,
    "--d-radius": theme.raio,
    "--d-display": fontes.display,
    "--d-corpo": fontes.corpo,
    "--d-hero-font": heroTitulo.fonte || fontes.decorativa,
    "--d-hero-escala": heroTitulo.escala,
    "--d-hero-espaco": `${heroTitulo.espacamento}em`,
    "--d-sec-y": SECTION_PAD[theme.densidade],
    "--tinta": doNome.tinta,
    "--chao": doNome.fundo,
  });

  const revealDe = (id: string): RevealTipo | null => {
    if (id === "hero" || !secaoAnimada(data, id)) return null;
    const entrada = s[id]?.animacaoEntrada;
    if (entrada === "nenhuma") return null;
    if (entrada === "deslizar-esquerda") return "esquerda";
    if (entrada === "deslizar-direita") return "direita";
    return entrada === "fade" ? "fade" : "padrao";
  };

  const visiveis = secoesVisiveis(TATUAGEM_SECOES, data);
  const links = visiveis
    .filter((id) => s[id]?.rotulo && (id !== "depoimentos" || data.depoimentos.length > 0))
    .map((id) => ({ href: `#${id}`, label: s[id].rotulo!, slot: `secoes.${id}.rotulo` }));

  const conteudo = (id: string): ReactNode => (id === "hero" || s[id] ? secoes[id]?.(cena) : null);

  return (
    <div
      style={vars}
      data-ts={identidade}
      data-ts-fonte={medidaDe(theme, identidade, "titulos") === "editor" ? "editor" : undefined}
      data-ts-alinha={heroTitulo.alinhamento}
      data-d-hover={theme.hover}
      data-d-clique={theme.clique}
      data-d-anim={theme.animacao}
      className="ts"
    >
      <style>{folhaNaCor(BASE_CSS + css + (agenda?.vista ? TATUAGEM_A_VISTA[identidade] : ""), theme.corSite) + objetos}</style>
      <LedEdges preset={theme.led} estilo={theme.ledEstilo} cores={theme.ledCores} corBase={paleta.destaque} />
      <header className="ts-topo">
        <a href="#topo" className="ts-topo-nome">
          {nome}
        </a>
        <Menu texto={m.menu} links={links} />
      </header>
      <main>
        {visiveis.map((id) => {
          const tipo = revealDe(id);
          return (
            <SecaoMarcada key={id} id={id} animada={secaoAnimada(data, id)}>
              {tipo === null ? (
                conteudo(id)
              ) : (
                <SectionReveal animacao={theme.animacao} tipo={tipo}>
                  {conteudo(id)}
                </SectionReveal>
              )}
            </SecaoMarcada>
          );
        })}
      </main>
    </div>
  );
}
