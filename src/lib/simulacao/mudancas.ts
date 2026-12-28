import { formatarPrecoServico } from "@/lib/demos/precos";

import { falasDe } from "./falas";
import { diaPorExtenso, formatarHora } from "./formato";
import { itensDoSite, novosNoSite, type ConfigSite, type EstadoSite } from "./modulos/site";
import type { EstadoApresentacao, UsoDaSessao } from "./tipos";

/**
 * "O QUE VOCÊ MUDOU": a lista tirada do próprio estado, cada linha com o
 * evento que a desfaz. Nada a mais é guardado, e o que voltou ao original
 * some daqui sozinho.
 */
export interface Mudanca {
  chave: string;
  texto: string;
  voltar: { tipo: string; dados: Record<string, unknown> };
}

const trocar = (molde: string, valores: Record<string, string>) => molde.replace(/\{(\w+)\}/g, (_, nome: string) => valores[nome] ?? "");

/** De que é a foto, com o nome que o item tem agora; sem nome, "Foto 3". */
export function nomeDaFoto(config: ConfigSite, estado: EstadoSite, slot: string): string {
  const fotos = config.fotos ?? [];
  const n = fotos.findIndex((x) => x.slot === slot);
  const { item, nome } = fotos[n] ?? {};
  const i = item ? config.itens.findIndex((x) => x.origem === item) : -1;
  const escrito = i >= 0 ? (estado.itens[i]?.nome ?? config.itens[i].nome) : nome;
  return escrito ?? trocar(falasDe(config.idioma).gestor.fotoN, { n: String(n + 1) });
}

export function mudancasDoDono({ config: { site: config, agendamento }, modulos }: EstadoApresentacao): Mudanca[] {
  const estado = modulos.site;
  if (!config || !estado) return [];
  const { idioma, moeda } = config;
  const falas = falasDe(idioma);
  const f = falas.gestor;
  const preco = (cent: number) => formatarPrecoServico({ preco: "", precoValor: cent / 100 }, idioma, moeda);
  const lista: Mudanca[] = [];
  const por = (chave: string, texto: string, tipo: string, dados: Record<string, unknown> = {}) =>
    lista.push({ chave, texto, voltar: { tipo, dados } });

  const total = config.itens.length;
  const agora = itensDoSite(config, estado);
  const marcada = (item: number, nome: string, { vendido, marca = "vendido" as const }: { vendido?: true; marca?: keyof typeof f.marcas }) => {
    if (vendido) por(`marca:${item}`, `${nome}: ${f.marcas[marca]}`, "vender", { item, vendido: false, marca });
  };

  for (const { k, novo } of novosNoSite(estado)) {
    por(`novo:${k}`, `${f.novo}: ${novo.nome}`, "remover", { item: total + k });
    marcada(total + k, novo.nome, novo);
  }
  const { capa } = config.novo ?? {};
  for (const [slot, arquivo] of Object.entries(estado.fotos ?? {})) {
    // A capa trazida por um item novo volta junto com ele.
    if (slot === capa && novosNoSite(estado).some(({ novo }) => novo.foto === arquivo)) continue;
    por(`foto:${slot}`, trocar(f.mudouFoto, { nome: nomeDaFoto(config, estado, slot) }), "foto", { slot });
  }
  for (const [indice, edicao] of Object.entries(estado.itens)) {
    const item = Number(indice);
    const original = config.itens[item];
    const { nome } = agora[item];
    if (edicao.nome) por(`nome:${item}`, trocar(f.mudouNome, { antes: original.nome, agora: nome }), "editar", { item, nome: original.nome });
    if (edicao.valorCent && original.valorCent) {
      por(`preco:${item}`, trocar(f.mudouPreco, { nome, antes: preco(original.valorCent), agora: preco(edicao.valorCent) }), "editar", {
        item,
        valorCent: original.valorCent,
      });
    }
    marcada(item, nome, edicao);
  }
  const { aviso, aberto, folga, agendaDesde, espera, horario, cara } = estado;
  if (cara) por("cara", `${f.cara}: ${trocar(f.versaoN, { n: String(cara + 1) })}`, "cara", { versao: 0 });
  if (aviso) por("aviso", trocar(f.mudouAviso, { texto: aviso }), "aviso", { texto: "" });
  if (aberto !== undefined) por("aberto", `${falas.site.agora}: ${aberto ? falas.site.aberto : falas.site.fechado}`, "aberto");
  for (const quem of folga?.quem ?? []) {
    por(`folga:${quem}`, trocar(f.folgaDe, { nome: agendamento?.profissionais[quem] ?? "" }), "folga", { quem, valor: false });
  }
  if (agendaDesde) por("agendaDoMes", trocar(f.mesFaixa, { dia: diaPorExtenso(agendaDesde, idioma) }), "agendaDoMes", { aberta: true });
  if (espera) por("espera", trocar(f.esperaFaixa, { n: String(espera) }), "espera");
  if (horario) por("horario", faixaDoHorario(horario, idioma), "horario");
  return lista;
}

export function faixaDoHorario({ de, ate }: { de: number; ate: number }, idioma: string): string {
  return trocar(falasDe(idioma).gestor.horarioFaixa, { de: formatarHora(de, idioma), ate: formatarHora(ate, idioma) });
}

/** O que o dono fez na visita, contado uma vez por coisa. Desfazer não apaga: ele fez. */
export type FeitoPeloDono = NonNullable<UsoDaSessao["dono"]>;

/** Compara o site de antes e o de depois de um evento e soma o que mudou de verdade. */
export function contarFeito(
  config: ConfigSite,
  feito: FeitoPeloDono | undefined,
  antes: EstadoSite,
  depois: EstadoSite,
): FeitoPeloDono | undefined {
  const { fotos = [], precos = [], nomes = [], novos = 0 } = feito ?? {};
  const com = <T,>(lista: T[], novo: T) => (lista.includes(novo) ? lista : [...lista, novo]);
  let agora: FeitoPeloDono = { fotos, precos, nomes, novos };
  const doNovo = depois.novos?.at(-1)?.foto;
  for (const [slot, arquivo] of Object.entries(depois.fotos ?? {})) {
    if (antes.fotos?.[slot] !== arquivo && arquivo !== doNovo) agora = { ...agora, fotos: com(agora.fotos, slot) };
  }
  for (const [i, edicao] of Object.entries(depois.itens)) {
    const de = antes.itens[i] ?? {};
    const original = config.itens[Number(i)];
    if (edicao.valorCent && edicao.valorCent !== de.valorCent && original?.valorCent) agora = { ...agora, precos: com(agora.precos, Number(i)) };
    if (edicao.nome && edicao.nome !== de.nome) agora = { ...agora, nomes: com(agora.nomes, Number(i)) };
  }
  const criados = (depois.novos?.length ?? 0) - (antes.novos?.length ?? 0);
  if (criados > 0) agora = { ...agora, novos: agora.novos + criados };
  const algo = agora.fotos.length + agora.precos.length + agora.nomes.length + agora.novos > 0;
  return algo ? agora : feito;
}

/** "Você trocou 2 fotos e 1 preço, direto do celular." */
export function fraseDoDono(feito: FeitoPeloDono | undefined, idioma: string): string | undefined {
  if (!feito) return undefined;
  const f = falasDe(idioma).gestor;
  const conta = (n: number, um: string, varios: string) => (n === 0 ? [] : [n === 1 ? um : trocar(varios, { n: String(n) })]);
  const trocadas = [
    ...conta(feito.fotos.length, f.umaFotoTrocada, f.variasFotos),
    ...conta(feito.precos.length, f.umPreco, f.variosPrecos),
    ...conta(feito.nomes.length, f.umNome, f.variosNomes),
  ];
  const [novos] = conta(feito.novos, f.umNovo, f.variosNovos);
  const lista = new Intl.ListFormat(idioma, { type: "conjunction" }).format(trocadas);
  if (trocadas.length > 0 && novos) return trocar(f.resumoOsDois, { lista, novos });
  if (novos) return trocar(f.resumoColocou, { lista: novos });
  return trocadas.length > 0 ? trocar(f.resumoTrocou, { lista }) : undefined;
}
