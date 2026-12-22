import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `estetica-estudio-nove`, na ordem do material bruto.
 *
 * O `topo` do original era marcado como seção, mas é navegação fixa: aqui ele
 * é o cabeçalho da skin. `localizacao` e `rodape` moram dentro de `contato`.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = ["nenhuma", "fade", "deslizar-esquerda", "deslizar-direita"];

export const ESTETICA_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "credenciais", nome: "Cuidados e higiene", entradaOptions: ENTRADAS },
  { id: "servicos", nome: "Serviços", entradaOptions: ENTRADAS },
  { id: "unhas", nome: "Unhas: materiais", entradaOptions: ENTRADAS },
  { id: "protocolo", nome: "Como é o atendimento", entradaOptions: ENTRADAS },
  { id: "galeria", nome: "Galeria", entradaOptions: ENTRADAS },
  { id: "equipe", nome: "Quem atende", entradaOptions: ENTRADAS },
  { id: "precos", nome: "Preços (resumo)", entradaOptions: ENTRADAS },
  { id: "duvidas", nome: "Dúvidas", entradaOptions: ENTRADAS },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
