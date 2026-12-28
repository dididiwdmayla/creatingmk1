#!/usr/bin/env node
/**
 * Laço de captura da PLATAFORMA (o app autenticado — não as demos, que têm
 * o `qa-visual.mjs`). Existe para o sistema de temas por usuário: nada aqui
 * — "o rosa aparece demais", "o gradiente passou por baixo do texto", "a
 * aba ativa sumiu neste tema" — se julga por teste unitário.
 *
 * O que ele faz:
 *   1. sobe o app real (`next build && next start`) com APP_PASSWORD
 *      efêmero e semeia um banco falso com dados de exemplo;
 *   2. cunha um cookie de sessão ASSINADO com esse segredo (o proxy roda no
 *      Edge e só confere o HMAC — ver src/lib/auth.ts);
 *   3. percorre TEMA × ABA capturando um PNG por estado, desktop e celular,
 *      e monta uma folha de contato por tema;
 *   4. `--so=contraste` lê os tokens COMPUTADOS de cada tema no browser e
 *      imprime a tabela de contraste (o que o CSS de fato entrega, não o
 *      que a planilha de design dizia);
 *   5. `--so=iris` mede a proporção de matiz do CROMO (quanto de lima,
 *      quanto do miolo, quanto de rosa) — é como "rosa em quantidade bem
 *      menor" vira número em vez de opinião;
 *   6. `--so=fps` mede quadros por segundo em celular com CPU 4×
 *      NAVEGANDO ENTRE AS ABAS, por tema — a condição do dia inteiro.
 *
 * ⚠️ PATCH TEMPORÁRIO (aplicado e revertido na MESMA sessão): as páginas do
 * app leem o Firestore, e o repo não tem — nem quer — um caminho de banco
 * falso commitado (princípio 2). Para rodar isto:
 *
 *   1. em `src/lib/firebase/admin.ts`, no topo de `getDb()`:
 *
 *        if (process.env.RADAR_FAKE_DB === "1") {
 *          return require("@/lib/testing/qa-fake-db").getFakeDb();
 *        }
 *
 *   2. `src/lib/testing/qa-fake-db.ts`: um AppDb backed por ARQUIVO (não um
 *      singleton em memória — o build de produção separa cada route handler
 *      no próprio bundle e um módulo em memória não é compartilhado).
 *
 * Uso:
 *   node scripts/qa-plataforma.mjs                # temas × abas (desktop + celular)
 *   node scripts/qa-plataforma.mjs --so=contraste
 *   node scripts/qa-plataforma.mjs --so=iris
 *   node scripts/qa-plataforma.mjs --so=legibilidade
 *   node scripts/qa-plataforma.mjs --so=custo
 *   node scripts/qa-plataforma.mjs --so=barra
 *   node scripts/qa-plataforma.mjs --so=fps
 *   node scripts/qa-plataforma.mjs --so=listas    # PORTÃO das listas longas: /leads e /buscas no celular
 *   node scripts/qa-plataforma.mjs --so=usuario   # a escolha é POR USUÁRIO (2 sessões)
 *   node scripts/qa-plataforma.mjs --so=pendencias # lista de print pendente em /config, cheia e VAZIA
 *   node scripts/qa-plataforma.mjs --so=fila      # a VISÃO da fila em /config: funil (com a peneira
 *                                                 # da aprovação da automação), próximos,
 *                                                 # bloqueados, RETIDOS (com e sem)
 *   node scripts/qa-plataforma.mjs --so=saude     # SAÚDE DA FILA em /config: bloqueada (config ausente) e
 *                                                 # ok — o estado vem do AMBIENTE, então são duas rodadas
 *                                                 # (ver `medirSaude`)
 *   node scripts/qa-plataforma.mjs --so=reconciliacao # RECONCILIAÇÃO em /config: prévia cheia, a confirmação
 *                                                 # aberta (nunca confirmada) e VAZIA; rodar com
 *                                                 # RADAR_DEVICE_USER_ID no ambiente (botão habilitado)
 *   node scripts/qa-plataforma.mjs --so=eventos   # ERROS DO APARELHO em /config: cheio (503/409/400/500/200 tardio,
 *                                                 # hoje e ontem, nome longo, lead excluído) e VAZIO
 *   RADAR_DEVICE_KEY=x RADAR_DEVICE_USER_ID=admin APP_PUBLIC_URL=https://radar.exemplo \
 *   node scripts/qa-plataforma.mjs --so=balao     # o BALÃO da fila (em toda tela): fechado e aberto,
 *                                                 # agenda cheia/vazia/pausada + pendente, o link
 *                                                 # "ver agenda completa", e a VARREDURA DE
 *                                                 # COLISÃO em todas as abas
 *   node scripts/qa-plataforma.mjs --so=comercial # CONTEXTO COMERCIAL em /config: documento preenchido
 *                                                 # e VAZIO, celular e desktop, escuro e claro
 *   node scripts/qa-plataforma.mjs --so=respostas # respostas pendentes em /config: grupo AGUARDANDO a
 *                                                 # janela, rascunho pronto, grupo em ERRO, e a SIMULAÇÃO
 *                                                 # (resultado aberto + contexto enviado expandido)
 *   node scripts/qa-plataforma.mjs --so=vestigio  # leads antigos SEM VESTÍGIO em /config: lista cheia,
 *                                                 # o diálogo da exclusão e a lista VAZIA
 *   node scripts/qa-plataforma.mjs --so=automacao # o painel AUTOMAÇÃO em /config: fechado e aberto,
 *                                                 # desligada, última concluída e com FALHA, fila de
 *                                                 # aprovação cheia (captura pronta/gerando/falhou) e
 *                                                 # VAZIA, e "o que falta". Com GITHUB_CAPTURAS_TOKEN
 *                                                 # e GITHUB_CAPTURAS_REPO no ambiente, "Rodar agora"
 *                                                 # aparece habilitado (o laço nunca clica nele)
 *   RADAR_DEVICE_KEY=x RADAR_DEVICE_USER_ID=admin \
 *   node scripts/qa-plataforma.mjs --so=expiracao # EXPIRAÇÃO das demos automáticas: o bloco do painel
 *                                                 # "Automação" CHEIO (contagem + aviso do estoque maior
 *                                                 # que a fila + o prazo editado ao vivo), VAZIO e com a
 *                                                 # fila PAUSADA; e a PÁGINA NEUTRA de /demo/{id} da demo
 *                                                 # apagada (200, claro/escuro do sistema). As duas
 *                                                 # variáveis da fila no ambiente: sem elas a varredura
 *                                                 # "não rodaria" e o estado cheio não existe
 *   RADAR_DEVICE_KEY=x RADAR_DEVICE_USER_ID=admin APP_PUBLIC_URL=https://radar.exemplo \
 *   node scripts/qa-plataforma.mjs --so=agenda    # a AGENDA da fila, no topo do painel "Fila de envio":
 *                                                 # cheia (janela, outro fuso, intervalo, teto, meta,
 *                                                 # o que sobra), com barrados e demo vencida, pausada
 *                                                 # e VAZIA — fixtures datadas a partir da rodada
 *   node scripts/qa-plataforma.mjs --so=paineis   # PORTÃO dos blocos colapsáveis de /config: tudo fechado,
 *                                                 # um aberto e o estado PERSISTIDO entre recargas
 *   node scripts/qa-plataforma.mjs --so=lote      # diálogo "Gerar demos em lote" (/leads?buscaId=): a skin
 *                                                 # default casando com o nicho do grupo, e o aviso quando
 *                                                 # nenhuma skin atende
 *   node scripts/qa-plataforma.mjs --so=teste     # o DISPARO DE TESTE em /config: pendente, repetições
 *                                                 # (zerado/andamento/cancelado), barrado, confirmado,
 *                                                 # desligado, e os 5 estados da CAPTURA do lead fixo
 *   node scripts/qa-plataforma.mjs --so=seletor  # o SELETOR DE LEAD em /config: fechado com o nome,
 *                                                 # aberto, a busca filtrando, "lead não encontrado",
 *                                                 # e o FIM da ficha com o id
 *   node scripts/qa-plataforma.mjs --marca=antes  # sufixo nos arquivos
 *   node scripts/qa-plataforma.mjs --sem-build    # reusa o .next já buildado
 */

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

import { PAINEIS_CONFIG, PAINEIS_CONFIG_TOPO } from "./paineis-config.mjs";
import { lerPng } from "./png.mjs";

const require = createRequire(import.meta.url);
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SAIDA = path.join(RAIZ, "qa-shots");
const CHROMIUM = process.env.QA_CHROMIUM ?? "/opt/pw-browsers/chromium";
const PORTA = Number(process.env.QA_PORTA ?? 3141);
const BASE = `http://127.0.0.1:${PORTA}`;
const BANCO = "/tmp/radar-qa-plataforma.json";
/** Porta do STUB da IA (ver `subirStubIa`) — parte do patch temporário. */
const PORTA_IA = Number(process.env.QA_PORTA_IA ?? 3142);

const VIEWPORT_DESKTOP = { width: 1100, height: 900 };
const VIEWPORT_CELULAR = { width: 390, height: 844 };

/** Temas da plataforma (espelha src/lib/tema.ts — TEMAS_APP). */
const TEMAS = process.env.QA_TEMAS?.split(",").map((t) => t.trim()).filter(Boolean) ?? [
  "escuro",
  "claro",
  "acido",
  "vapor",
  "prisma",
];

/** As telas do menu (`src/lib/menu.ts`), na ordem em que aparecem nele. */
const ABAS = [
  { id: "hoje", url: "/hoje", rotulo: "Hoje" },
  // Família fixada na URL: ver a semeadura de `janelasContato` em semear().
  { id: "mundo", url: "/mundo?familia=imobiliaria", rotulo: "Mundo" },
  { id: "painel", url: "/", rotulo: "Painel" },
  { id: "leads", url: "/leads", rotulo: "Leads" },
  { id: "buscas", url: "/buscas", rotulo: "Buscas" },
  { id: "demos", url: "/demos", rotulo: "Demos" },
  { id: "chat", url: "/mensagens", rotulo: "Chat" },
  { id: "config", url: "/config", rotulo: "Config" },
  { id: "manual", url: "/manual", rotulo: "Manual" },
];

/**
 * MEDIÇÃO DE FPS — mesma condição do piso das demos (`qa-visual.mjs`), com
 * uma diferença que é o ponto do item: aqui a página não fica PARADA. A
 * plataforma fica aberta o dia inteiro e a pessoa navega; o número que
 * importa é o do cromo enquanto se troca de aba.
 */
const FPS_VIEWPORT = VIEWPORT_CELULAR;
const FPS_CPU_THROTTLE = 4;
const FPS_CARGAS = Number(process.env.QA_FPS_CARGAS ?? 5);
const FPS_JANELA_MS = 4000;
/** Piso de aprovação, o mesmo do registro de efeitos. */
const FPS_MINIMO = 45;

const args = process.argv.slice(2);
const opcao = (nome) => args.find((a) => a.startsWith(`--${nome}=`))?.split("=").slice(1).join("=");
const temFlag = (nome) => args.includes(`--${nome}`);
const marca = opcao("marca") ? `-${opcao("marca")}` : "";
const filtro = opcao("so")?.split(",").map((s) => s.trim()).filter(Boolean);
const querido = (id) => !filtro || filtro.includes(id);

/** Mesmo esquema de assinatura de src/lib/auth.ts#criarSessaoToken. */
function criarSessaoToken({ userId, papel, versao }, secret) {
  const payload = `${userId}.${papel}.${versao}`;
  const sig = crypto.createHmac("sha256", `radar-session:${secret}`).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function executar(comando, argumentos, env) {
  return new Promise((resolve, reject) => {
    const p = spawn(comando, argumentos, { cwd: RAIZ, env, stdio: "inherit" });
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${comando} saiu com ${code}`))));
    p.on("error", reject);
  });
}

/**
 * O segredo é sorteado por rodada: um servidor sobrando de uma rodada
 * anterior ACEITA a conexão e RECUSA o cookie novo — toda captura viraria
 * tela de login sem ninguém perceber. Falha aqui, antes de subir.
 */
async function exigirPortaLivre() {
  try {
    await fetch(BASE, { redirect: "manual" });
  } catch {
    return;
  }
  throw new Error(`porta ${PORTA} ocupada (servidor de outra rodada?). Encerre-o ou use QA_PORTA=`);
}

/**
 * STUB da IA — parte do PATCH TEMPORÁRIO (ver o cabeçalho): `gemini.ts`
 * passa a ler o endpoint de `RADAR_FAKE_AI_URL`, e quem responde é este
 * servidorzinho local.
 *
 * Por que um stub HTTP em vez de simplesmente não ter chave: sem
 * `GEMINI_API_KEY` toda geração vira 503 e o painel da simulação nunca
 * mostraria um resultado. E por que não devolver o rascunho pronto de
 * outro jeito: assim o caminho inteiro é exercido de verdade — a montagem
 * do prompt, o `fetch`, a validação de schema, a reserva de cota. O que
 * está sendo substituído é o MODELO, não o código do app.
 *
 * Ele lê o PROMPT que chegou e responde de acordo, o que dá ao laço duas
 * coisas que nenhum dado semeado dá sozinho: uma FALHA de geração real
 * (para o estado "grupo com erro") e um rascunho que prova, no texto, que
 * o contexto comercial chegou ao prompt.
 */
function subirStubIa() {
  const http = require("node:http");
  const servidor = http.createServer((req, res) => {
    let corpo = "";
    req.on("data", (pedaco) => (corpo += pedaco));
    req.on("end", () => {
      const prompt = (() => {
        try {
          return JSON.parse(corpo).contents[0].parts[0].text ?? "";
        } catch {
          return "";
        }
      })();

      // A FALHA deliberada: o grupo maduro deste lead é o que produz o
      // estado "com erro" no painel, pelo caminho real (o flush tenta, a
      // geração recusa, `restaurarGrupoComErro` devolve as mensagens).
      if (prompt.includes("Clínica Veterinária Tristeza")) {
        res.writeHead(503, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: { message: "modelo sobrecarregado" } }));
        return;
      }

      // O rascunho CITA o que só pode ter vindo do contexto comercial
      // (prazo e forma de pagamento) — é assim que a imagem mostra que o
      // documento chegou ao prompt, e não só que a tela desenha texto.
      const temComercial = prompt.includes("Contexto comercial declarado pelo operador");
      const rascunho = temComercial
        ? "Oi! Atendemos sim. O site institucional sai a partir de R$1.500, pronto em 10 dias " +
          "úteis depois que você aprovar os textos — e já vai com domínio e hospedagem do " +
          "primeiro ano. Pagamento é 50% de sinal e 50% na entrega. Quer que eu te mande o link " +
          "da demonstração pra você ver?"
        : "Oi! Posso te explicar melhor. O valor fica em torno de [PREENCHER: preço] e o prazo é " +
          "de [PREENCHER: prazo]. Te mando o link da demonstração?";

      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ rascunho }) }] } }] }),
      );
    });
  });
  servidor.listen(PORTA_IA, "127.0.0.1");
  return servidor;
}

async function esperarServidor(timeoutMs = 120000) {
  const limite = Date.now() + timeoutMs;
  while (Date.now() < limite) {
    try {
      await fetch(BASE, { redirect: "manual" });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error(`servidor não respondeu em ${BASE}`);
}

/* ── Dados de exemplo ────────────────────────────────────────────────── */

const AGORA = new Date();
const iso = (diasAtras = 0) =>
  new Date(AGORA.getTime() - diasAtras * 86400000).toISOString();

/** Mesmo formato de src/lib/usuarios/senha.ts — pra o login REAL funcionar. */
const SENHA_QA = "qa-1234";
function hashSenha(senha) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(senha, salt, 100_000, 32, "sha256");
  return `pbkdf2:100000:${salt.toString("hex")}:${hash.toString("hex")}`;
}
/** Chave de dia/mês no fuso de São Paulo (mesma convenção de lib/costs). */
const chaveDia = (d = AGORA) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
const chaveMes = () => chaveDia().slice(0, 7);
/**
 * Chave do DIA OPERACIONAL (mesma regra de `lib/fila/contadores.ts`): antes
 * de `inicioHora`, o instante ainda conta como o dia anterior.
 */
function chaveDiaOperacional(inicioHora, d = AGORA) {
  const hoje = chaveDia(d);
  if (inicioHora <= 0) return hoje;
  const hora = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      hourCycle: "h23",
      hour: "2-digit",
    }).format(d),
  );
  if (hora >= inicioHora) return hoje;
  const ontem = new Date(d.getTime() - 86400000);
  return chaveDia(ontem);
}

/** Faixa cobrindo o dia inteiro, nos 7 dias — ver `janelasContato` abaixo. */
function diaInteiro(nivel) {
  return Object.fromEntries(
    [0, 1, 2, 3, 4, 5, 6].map((dia) => [
      dia,
      [{ inicio: { hora: 0, minuto: 0 }, fim: { hora: 23, minuto: 59 }, nivel }],
    ]),
  );
}

function semear() {
  const buscaId = "busca-centro";
  const base = { criadoEm: iso(3), atualizadoEm: iso(1), enriquecido: true };
  const lead = (placeId, nome, status, extra = {}) => ({
    placeId,
    nome,
    endereco: "Av. Brasil, 100 — Porto Alegre, RS",
    status,
    busca: { nicho: "dentista", regiao: "Porto Alegre RS", em: iso(3) },
    buscaId: [buscaId],
    temTelefone: true,
    telefone: "(51) 99999-0000",
    telefoneIntl: "5551999990000",
    ...base,
    ...extra,
  });

  const mapa = {
    "usuarios/admin": {
      id: "admin",
      nome: "admin",
      papel: "admin",
      ativo: true,
      sessao: 0,
      senhaHash: hashSenha(SENHA_QA),
      metas: { prospeccoesDia: 5, prospeccoesSemana: 25 },
      criadoEm: iso(30),
      atualizadoEm: iso(30),
    },
    "usuarios/membro-1": {
      id: "membro-1",
      nome: "membro-1",
      papel: "membro",
      ativo: true,
      sessao: 0,
      senhaHash: hashSenha(SENHA_QA),
      limites: { buscasDia: 30, enriquecimentosDia: 20 },
      metas: { prospeccoesDia: 4, prospeccoesSemana: 20 },
      criadoEm: iso(20),
      atualizadoEm: iso(20),
    },
    "config/app": {
      nicho: "dentista",
      regiao: "Porto Alegre RS",
      filtros: { temSite: "qualquer", temTelefone: "qualquer" },
      mensagemPadrao: "Oi {nome}, tudo bem? Montei uma prévia do site de vocês: {demo}",
      followUpDias: 4,
      maxBuscasRecorrentes: 3,
    // A tela /mundo depende do RELÓGIO: só lista país cujo minuto local cai
    // numa faixa `bom` da família escolhida. Com a tabela padrão, a mesma
    // rodada sairia cheia às 5h e vazia às 2h — e captura cujo CONTEÚDO
    // muda com a hora não prova nada. A aba abre em `/mundo?familia=
    // imobiliaria` e esta família ganha aqui uma faixa larga (5h–23h nos 7
    // dias), então há sempre país na lista, em qualquer horário de rodada.
    // As outras famílias ficam com o padrão — em especial `barbearia`, que
    // é a das FICHAS capturadas (a barra do dia delas continua mostrando a
    // escada de níveis de verdade).
    // Mesmo motivo para as duas famílias abaixo: a VISÃO da fila (--so=fila)
    // depende do relógio — quem é elegível agora muda a cada hora. Com faixa
    // de dia inteiro em todos os dias, `petshop` é SEMPRE bom (elegível) e
    // `multimarcas` é SEMPRE ruim (bloqueado por nível, e sem faixa aceita
    // em 7 dias), em qualquer horário de rodada. Os leads de fixture da fila
    // são dessas duas famílias, e só eles.
    janelasContato: {
      imobiliaria: {
        dias: Object.fromEntries(
          [0, 1, 2, 3, 4, 5, 6].map((dia) => [
            dia,
            [{ inicio: { hora: 5, minuto: 0 }, fim: { hora: 23, minuto: 0 }, nivel: "bom" }],
          ]),
        ),
      },
      petshop: { dias: diaInteiro("bom") },
      multimarcas: { dias: diaInteiro("ruim") },
    },
      atualizadoEm: iso(2),
    },
    // Fila de envio (painel em /config): pausada + tetos custom, pra
    // capturar o estado "Pausada" (o default já nasce ativo, e o botão de
    // pausa só prova que é óbvio se as duas cores aparecem em algum lugar).
    "config/fila": {
      ativo: false,
      metaDiaria: 20,
      tetoPorHora: 5,
      exigirJanelaBoa: true,
      // Os nichos dos fixtures da visão da fila (--so=fila). Um candidato de
      // "dentista" fica no pool de propósito, para a linha "fora dos nichos
      // permitidos" do funil não ser sempre zero.
      nichosPermitidos: ["petshop", "multimarcas"],
      intervaloMinimoSegundos: 240,
      inicioDiaOperacionalHora: 6,
      // Destino do disparo de teste (--so=teste). Fixo aqui para a captura
      // não depender do default do código mudar.
      numeroTeste: "5544984570105",
    },
    [`buscas/${buscaId}`]: {
      id: buscaId,
      nome: "Dentistas — Centro",
      nicho: "dentista",
      regiao: "Porto Alegre RS",
      cor: "#2f82e0",
      recorrente: true,
      qualificada: true,
      quantidade: 20,
      criadaEm: iso(3),
      totalCriados: 14,
      totalExistentes: 6,
      userId: "membro-1",
      penetracao: { comSiteProprio: 9, semSiteProprio: 11, total: 20, percentual: 0.45 },
    },
    "buscas/busca-zona-sul": {
      id: "busca-zona-sul",
      nome: "Dentistas — Zona Sul",
      nicho: "dentista",
      subNicho: "implante",
      regiao: "Porto Alegre RS",
      cor: "#149f77",
      criadaEm: iso(9),
      totalCriados: 8,
      totalExistentes: 2,
      userId: "admin",
    },
    // Outro MÊS e outro NICHO: sem ela, o agrupamento de /buscas cairia
    // sempre num grupo só e a captura não provaria nada (ver --so=listas).
    "buscas/busca-barbearias": {
      id: "busca-barbearias",
      nome: "Barbearias — Cidade Baixa",
      nicho: "barbearia",
      regiao: "Porto Alegre RS",
      cor: "#c98500",
      criadaEm: iso(47),
      totalCriados: 11,
      totalExistentes: 4,
      userId: "membro-1",
    },
    // Forma COMPLETA de CronExecucao (lib/buscas/cron.ts). Um doc encurtado
    // aqui não é "dado de exemplo pobre": o widget do painel formata
    // `totalNovos`/`buscas.length` direto, então campo faltando derruba a
    // página inteira no cliente — e, quando React desmonta a árvore, o
    // `data-theme` do <html> vai junto e TODA a captura sai no tema errado.
    "cron/ultima": {
      em: iso(0),
      concluidaEm: iso(0),
      recorrentes: 1,
      totalNovos: 3,
      totalExistentes: 11,
      buscas: [
        { buscaId: "busca-centro", nome: "Dentistas — Centro", novos: 3, existentes: 11 },
      ],
    },
    [`usage/${chaveMes()}`]: {
      period: chaveMes(),
      textSearch: 1840,
      textSearchEnterprise: 260,
      detailsEssentials: 3100,
      detailsEnterprise: 420,
      detailsProHours: 980,
      porUsuario: {
        admin: { textSearch: 900, detailsEnterprise: 200 },
        "membro-1": { textSearch: 940, detailsEnterprise: 220 },
      },
    },
    [`usage_users/admin/dias/${chaveDia()}`]: { buscas: 3, enriquecimentos: 7 },
    [`usage_users/membro-1/dias/${chaveDia()}`]: { buscas: 4, enriquecimentos: 11 },
  };

  const leads = [
    lead("lead-1", "Clínica Odonto Norte", "novo", {
      temSite: false,
      siteProprio: false,
      favorito: true,
      notas: "Sem site. Instagram ativo, 4,8 estrelas.",
    }),
    lead("lead-2", "Sorriso & Cia", "contactado", {
      temSite: true,
      siteProprio: true,
      siteUrl: "https://sorrisoecia.com.br",
      contato: { primeiroContatoEm: iso(7), primeiroContatoPor: "membro-1" },
      // `seloContato` (clique no WhatsApp) é campo DIFERENTE de `contato`
      // (mudança de status) — sem semear este aqui, a faixa amarela de
      // "já contatou" (densidades 2-4) nunca aparece em nenhuma captura.
      seloContato: { userId: "membro-1", em: iso(7) },
      detalhes: { telefone: "(51) 3333-1000", rating: 4.6, totalAvaliacoes: 88 },
    }),
    lead("lead-3", "Dental Prime", "respondeu", {
      temSite: false,
      siteProprio: false,
      contato: { primeiroContatoEm: iso(2), primeiroContatoPor: "admin" },
      demo: {
        skinId: "barbearia-editorial",
        themeId: "cadeira",
        dados: {},
        criadoEm: iso(2),
        atualizadoEm: iso(1),
        criadoPor: "admin",
      },
    }),
    lead("lead-4", "Odontologia Vale Verde", "fechado", {
      temSite: false,
      siteProprio: false,
      contato: { primeiroContatoEm: iso(12), primeiroContatoPor: "membro-1" },
      demo: {
        skinId: "lancheria-chapa",
        themeId: "chapa",
        dados: {},
        criadoEm: iso(10),
        atualizadoEm: iso(9),
        criadoPor: "membro-1",
      },
    }),
    lead("lead-5", "Implantes Centro", "novo", { temSite: false, siteProprio: false }),
    lead("lead-6", "Clínica Aurora", "contactado", {
      temSite: true,
      siteProprio: false,
      siteUrl: "https://instagram.com/clinicaaurora",
      contato: { primeiroContatoEm: iso(9), primeiroContatoPor: "admin" },
      seloContato: { userId: "admin", em: iso(9) },
    }),
    // Nome longo: é ele que prova que a linha do modo compacto TRUNCA em
    // vez de empurrar selo/score pra fora da tela do celular.
    lead("lead-7", "Centro de Odontologia Estética e Implantodontia Vale do Sol", "novo", {
      buscaId: ["busca-barbearias"],
      temSite: false,
      siteProprio: false,
      notas: "Fachada nova, sem site. Ligar depois das 14h.",
    }),
    lead("lead-8", "Studio Barba & Navalha", "respondeu", {
      buscaId: ["busca-barbearias"],
      temSite: true,
      siteProprio: true,
      siteUrl: "https://barbaenavalha.com.br",
      contato: { primeiroContatoEm: iso(5), primeiroContatoPor: "membro-1" },
    }),
    // Lead ESTRANGEIRO (Zurique, Suíça) — o único fixture com `horarios` de
    // verdade (as demais tiram a barra da estimativa por país). É ele que
    // prova a HORA DUPLA na ficha: fuso do lead (CEST, +120) × fuso de quem
    // está logado divergem, então a linha abaixo da barra, o marcador de
    // agora e o anel do WhatsApp mostram as duas horas lado a lado (ver
    // "Barra do dia por família" no ARCHITECTURE.md). Faixas cobrindo o dia
    // inteiro em todos os dias da semana — a captura só quer mostrar a hora
    // dupla, não testar recorte de expediente (isso já é `--so=barra`... não,
    // é o teste unitário de `barraDoDia.ts`).
    {
      placeId: "lead-suico",
      nome: "Kaffeehaus Zürich",
      endereco: "Bahnhofstrasse 1, 8001 Zürich, Suíça",
      status: "novo",
      busca: { nicho: "barbearia", regiao: "Zürich, Suíça", em: iso(3) },
      temTelefone: true,
      telefone: "+41 44 000 00 00",
      telefoneIntl: "41440000000",
      temSite: false,
      siteProprio: false,
      criadoEm: iso(3),
      atualizadoEm: iso(1),
      enriquecido: true,
      horarios: {
        faixas: Array.from({ length: 7 }, (_, dia) => ({
          diaAbre: dia,
          horaAbre: 0,
          minAbre: 0,
          diaFecha: dia,
          horaFecha: 23,
          minFecha: 59,
        })),
        utcOffsetMinutes: 120, // CEST (horário de verão europeu)
        obtidoEm: iso(1),
      },
    },
    // Lead NACIONAL, expediente CURTO (9h-19h, mesma âncora de
    // barraDoDia.test.ts) — ao lado do suíço (24h) prova a régua nos dois
    // extremos de duração: marca regular de 2 em 2h (10h, 14h, 18h) MAIS a
    // hora exata de cada troca de faixa da barbearia (11h30 bom→razoável,
    // 16h30 razoável→ruim), sem repetir os extremos já rotulados (9h/19h)
    // — ver ARCHITECTURE.md, "Barra do dia por família", item 14.
    {
      placeId: "lead-nacional",
      nome: "Barbearia Cidade Baixa",
      endereco: "Av. Brasil, 100 — Porto Alegre, RS",
      status: "novo",
      busca: { nicho: "barbearia", regiao: "Porto Alegre RS", em: iso(3) },
      temTelefone: true,
      telefone: "(51) 98888-0000",
      telefoneIntl: "5551988880000",
      temSite: false,
      siteProprio: false,
      criadoEm: iso(3),
      atualizadoEm: iso(1),
      enriquecido: true,
      horarios: {
        faixas: Array.from({ length: 7 }, (_, dia) => ({
          diaAbre: dia,
          horaAbre: 9,
          minAbre: 0,
          diaFecha: dia,
          horaFecha: 19,
          minFecha: 0,
        })),
        utcOffsetMinutes: -180, // Brasília
        obtidoEm: iso(1),
      },
    },
    // Lead que a FILA DE ENVIO parou: número marcado como sem WhatsApp E
    // tentativas esgotadas. Existe para as duas tarjas da ficha que nascem
    // com a fila do celular (ver "Fila de envio ao WhatsApp — as rotas")
    // terem onde aparecer: um lead que some da fila sem explicação é um
    // estado que mente, e isso não se julga por teste unitário.
    {
      placeId: "lead-fila-parada",
      nome: "Tabacaria do Mercado",
      endereco: "Av. Brasil, 300 — Porto Alegre, RS",
      status: "novo",
      busca: { nicho: "barbearia", regiao: "Porto Alegre RS", em: iso(3) },
      temTelefone: true,
      telefone: "(51) 97777-0000",
      telefoneIntl: "5551977770000",
      temSite: false,
      siteProprio: false,
      telefoneInvalido: true,
      criadoEm: iso(3),
      atualizadoEm: iso(1),
      enriquecido: true,
      horarios: {
        faixas: Array.from({ length: 7 }, (_, dia) => ({
          diaAbre: dia,
          horaAbre: 9,
          minAbre: 0,
          diaFecha: dia,
          horaFecha: 19,
          minFecha: 0,
        })),
        utcOffsetMinutes: -180,
        obtidoEm: iso(1),
      },
    },
  ];
  for (const l of leads) mapa[`leads/${l.placeId}`] = l;

  // A claim correspondente, com as tentativas esgotadas (TENTATIVAS_MAX = 3).
  mapa["filaEnvios/lead-fila-parada"] = {
    leadId: "lead-fila-parada",
    estado: "falhou",
    claimId: "claim-qa",
    reservadoEm: iso(1),
    expiraEm: iso(1),
    dispositivo: "android",
    tentativas: 3,
    ultimoErro: "WhatsApp não abriu a conversa",
    enviadoEm: null,
  };

  // PENDÊNCIA DE PRINT (painel "Fila de envio" em /config): o texto saiu e o
  // anexo falhou, então a macro reportou "enviado" com `detalhe` — ver
  // ARCHITECTURE.md, "`detalheEnvio` — o texto saiu, o print não". Pendura
  // os docs de fila em leads que JÁ existem na semeadura, para não mexer no
  // tamanho de /leads (que o --so=listas mede). Três estados de propósito:
  // recente, detalhe LONGO (o pior caso de layout — o campo é cortado em
  // 300 no servidor) e um já resolvido, que só aparece em "ver resolvidas".
  const pendencias = [
    ["lead-2", "print não anexou: galeria vazia", iso(0), false],
    [
      "lead-6",
      "o whatsapp abriu a conversa e o texto saiu, mas a galeria não carregou a imagem a " +
        "tempo e o anexo foi cancelado pelo sistema; a macro seguiu para o próximo lead sem " +
        "repetir o passo do print, para não correr o risco de mandar a mensagem duas vezes",
      iso(2),
      false,
    ],
    ["lead-4", "print saiu cortado, refiz à mão", iso(5), true],
  ];
  for (const [leadId, detalhe, enviadoEm, resolvido] of pendencias) {
    mapa[`filaEnvios/${leadId}`] = {
      leadId,
      estado: "enviado",
      claimId: `claim-qa-${leadId}`,
      reservadoEm: enviadoEm,
      expiraEm: enviadoEm,
      dispositivo: "android",
      tentativas: 0,
      ultimoErro: null,
      enviadoEm,
      detalheEnvio: detalhe,
      ...(resolvido && { detalheEnvioResolvido: true }),
    };
  }

  // ── VISÃO DA FILA (painel "Fila de envio" em /config, --so=fila) ────
  //
  // Leads PRÓPRIOS, e não os de cima, porque a visão só mostra quem passa
  // na peneira estrutural inteira (status novo + telefone + demo + captura
  // PRONTA com print de celular + fuso). Família `petshop` = sempre bom
  // (elegível); `multimarcas` = sempre ruim (bloqueado), em qualquer hora
  // de rodada — ver `janelasContato` acima.
  const capturaPronta = {
    estado: "pronto",
    execucaoId: "exec-qa",
    pedidoEm: iso(2),
    imagens: [
      { ancora: "hero", tela: "celular", ordem: 1, url: "/qa.png", largura: 390, altura: 844 },
    ],
  };
  const leadDaFila = (placeId, nome, nicho) => ({
    placeId,
    nome,
    endereco: "Av. Brasil, 500 — Porto Alegre, RS",
    status: "novo",
    busca: { nicho, regiao: "Porto Alegre RS", em: iso(6) },
    temTelefone: true,
    telefone: "(51) 96666-0000",
    telefoneIntl: "5551966660000",
    temSite: false,
    siteProprio: false,
    demo: { skinId: "barbearia-editorial", themeId: "cadeira", dados: {}, criadoEm: iso(5) },
    capturas: capturaPronta,
    criadoEm: iso(6),
    atualizadoEm: iso(1),
    enriquecido: true,
    horarios: {
      faixas: Array.from({ length: 7 }, (_, dia) => ({
        diaAbre: dia,
        horaAbre: 0,
        minAbre: 0,
        diaFecha: dia,
        horaFecha: 23,
        minFecha: 59,
      })),
      utcOffsetMinutes: -180,
      obtidoEm: iso(1),
    },
  });

  // Seis elegíveis: um a mais que PAINEL_LINHAS (5), para a linha "e mais 1
  // na fila, nesta ordem" aparecer — é ela que diz que a lista é uma JANELA
  // sobre a fila, não a fila inteira.
  const elegiveis = [
    ["fila-1", "Pet Center Ipiranga"],
    ["fila-2", "Banho & Tosa Menino Deus"],
    ["fila-3", "Mundo Animal Petrópolis"],
    ["fila-4", "Pet Shop Bom Fim"],
    ["fila-5", "Clínica Veterinária Tristeza"],
    ["fila-6", "Agropet Cavalhada"],
  ];
  // A SELEÇÃO MANUAL (--so=balao e --so=fila). O lead manual é o MAIS NOVO
  // da base de propósito: pelo FIFO ele seria o último da fila, e aparecer
  // em PRIMEIRO na captura é o que prova, na imagem, que a marca fura a
  // ordem natural. O pendente é manual SEM DEMO — ele nunca é entregue, e
  // existe justamente para a lista de pendentes não ser sempre vazia.
  const MANUAL = ["fila-m1", "Casa do Pet Moinhos"];
  const PENDENTE = ["fila-p1", "Pet Vila Nova"];
  const bloqueados = [
    ["fila-b1", "Multimarcas Farrapos"],
    ["fila-b2", "Loja Multimarcas Azenha"],
  ];
  for (const [id, nome] of elegiveis) mapa[`leads/${id}`] = leadDaFila(id, nome, "petshop");
  for (const [id, nome] of bloqueados) mapa[`leads/${id}`] = leadDaFila(id, nome, "multimarcas");
  mapa[`leads/${MANUAL[0]}`] = {
    ...leadDaFila(MANUAL[0], MANUAL[1], "petshop"),
    filaManual: true,
    criadoEm: iso(1),
  };
  // Sem `demo`: reprova em `motivoEstrutural` (semDemo), então NÃO é
  // candidato — some do pool e aparece só como pendente, com o motivo.
  mapa[`leads/${PENDENTE[0]}`] = {
    ...leadDaFila(PENDENTE[0], PENDENTE[1], "petshop"),
    filaManual: true,
    demo: undefined,
    criadoEm: iso(2),
  };
  delete mapa[`leads/${PENDENTE[0]}`].demo;

  // O POOL: o cache que a visão lê (ela NUNCA reconstrói — ver
  // `lerPoolBruto`). `geradoEm` uns minutos atrás de propósito: é o retrato
  // que a tela data ao lado das sete contagens estruturais.
  const candidatoPool = (id, nicho, diasAtras) => ({
    id,
    nicho,
    offset: -180,
    faixas: Array.from({ length: 7 }, (_, dia) => ({
      diaAbre: dia,
      horaAbre: 0,
      minAbre: 0,
      diaFecha: dia,
      horaFecha: 23,
      minFecha: 59,
    })),
    criadoEm: iso(diasAtras),
  });
  mapa["filaCandidatos/pool"] = {
    geradoEm: new Date(AGORA.getTime() - 7 * 60000).toISOString(),
    candidatos: [
      ...elegiveis.map(([id], i) => candidatoPool(id, "petshop", 20 - i)),
      ...bloqueados.map(([id], i) => candidatoPool(id, "multimarcas", 12 - i)),
      // Barrado pelo NICHO: a etapa 3 do funil não pode ser sempre zero.
      candidatoPool("lead-5", "dentista", 9),
      // O MAIS NOVO de todos, e mesmo assim o primeiro da fila.
      { ...candidatoPool(MANUAL[0], "petshop", 1), manual: true },
    ],
    lidos: 312,
    truncado: false,
    estrutural: {
      status: 180,
      contactadoForaDaFila: 6,
      // O CORTE DO LEGADO na fila: criados antes de `corteLegado`, sem
      // vestígio de contato — a etiqueta mostra a data.
      legado: 14,
      descartado: 4,
      telefoneInvalido: 9,
      semTelefone: 21,
      semDemo: 60,
      capturaNaoPronta: 30,
      // Demo feita pela AUTOMAÇÃO do estoque, esperando o operador aprovar —
      // a peneira que veio com ela (ver "Automação do estoque").
      aguardandoAprovacao: 7,
      semFuso: 2,
    },
    // O pendente sai da MESMA varredura que o funil acima (é um dos
    // `semDemo` dele), e é o balão que o mostra com nome e motivo.
    manuaisPendentes: [{ id: PENDENTE[0], motivo: "semDemo" }],
    manuaisPendentesTotal: 1,
  };

  // ── EM REVISÃO: CLAIM VENCIDA SEM CONFIRMAÇÃO (--so=fila) ──────────
  //
  // Claims que MORRERAM EM SILÊNCIO: `estado: "reservado"`, prazo vencido, e
  // `expiraEm = reservadoEm + 5min` — é essa relação que a revisão lê para
  // distinguir silêncio de claim devolvida de propósito (ver
  // `claimExpiradaSemConfirmacao`). Sem prazo: uma de dias atrás continua.
  //
  // Leads PRÓPRIOS, fora do pool: quem está em revisão é justamente quem não
  // é candidato. Quatro estados de propósito — um recém reservado (1×), um de
  // DIAS atrás reservado 3× (a revisão não tem prazo, e "3×" é o aviso de que
  // talvez já tenham saído três mensagens), um doc ANTERIOR ao contador
  // `reservas` ("1× ou mais") e um cujo lead já foi CONTACTADO (reconciliado):
  // esse NÃO pode aparecer — não há o que revisar.
  const emRevisao = [
    ["fila-r1", "Ótica Mercúrio", 40, 1, "novo"],
    ["fila-r2", "Serralheria Navegantes", 3 * 24 * 60 + 10, 3, "novo"],
    ["fila-r3", "Vidraçaria Cristal do Sul", 200, null, "novo"],
    ["fila-r4", "Já Reconciliada Ltda", 90, 1, "contactado"],
  ];
  for (const [id, nome, minutosAtras, reservas, status] of emRevisao) {
    mapa[`leads/${id}`] = {
      ...leadDaFila(id, nome, "petshop"),
      status,
      // Fora do pool de propósito: candidato ele apareceria nas outras
      // listas, e em revisão é exatamente quem NÃO é candidato.
    };
    const reservadoEm = new Date(AGORA.getTime() - minutosAtras * 60000).toISOString();
    mapa[`filaEnvios/${id}`] = {
      leadId: id,
      estado: "reservado",
      claimId: `claim-qa-${id}`,
      reservadoEm,
      // +5min: exatamente o que `reservarLead` grava (RESERVA_DURACAO_MS).
      expiraEm: new Date(new Date(reservadoEm).getTime() + 5 * 60000).toISOString(),
      dispositivo: "android",
      tentativas: 0,
      ultimoErro: null,
      enviadoEm: null,
      ...(reservas !== null && { reservas }),
    };
  }

  // ── RESPOSTAS PENDENTES (painel próprio em /config, --so=respostas) ─
  //
  // Pendura nos leads da VISÃO da fila, que já existem e já têm nicho —
  // assim o painel não muda o tamanho de /leads (que o --so=listas mede).
  // Três estados de propósito: um grupo de VÁRIAS mensagens (o caso que o
  // agrupamento existe para produzir), uma mensagem só com rascunho LONGO e
  // quebras de linha (o pior caso de layout, e o texto que precisa
  // sobreviver à codificação da URL), e uma já usada — que NÃO pode
  // aparecer, é o que faz a lista esvaziar.
  const respostas = [
    {
      id: "resp-1",
      leadId: "fila-1",
      estado: "pendente",
      geradoEm: new Date(AGORA.getTime() - 4 * 60000).toISOString(),
      mensagens: [
        { texto: "Oi! Vi o site que vocês fizeram", recebidoEm: new Date(AGORA.getTime() - 9 * 60000).toISOString() },
        { texto: "ficou muito bom mesmo", recebidoEm: new Date(AGORA.getTime() - 8 * 60000).toISOString() },
        { texto: "quanto fica pra gente? e tem mensalidade?", recebidoEm: new Date(AGORA.getTime() - 7 * 60000).toISOString() },
      ],
      rascunho:
        "Que bom que gostou! Fica em R$ 2.000, sem mensalidade nenhuma — o domínio e a " +
        "hospedagem do primeiro ano já vão junto. Posso te mandar o link pra você mexer?",
    },
    {
      id: "resp-2",
      leadId: "fila-3",
      estado: "pendente",
      geradoEm: new Date(AGORA.getTime() - 26 * 60000).toISOString(),
      mensagens: [
        {
          texto: "bom dia, quem fala? recebi um link aqui de um site com o nome da minha loja",
          recebidoEm: new Date(AGORA.getTime() - 31 * 60000).toISOString(),
        },
      ],
      // Rascunho LONGO e com quebras de linha: é o pior caso de layout da
      // caixa editável, e é exatamente o texto que precisa atravessar a URI
      // de intent inteiro (ver `linkWhatsAppBusinessAndroid`).
      rascunho:
        "Bom dia! Aqui é o Willian.\n\nEu montei uma demonstração do site do Mundo Animal " +
        "Petrópolis pra te mostrar como ficaria — o link que você recebeu é ela, funcionando " +
        "de verdade, com os serviços e os horários de vocês.\n\nSe fizer sentido, fica em " +
        "R$ 2.000 (50% de sinal; 50% na entrega). Posso te explicar melhor?",
    },
    {
      // JÁ USADA: não entra na lista. É o que prova que a pendência SAI.
      id: "resp-3",
      leadId: "fila-2",
      estado: "usada",
      geradoEm: new Date(AGORA.getTime() - 90 * 60000).toISOString(),
      mensagens: [{ texto: "pode mandar", recebidoEm: new Date(AGORA.getTime() - 95 * 60000).toISOString() }],
      rascunho: "Mando agora!",
      textoUsado: "Mando agora mesmo!",
      resolvidoEm: new Date(AGORA.getTime() - 89 * 60000).toISOString(),
    },
  ];
  for (const resposta of respostas) mapa[`filaRespostas/${resposta.id}`] = resposta;

  // ── CONTEXTO COMERCIAL (--so=comercial) ─────────────────────────────
  //
  // O documento PREENCHIDO. O estado VAZIO é capturado removendo esta
  // chave no meio da rodada (`esvaziarContextoComercial`), do mesmo jeito
  // que as pendências e as respostas.
  mapa["config/contextoComercial"] = {
    texto: [
      "Fazemos site institucional (one-page ou até 5 páginas) a partir de R$1.500.",
      "Prazo: 10 dias úteis depois de aprovado o texto.",
      "Inclui domínio e hospedagem do primeiro ano, e 1 rodada de ajustes.",
      "NÃO fazemos loja virtual (e-commerce) nem sistema sob medida.",
      "Manutenção depois do primeiro ano: R$90/mês, opcional.",
      "Pagamento: 50% de sinal, 50% na entrega. Pix ou cartão em até 6x.",
    ].join("\n"),
    atualizadoEm: new Date(AGORA.getTime() - 3 * 86400000).toISOString(),
  };

  // ── GRUPOS PENDENTES (--so=respostas: a LINHA DE ESTADO) ────────────
  //
  // Dois estados que só existem ANTES de o rascunho nascer, e que o painel
  // até então não mostrava de jeito nenhum:
  //
  //  - AGUARDANDO: mensagem chegou agora, a janela de agrupamento (45s)
  //    ainda não venceu. É o "sim, a captura no celular funcionou" — sem
  //    ele, o operador via "Nenhuma resposta esperando" e não sabia se a
  //    captura falhou ou se era só a janela.
  //  - COM ERRO: grupo MADURO cuja geração falha. O laço não finge isso: o
  //    grupo é maduro de verdade, o flush roda de verdade na abertura do
  //    painel, e quem recusa é o STUB de IA (ver `subirStubIa`), que
  //    devolve 503 para o prompt deste lead. O caminho inteiro é exercido.
  mapa["filaRespostasPendentes/fila-4"] = {
    leadId: "fila-4",
    mensagens: [
      { texto: "oi, vi a mensagem de vocês", recebidoEm: new Date(AGORA.getTime() - 20000).toISOString() },
    ],
    primeiraMensagemEm: new Date(AGORA.getTime() - 20000).toISOString(),
    // 20s atrás: DENTRO da janela de 45s — não pode ser gerado antes da hora.
    ultimaMensagemEm: new Date(AGORA.getTime() - 20000).toISOString(),
    tentativas: 0,
    ultimoErro: null,
  };
  mapa["filaRespostasPendentes/fila-5"] = {
    leadId: "fila-5",
    mensagens: [
      { texto: "bom dia, vocês atendem no sábado?", recebidoEm: new Date(AGORA.getTime() - 2 * 3600000).toISOString() },
      { texto: "e quanto custa?", recebidoEm: new Date(AGORA.getTime() - 2 * 3600000).toISOString() },
    ],
    primeiraMensagemEm: new Date(AGORA.getTime() - 2 * 3600000).toISOString(),
    // DUAS HORAS atrás: maduro com folga para qualquer janela. O flush vai
    // tentar, e o stub vai recusar.
    ultimaMensagemEm: new Date(AGORA.getTime() - 2 * 3600000).toISOString(),
    tentativas: 0,
    ultimoErro: null,
  };

  // O lead de contexto que a SIMULAÇÃO já vem preenchida (o campo
  // `leadContextoExcecao` do painel "Fila de envio").
  mapa["config/fila"] = {
    ...(mapa["config/fila"] ?? {}),
    leadContextoExcecao: "fila-1",
    // JANELA FOLGADA, e não o default de 45s: entre repor o carimbo do
    // grupo e o navegador de fato carregar a /config passam segundos
    // imprevisíveis (build de produção, cinco painéis buscando, CPU do
    // laço). Com 45s o grupo "recém-chegado" às vezes amadurecia no meio
    // do caminho e virava rascunho — apagando o estado que a captura
    // existe para mostrar. 10 minutos é uma configuração legítima do
    // campo (ele é do operador) e tira a corrida do caminho.
    respostaAgrupamentoSegundos: 600,
  };

  // ── O LEAD FIXO DE TESTE (--so=teste) ───────────────────────────────
  //
  // Semeado PRONTO (demo + captura com print de celular) porque o passo do
  // disparo de teste precisa do alvo padrão servindo. Ele carrega
  // `leadDeTeste: true`, então nenhuma outra captura pode mostrá-lo: nem
  // /leads, nem /demos, nem /hoje, nem o funil da visão da fila.
  mapa["leads/radar-lead-teste"] = {
    placeId: "radar-lead-teste",
    nome: "Barbearia Dom Aurélio",
    endereco: "Rua Néo Alves Martins, 2820 — Zona 01, Maringá — PR, 87013-060",
    status: "novo",
    leadDeTeste: true,
    busca: { nicho: "barbearia", regiao: "Maringá PR", em: iso(40) },
    temSite: false,
    siteProprio: false,
    temTelefone: true,
    telefone: "(44) 3555-0142",
    telefoneIntl: "+55 44 3555-0142",
    enriquecido: false,
    horarios: {
      faixas: [2, 3, 4, 5, 6].map((dia) => ({
        diaAbre: dia,
        horaAbre: 9,
        minAbre: 0,
        diaFecha: dia,
        horaFecha: 19,
        minFecha: 0,
      })),
      utcOffsetMinutes: -180,
      obtidoEm: iso(40),
    },
    demo: { skinId: "barbearia-editorial", themeId: "cadeira", dados: {}, criadoEm: iso(40), atualizadoEm: iso(40) },
    capturas: capturaPronta,
    criadoEm: iso(40),
    atualizadoEm: iso(40),
  };

  // O CONTADOR do dia operacional (corte às 6h, como a config acima). Os
  // dois envios ficam a 30 e 50 min: dentro da hora corrida (para o "2/5 na
  // última hora" aparecer) e FORA do intervalo mínimo de 240s, para o ritmo
  // poder ficar liberado quando a captura despausar a fila.
  mapa[`filaContadores/${chaveDiaOperacional(6)}`] = {
    enviados: 4,
    envios: [
      new Date(AGORA.getTime() - 50 * 60000).toISOString(),
      new Date(AGORA.getTime() - 30 * 60000).toISOString(),
    ],
    ultimoEventoEm: new Date(AGORA.getTime() - 30 * 60000).toISOString(),
  };

  // Leads ESTRANGEIROS de imobiliária, não contatados: são eles que fazem a
  // linha do país abrir com "o que já está pago" na tela /mundo, em vez de
  // mandar direto pra busca. Dois países diferentes, de propósito — a tela
  // ordena por idioma e depois por índice.
  const paisesMundo = [
    ["mundo-pt", "Imobiliária Tejo", "Av. da Liberdade, 200, 1250-096 Lisboa, Portugal", "Lisboa, Portugal"],
    ["mundo-es", "Inmobiliaria Sol", "Calle Mayor, 3, 28013 Madrid, Espanha", "Madrid, Espanha"],
    ["mundo-es-2", "Casas del Centro", "Gran Via 8, 28013 Madrid, Espanha", "Madrid, Espanha"],
    ["mundo-mx", "Bienes Raíces Roma", "Av. Álvaro Obregón 100, 06700 Ciudad de México, México", "Cidade do México, México"],
  ];
  for (const [placeId, nome, endereco, regiao] of paisesMundo) {
    mapa[`leads/${placeId}`] = {
      placeId,
      nome,
      endereco,
      status: "novo",
      busca: { nicho: "imobiliaria", regiao, em: iso(4) },
      temSite: false,
      siteProprio: false,
      temTelefone: true,
      telefoneIntl: "351000000000",
      enriquecido: false,
      criadoEm: iso(4),
      atualizadoEm: iso(4),
    };
  }


  // ── LEADS ANTIGOS SEM VESTÍGIO (painel próprio em /config, --so=vestigio) ─
  //
  // O conjunto que motivou a tela: em "novo", criados ANTES do corte, e sem
  // vestígio nenhum de contato (sem selo, sem registro, sem primeiro
  // contato, sem doc em filaEnvios).
  //
  // Datas ABSOLUTAS, e não `iso(n)`: o corte padrão do painel é fixo
  // (CORTE_PADRAO, 2026-08-10), então uma fixture relativa a "hoje"
  // atravessaria esse dia com o tempo e o passo passaria a falhar sozinho,
  // sem ninguém mexer em nada.
  const emVestigio = (data, hora = "12:00") => `${data}T${hora}:00.000Z`;
  const leadVestigio = (placeId, nome, criadoEm, extra = {}) => ({
    placeId,
    nome,
    endereco: "Rua Antiga, 45 — Porto Alegre, RS",
    status: "novo",
    busca: { nicho: "dentista", regiao: "Porto Alegre RS", em: criadoEm },
    temTelefone: true,
    telefone: "(51) 95555-0000",
    telefoneIntl: "5551955550000",
    temSite: false,
    siteProprio: false,
    enriquecido: true,
    criadoEm,
    atualizadoEm: criadoEm,
    ...extra,
  });
  const demoVestigio = (criadoEm) => ({
    skinId: "barbearia-editorial",
    themeId: "cadeira",
    dados: {},
    criadoEm,
    atualizadoEm: criadoEm,
    // Tokens dos DOIS canais, como `garantirEnviosCanais` grava em todo
    // save — é justamente o que NÃO pode acender a coluna "aberta por fora".
    envios: [
      { token: "tok-link-qa", geradoEm: criadoEm, canal: "link" },
      { token: "tok-wa-qa", geradoEm: criadoEm, canal: "whatsapp" },
    ],
  });
  const vestigioLeads = [
    // Cru: nada além do que a busca trouxe. O caso comum da lista.
    leadVestigio("velho-1", "Consultório Santa Rita", emVestigio("2026-05-12")),
    // NOME LONGO: é ele que prova que a linha TRUNCA no celular em vez de
    // empurrar as etiquetas e a caixa de seleção para fora da tela.
    leadVestigio(
      "velho-2",
      "Centro de Odontologia Estética e Implantodontia do Vale do Sol e Região Metropolitana",
      emVestigio("2026-06-02"),
      { demo: demoVestigio(emVestigio("2026-06-03")) },
    ),
    // Com demo E captura pronta, MAS com token e nenhuma visita: o lead que
    // prova que ter token não acende "aberta por fora".
    leadVestigio("velho-3", "Odonto Bela Vista", emVestigio("2026-06-19"), {
      demo: demoVestigio(emVestigio("2026-06-20")),
      capturas: capturaPronta,
    }),
    // ABERTA POR FORA: uma visita não-interna. É a linha que o operador tem
    // que ver antes de apertar "excluir" — há link circulando.
    leadVestigio("velho-4", "Clínica Odontológica Menino Deus", emVestigio("2026-07-08"), {
      demo: demoVestigio(emVestigio("2026-07-09")),
      capturas: capturaPronta,
      demoVisitas: [
        { id: "vis-qa-1", em: emVestigio("2026-07-15", "14:30"), interna: false, canal: "link" },
      ],
    }),
    // Só visita INTERNA (preview do time): NÃO acende a coluna.
    leadVestigio("velho-5", "Dental Cristal", emVestigio("2026-07-21"), {
      demo: demoVestigio(emVestigio("2026-07-22")),
      demoVisitas: [
        { id: "vis-qa-2", em: emVestigio("2026-07-23", "10:00"), interna: true, canal: "link" },
      ],
    }),
  ];
  for (const lead of vestigioLeads) mapa[`leads/${lead.placeId}`] = lead;

  // Os três que NÃO podem aparecer, um por cláusula do recorte — sem eles o
  // passo mediria só o caminho feliz.
  mapa["leads/velho-com-selo"] = leadVestigio(
    "velho-com-selo",
    "Sorriso Antigo (contactado à mão)",
    emVestigio("2026-06-10"),
    { seloContato: { userId: "admin", em: emVestigio("2026-06-11") } },
  );
  mapa["leads/velho-na-fila"] = leadVestigio(
    "velho-na-fila",
    "Odonto Reservado pela fila",
    emVestigio("2026-06-12"),
  );
  mapa["filaEnvios/velho-na-fila"] = {
    leadId: "velho-na-fila",
    estado: "falhou",
    claimId: "claim-qa-velho",
    reservadoEm: emVestigio("2026-06-13"),
    expiraEm: emVestigio("2026-06-13"),
    dispositivo: "android",
    tentativas: 3,
    ultimoErro: "WhatsApp não abriu a conversa",
    enviadoEm: null,
  };
  mapa["leads/velho-descartado"] = leadVestigio(
    "velho-descartado",
    "Implantes Já Descartados",
    emVestigio("2026-06-14"),
    { descartado: true },
  );

  const conversa = [
    ["membro-1", "admin", "Fechei a Vale Verde hoje 🎉", 4],
    ["admin", "membro-1", "Boa! Manda o link da demo que eu reviso", 3],
    ["membro-1", "admin", "Já está em /demos, dei uma ajustada no hero", 2],
    ["admin", "membro-1", "Vi aqui, ficou muito bom. Segue nos dentistas do centro", 1],
  ];
  conversa.forEach(([de, para, texto, dias], i) => {
    mapa[`mensagens/msg-${i}`] = {
      id: `msg-${i}`,
      deUserId: de,
      paraUserId: para,
      texto,
      criadaEm: iso(dias),
      ...(i < conversa.length - 1 && { lidaEm: iso(dias) }),
    };
  });

  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

/**
 * Grava o tema no DOC do usuário — o mesmo campo que o PUT /api/tema usa.
 *
 * Cunhar só o cookie NÃO basta, e essa foi uma armadilha real: o
 * `TemaSeletor` chama `GET /api/tema` ao montar e aplica o valor do DOC
 * (é o desenho, e está certo — é como um segundo dispositivo se corrige).
 * Com o doc vazio, toda captura voltava pro tema padrão e as cinco levas
 * saíam IDÊNTICAS. Quem denunciou foi o `qa-diff.mjs`: "ácido vs vapor,
 * médio=0.000, máx=0". Daí o doc ser semeado antes de capturar, e daí a
 * asserção `exigirTema` logo depois de cada carga.
 */
function definirTemaNoDoc(userId, tema) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  mapa[`usuarios/${userId}`] = { ...mapa[`usuarios/${userId}`], tema };
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

/**
 * Abre (ou fecha) painéis da /config NO DOC do usuário — o mesmo campo que
 * o `PUT /api/preferencias/paineis` grava, e a mesma técnica de
 * `definirTemaNoDoc`, pelo mesmo motivo: o estado que a página resolve no
 * SERVIDOR não muda por cunhar cookie nenhum.
 *
 * É o que os passos que inspecionam um painel (`--so=pendencias`, `fila`,
 * `respostas`, `teste`) chamam antes de navegar: a /config nasce com TUDO
 * FECHADO, e um laço que mede a altura de um painel fechado mede zero. As
 * asserções deles continuam iguais; o que mudou é que agora precisam DIZER
 * qual painel estão olhando.
 */
function definirPaineisAbertosNoDoc(userId, ids) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  mapa[`usuarios/${userId}`] = { ...mapa[`usuarios/${userId}`], paineisConfigAbertos: ids };
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

/** Os painéis guardados como abertos — para provar que um link NÃO gravou. */
function paineisAbertosNoDoc(userId) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  return mapa[`usuarios/${userId}`]?.paineisConfigAbertos ?? [];
}

/**
 * Tira (e devolve) as pendências de print do banco falso, para capturar o
 * ESTADO VAZIO da lista sem derrubar o servidor — o banco é um ARQUIVO,
 * mesmo motivo de `definirTemaNoDoc` poder trocar o tema no meio da rodada.
 */
let pendenciasGuardadas = null;
function esvaziarPendencias() {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  pendenciasGuardadas = {};
  for (const chave of Object.keys(mapa)) {
    if (chave.startsWith("filaEnvios/") && mapa[chave].detalheEnvio) {
      pendenciasGuardadas[chave] = mapa[chave];
      delete mapa[chave];
    }
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

function restaurarPendencias() {
  if (!pendenciasGuardadas) return;
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  Object.assign(mapa, pendenciasGuardadas);
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
  pendenciasGuardadas = null;
}

function lerTemaDoDoc(userId) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  return mapa[`usuarios/${userId}`]?.tema;
}

/* ── Captura ─────────────────────────────────────────────────────────── */

async function contextoLogado(
  browser,
  { viewport, userId = "admin", papel = "admin", secret, tema, userAgent, timezoneId },
) {
  const ctx = await browser.newContext({
    viewport,
    // O fuso do OPERADOR, para quem a tela mostra hora do navegador (ver --so=expiracao).
    ...(timezoneId && { timezoneId }),
    ...(viewport === VIEWPORT_CELULAR && { deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
    // O agente importa em UM lugar só: o painel de respostas pendentes
    // mostra o botão do Business apenas no ANDROID (ver `podeAbrirBusiness`
    // em lib/wa.ts). O Chromium do laço se apresenta como desktop, então
    // sem isto a captura do celular mostraria o caminho de copiar — o
    // contrário do que ela existe para provar.
    ...(userAgent && { userAgent }),
    reducedMotion: "no-preference",
  });
  await ctx.addCookies([
    {
      name: "radar_session",
      value: criarSessaoToken({ userId, papel, versao: 0 }, secret),
      url: BASE,
    },
    // O cookie-espelho do tema é o que o RootLayout lê no servidor. Cunhá-lo
    // aqui reproduz exatamente o estado de quem já tinha escolhido o tema.
    ...(tema ? [{ name: "radar_tema", value: tema, url: BASE }] : []),
  ]);
  return ctx;
}

async function assentar(page) {
  // As páginas do app buscam dados no cliente; `networkidle` sozinho pega o
  // HTML antes das listas chegarem.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(700);
}

/** Confere que a captura é a PÁGINA, não a tela de login (cookie recusado). */
async function exigirLogado(page, onde) {
  if (new URL(page.url()).pathname === "/login") {
    throw new Error(`caiu no /login em ${onde} — cookie de sessão recusado`);
  }
}

/**
 * O cromo continua ONDE DEVE: header colado no topo, barra de navegação
 * colada no rodapé da viewport. Existe porque a iridescência entrou como
 * `::after`, e `::after` precisa de ancestral posicionado — a primeira
 * versão pôs `position: relative` na classe `.cromo-linha`, que tem a mesma
 * especificidade das utilities do Tailwind e vem DEPOIS delas no arquivo:
 * venceu o `fixed` da nav e jogou a barra de volta pro fluxo, grudada
 * embaixo do header. Nenhum teste unitário julga isso; a captura mostrou e
 * esta asserção passa a cobrar.
 */
async function exigirCromoNoLugar(page, onde) {
  const caixas = await page.evaluate(() => {
    const header = document.querySelector("header");
    const nav = document.querySelector("nav");
    return {
      navBottom: nav?.getBoundingClientRect().bottom ?? null,
      navPosicao: nav ? getComputedStyle(nav).position : null,
      headerTop: header?.getBoundingClientRect().top ?? null,
      viewport: window.innerHeight,
    };
  });
  if (caixas.navPosicao === null) throw new Error(`sem <nav> em ${onde}`);
  if (caixas.navPosicao !== "fixed") {
    throw new Error(`nav não está fixed em ${onde} (position: ${caixas.navPosicao})`);
  }
  if (Math.abs(caixas.viewport - caixas.navBottom) > 2) {
    throw new Error(
      `nav fora do rodapé em ${onde}: bottom=${caixas.navBottom}, viewport=${caixas.viewport}`,
    );
  }
}

/** Confere que a captura é do tema PEDIDO (ver definirTemaNoDoc). */
async function exigirTema(page, tema, onde) {
  const ativo = await page.evaluate(() => document.documentElement.dataset.theme);
  if (ativo !== tema) {
    throw new Error(`tema errado em ${onde}: pedido "${tema}", ativo "${ativo}"`);
  }
}

async function folhaDeContato(page, titulo, arquivo, linhas) {
  const cells = await Promise.all(
    linhas.map(async (linha) => ({
      rotulo: linha.rotulo,
      itens: await Promise.all(
        linha.itens.map(async (item) => ({
          rotulo: item.rotulo,
          src: `data:image/png;base64,${(await fs.readFile(item.png)).toString("base64")}`,
        })),
      ),
    })),
  );
  const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;color:#eee;font:13px system-ui">
    <div style="padding:10px 14px;font-size:15px;font-weight:600">${titulo}</div>
    ${cells
      .map(
        (linha) => `<div style="display:flex;gap:6px;padding:0 14px 10px;align-items:flex-start">${linha.itens
          .map(
            (item) => `<figure style="margin:0;flex:1;min-width:0">
              <figcaption style="padding:2px 0;color:#9a9a9a">${linha.rotulo} · ${item.rotulo}</figcaption>
              <img src="${item.src}" style="width:100%;display:block;border:1px solid #333">
            </figure>`,
          )
          .join("")}</div>`,
      )
      .join("")}
  </body>`;
  await page.setContent(html);
  await page.waitForTimeout(200);
  const destino = path.join(SAIDA, `_folha-${arquivo}${marca}.png`);
  await page.screenshot({ path: destino, fullPage: true });
  return destino;
}

/* ── Item: compactação de /leads e /buscas (`--so=listas`) ───────────── */

/**
 * As duas telas longas, no CELULAR, dirigindo os controles DE VERDADE —
 * não uma preferência semeada no banco. Estado semeado provaria só que o
 * componente sabe renderizar denso; o que precisa ser verificado é o
 * caminho inteiro: tocar no controle → gravar no doc → recarregar e
 * continuar na densidade escolhida.
 *
 * Junto das capturas, o PORTÃO deste item, em quatro cobranças:
 *
 *   1. **nenhum slot renderiza com altura OU largura zero** — e "slot" aqui
 *      não é só a linha da lista: é cada folha com conteúdo dentro dela
 *      (ponto de cor, selo de status, chip de score, nome). É o análogo,
 *      para as listas, do `--so=colapso` das skins: um selo que "some" por
 *      colapsar a caixa não aparece como erro em captura nenhuma — a tela
 *      só fica um pouco mais vazia —, mas leva embora o estado do lead. A
 *      largura entrou junto da altura porque é ela que colapsa nas
 *      densidades altas, onde a coluna tem ~85px;
 *   2. **a grade tem mesmo N colunas** — contando quantos cards dividem a
 *      primeira linha. Sem isso, `grid-cols-N` montado em runtime (que o
 *      Tailwind não gera) passaria despercebido: a tela continuaria certa,
 *      só que sempre em 1 coluna;
 *   3. **densidade maior encurta a lista** — senão não houve densificação
 *      nenhuma;
 *   4. nada vaza horizontalmente da viewport do celular.
 */
async function medirListas(browser, secret) {
  const gerados = [];
  const ctx = await contextoLogado(browser, {
    viewport: VIEWPORT_CELULAR,
    secret,
    tema: "escuro",
  });
  const page = await ctx.newPage();
  const problemas = [];
  const itens = [];

  /** Altura de cada item de lista + do cabeçalho de grupo visíveis na tela. */
  const medirLinhas = (seletor) =>
    page.$$eval(seletor, (nos) =>
      nos.map((no) => {
        const r = no.getBoundingClientRect();
        return {
          altura: Math.round(r.height),
          largura: Math.round(r.width),
          direita: Math.round(r.right),
          topo: Math.round(r.top),
          texto: (no.textContent ?? "").trim().slice(0, 40),
        };
      }),
    );

  // O ponto de cor da busca tem hook próprio porque ele já sumiu uma vez
  // sem ninguém notar: <span> inline ignora width/height, então bastou ele
  // deixar de ser filho direto de um flex pra virar uma caixa 0×0 — a tela
  // continua "certa", só sem o ponto.
  const conferirPontos = async (onde) => {
    const pontos = await medirLinhas("[data-ponto-busca]");
    for (const ponto of pontos) {
      if (ponto.altura <= 0 || ponto.largura <= 0) {
        problemas.push(`${onde}: ponto de cor com caixa zerada (${ponto.largura}×${ponto.altura})`);
      }
    }
  };

  /**
   * As FOLHAS com conteúdo dentro de cada card. É onde a densidade
   * machuca: o card continua com altura, e o que colapsa é o selo, o ponto
   * ou o chip lá dentro.
   *
   * Folha sem texto E sem fundo é pulada de propósito — o card completo
   * tem um `<span />` vazio de espaçamento, que é legitimamente 0×0. O que
   * sobra é exatamente o que se vê: quem tem texto, e quem é pintado (os
   * pontos de cor e de status, que são spans vazios COM fundo).
   */
  const conferirSlots = async (onde, seletor) => {
    const slots = await page.$$eval(seletor, (nos) =>
      nos.flatMap((no) =>
        [...no.querySelectorAll("*")]
          .filter((el) => {
            if (el.children.length > 0) return false;
            if (el.closest("svg")) return false;
            // Escondido por ESTE ou por um pai (o status escrito das 4 colunas só
            // existe do `sm` para cima). Caixa zerada por engano continua "visível".
            if (!el.checkVisibility()) return false;
            const estilo = getComputedStyle(el);
            const pintado =
              estilo.backgroundImage !== "none" ||
              !/^rgba\(0, 0, 0, 0\)$|^transparent$/.test(estilo.backgroundColor);
            return (el.textContent ?? "").trim().length > 0 || pintado;
          })
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              altura: Math.round(r.height),
              largura: Math.round(r.width),
              tag: el.tagName.toLowerCase(),
              texto: (el.textContent ?? "").trim().slice(0, 24),
            };
          }),
      ),
    );
    for (const slot of slots) {
      if (slot.altura <= 0 || slot.largura <= 0) {
        problemas.push(
          `${onde}: slot <${slot.tag}> com caixa zerada (${slot.largura}×${slot.altura}) — "${slot.texto}"`,
        );
      }
    }
    return slots.length;
  };

  /**
   * Quantos cards dividem a PRIMEIRA linha da grade — é a única maneira de
   * provar que a grade saiu do lugar. Comparar por `top` e não por `left`
   * porque cards da mesma linha podem ter alturas diferentes.
   */
  const colunasNaPrimeiraLinha = (linhas) => {
    if (linhas.length === 0) return 0;
    const topo = Math.min(...linhas.map((l) => l.topo));
    return linhas.filter((l) => Math.abs(l.topo - topo) <= 2).length;
  };

  const conferir = async (onde, seletor) => {
    const linhas = await medirLinhas(seletor);
    if (linhas.length === 0) problemas.push(`${onde}: nenhuma linha renderizada (${seletor})`);
    for (const linha of linhas) {
      if (linha.altura <= 0 || linha.largura <= 0) {
        problemas.push(
          `${onde}: linha com caixa zerada (${linha.largura}×${linha.altura}) — "${linha.texto}"`,
        );
      }
      if (linha.direita > VIEWPORT_CELULAR.width + 1) {
        problemas.push(
          `${onde}: linha vazando ${linha.direita - VIEWPORT_CELULAR.width}px da viewport — "${linha.texto}"`,
        );
      }
    }
    const slots = await conferirSlots(onde, seletor);
    if (slots === 0) problemas.push(`${onde}: nenhum slot com conteúdo dentro dos cards`);
    await conferirPontos(onde);
    return linhas;
  };

  /** Toca no botão de N cards por linha e espera a gravação otimista. */
  const escolherDensidade = async (n) => {
    await page.getByRole("button", { name: `${n} card${n > 1 ? "s" : ""} por linha` }).click();
    await page.waitForTimeout(350);
  };

  const capturar = async (rotulo, arquivo) => {
    const png = path.join(SAIDA, `listas-${arquivo}${marca}.png`);
    await page.screenshot({ path: png, fullPage: true });
    gerados.push(png);
    itens.push({ rotulo, png });
    return png;
  };

  const alturaMedia = (linhas) =>
    linhas.length === 0 ? 0 : linhas.reduce((s, l) => s + l.altura, 0) / linhas.length;

  // ── /leads: as quatro densidades, uma a uma ───────────────────────
  await page.goto(`${BASE}/leads`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  await exigirLogado(page, "listas/leads");

  const alturaPorDensidade = {};
  for (const n of [1, 2, 3, 4]) {
    await escolherDensidade(n);
    const linhas = await conferir(`leads densidade ${n}`, "section ul > li");
    alturaPorDensidade[n] = alturaMedia(linhas);
    const colunas = colunasNaPrimeiraLinha(linhas);
    // `Math.min` porque o último grupo da tela pode ter menos cards do que
    // colunas — o que se cobra é que a grade não fique ABAIXO do escolhido.
    if (colunas !== Math.min(n, linhas.length)) {
      problemas.push(
        `leads densidade ${n}: ${colunas} card(s) na primeira linha (esperado ${Math.min(n, linhas.length)}) — a grade não aplicou`,
      );
    }
    await capturar(`leads · ${n} por linha`, `leads-d${n}`);
  }

  for (const [menor, maior] of [
    [1, 2],
    [2, 3],
    [3, 4],
  ]) {
    if (alturaPorDensidade[maior] >= alturaPorDensidade[menor]) {
      problemas.push(
        `leads: densidade ${maior} não encurtou o card (média ${alturaPorDensidade[maior].toFixed(
          0,
        )}px vs ${alturaPorDensidade[menor].toFixed(0)}px da ${menor})`,
      );
    }
  }

  // Recarrega: a escolha tem que ter ido pro DOC, não pro estado local.
  await page.reload({ waitUntil: "domcontentloaded" });
  await assentar(page);
  const persistidas = await conferir("leads densidade 4 (recarregado)", "section ul > li");
  if (colunasNaPrimeiraLinha(persistidas) !== Math.min(4, persistidas.length)) {
    problemas.push("densidade não sobreviveu à recarga (preferência não foi pro doc)");
  }
  await capturar("leads · 4 por linha após recarga", "leads-d4-recarga");

  // Densidade 1 mantém o recolher local: tocar no ▴ recolhe SÓ aquele card.
  await escolherDensidade(1);
  const antesDoRecolher = await medirLinhas("section ul > li");
  await page.getByRole("button", { name: /^Recolher / }).first().click();
  await page.waitForTimeout(300);
  const recolhidas = await conferir("leads com um recolhido", "section ul > li");
  const menores = recolhidas.filter((l) => l.altura < alturaMedia(antesDoRecolher) * 0.6);
  if (menores.length !== 1) {
    problemas.push(`tocar no ▴ recolheu ${menores.length} cards (esperado exatamente 1)`);
  }
  await capturar("leads · um card recolhido", "leads-recolhido");

  // Grupo dobrado: o cabeçalho tem que se bastar sozinho na tela.
  await page.locator('section > div > button[aria-expanded="true"]').first().click();
  await page.waitForTimeout(400);
  await conferir("leads grupo dobrado", "section > div");
  await capturar("leads · grupo dobrado", "leads-grupo-dobrado");

  // Regressão (ver "Correção de rolagem" no ARCHITECTURE.md): entrar em
  // /leads pela NAV INFERIOR — não voltando de uma ficha — tem que abrir no
  // TOPO, mesmo que a lista já tenha sido rolada nesta sessão. A causa era
  // a restauração de rolagem não distinguir "voltando da ficha" de
  // QUALQUER OUTRA chegada em /leads: uma vez a lista rolada, até o toque
  // no próprio ícone "Leads" da nav reabria no meio da fila.
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(250);
  await page.getByRole("link", { name: "Hoje" }).click();
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Leads" }).click();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1200);
  const scrollNaChegada = await page.evaluate(() => window.scrollY);
  if (scrollNaChegada !== 0) {
    problemas.push(
      `leads: entrada pela nav inferior abriu com scrollY=${scrollNaChegada} (esperado 0) — ` +
        `a restauração de rolagem só devia valer voltando de uma ficha de lead`,
    );
  }
  await capturar("leads · entrada pela nav inferior (topo)", "leads-nav-topo");

  // ── /buscas: cards dobrados + agrupamento por mês e por nicho ──────
  await page.goto(`${BASE}/buscas`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  await exigirLogado(page, "listas/buscas");
  const buscasAbertas = await conferir("buscas aberto", "section ul > li");
  await capturar("buscas · aberto", "buscas-aberto");

  // Sempre o PRIMEIRO ainda aberto: coletar os handles antes e clicar em
  // sequência não funciona — cada clique remonta a lista e invalida o resto.
  const aindaAbertas = page.locator('li button[aria-expanded="true"]');
  for (let i = 0; (await aindaAbertas.count()) > 0 && i < 20; i += 1) {
    await aindaAbertas.first().click();
    await page.waitForTimeout(150);
  }
  const buscasDobradas = await conferir("buscas dobrado", "section ul > li");
  if (alturaMedia(buscasDobradas) >= alturaMedia(buscasAbertas)) {
    problemas.push("dobrar as buscas não reduziu a altura dos cards");
  }
  await capturar("buscas · dobrado", "buscas-dobrado");

  // A grade vale para as faixas FECHADAS — e é por isso que ela só é
  // medida agora, com tudo dobrado.
  const alturaBuscaPorDensidade = {};
  for (const n of [1, 2, 3, 4]) {
    await escolherDensidade(n);
    const linhas = await conferir(`buscas densidade ${n}`, "section ul > li");
    alturaBuscaPorDensidade[n] = alturaMedia(linhas);
    const colunas = colunasNaPrimeiraLinha(linhas);
    if (colunas !== Math.min(n, linhas.length)) {
      problemas.push(
        `buscas densidade ${n}: ${colunas} faixa(s) na primeira linha (esperado ${Math.min(n, linhas.length)}) — a grade não aplicou`,
      );
    }
    await capturar(`buscas · ${n} por linha`, `buscas-d${n}`);
  }
  if (alturaBuscaPorDensidade[4] >= alturaBuscaPorDensidade[1]) {
    problemas.push("buscas: densidade 4 não encurtou a faixa fechada");
  }

  // Busca ABERTA volta a ocupar a linha inteira, mesmo na grade de 4.
  await page.locator('li button[aria-expanded="false"]').first().click();
  await page.waitForTimeout(350);
  const comUmaAberta = await conferir("buscas com uma aberta", "section ul > li");
  const abertaLarga = comUmaAberta.some((l) => l.largura > VIEWPORT_CELULAR.width * 0.8);
  if (!abertaLarga) {
    problemas.push("busca aberta não ocupou a linha inteira (col-span-full não aplicou)");
  }
  await capturar("buscas · uma aberta na grade de 4", "buscas-d4-aberta");
  await escolherDensidade(1);
  await page.waitForTimeout(200);

  for (const [modo, rotulo] of [
    ["mes", "por mês"],
    ["nicho", "por nicho"],
  ]) {
    await page.selectOption("select", modo);
    await page.waitForTimeout(400);
    await conferir(`buscas ${modo}`, "section ul > li");
    const grupos = await medirLinhas("section > button");
    if (grupos.length < 2) {
      problemas.push(`agrupamento ${modo} rendeu ${grupos.length} grupo(s) — seed sem variedade?`);
    }
    await capturar(`buscas · ${rotulo}`, `buscas-${modo}`);
  }

  // ── Ficha do lead ESTRANGEIRO: a hora dupla (ver ARCHITECTURE.md, "Barra
  // do dia por família", item 13) — fuso do lead × fuso de quem está
  // logado, na linha abaixo da barra, no marcador de agora e no anel do
  // WhatsApp.
  await page.goto(`${BASE}/leads/lead-suico`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  await exigirLogado(page, "listas/ficha-estrangeiro");
  await page.waitForSelector('[role="img"][aria-label^="Barra do dia"]');
  await conferir("ficha lead estrangeiro", '[role="img"][aria-label^="Barra do dia"]');
  const linhaHoraDupla = await page
    .locator('[role="img"][aria-label^="Barra do dia"] ~ p')
    .textContent();
  if (!linhaHoraDupla || !/^\d.*em .+ · \d.* aqui/.test(linhaHoraDupla.trim())) {
    problemas.push(
      `ficha lead estrangeiro: linha da barra não mostrou a hora dupla ("${linhaHoraDupla?.trim()}")`,
    );
  } else {
    console.log(`  [listas] hora dupla na ficha do lead estrangeiro: "${linhaHoraDupla.trim()}"`);
  }
  await capturar("ficha · lead estrangeiro (hora dupla)", "ficha-estrangeiro");

  // ── Ficha do lead NACIONAL: expediente CURTO (9h-19h) — a régua ganha
  // marca regular de 2 em 2h mais a hora exata de cada troca de faixa (ver
  // fixture acima e ARCHITECTURE.md, "Barra do dia por família", item 14).
  await page.goto(`${BASE}/leads/lead-nacional`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  await exigirLogado(page, "listas/ficha-nacional");
  await page.waitForSelector('[role="img"][aria-label^="Barra do dia"]');
  await conferir("ficha lead nacional", '[role="img"][aria-label^="Barra do dia"]');
  await capturar("ficha · lead nacional (expediente curto, régua com marcas)", "ficha-nacional");

  // ── Ficha do lead PARADO NA FILA: as duas tarjas que a fila de envio do
  // celular acrescentou (número sem WhatsApp, e parado por tentativas
  // esgotadas) mais o alternador que desfaz a marcação. Sem isto, um lead
  // que sai da fila sozinho não teria onde dizer por quê.
  await page.goto(`${BASE}/leads/lead-fila-parada`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  await exigirLogado(page, "listas/ficha-fila-parada");
  for (const [alvo, oque] of [
    [/Número sem WhatsApp — fora da fila/, "tarja de número sem WhatsApp"],
    [/Parado na fila de envio após 3 tentativas/, "tarja de lead parado"],
    [/WhatsApp não abriu a conversa/, "último erro da fila"],
  ]) {
    if ((await page.getByText(alvo).count()) === 0) {
      problemas.push(`ficha lead parado: ${oque} não apareceu`);
    }
  }
  // O alternador tem que estar no estado MARCADO — é ele que desfaz.
  const desmarcar = page.getByRole("button", { name: "Número tem WhatsApp" });
  if ((await desmarcar.count()) === 0) {
    problemas.push("ficha lead parado: alternador não ofereceu desmarcar o telefone");
  }
  await conferir("ficha lead parado", "section");
  await capturar("ficha · lead parado na fila (tarjas + desmarcar)", "ficha-fila-parada");

  gerados.push(
    await folhaDeContato(page, "Densidade de /leads e /buscas (celular)", "listas", [
      { rotulo: "leads · densidades", itens: itens.slice(0, 4) },
      { rotulo: "leads · persistência, dobras e rolagem", itens: itens.slice(4, 8) },
      { rotulo: "buscas · dobra", itens: itens.slice(8, 10) },
      { rotulo: "buscas · densidades", itens: itens.slice(10, 15) },
      { rotulo: "buscas · agrupado", itens: itens.slice(15, 17) },
      { rotulo: "ficha · lead estrangeiro", itens: itens.slice(17, 18) },
      { rotulo: "ficha · lead nacional", itens: itens.slice(18, 19) },
      { rotulo: "ficha · lead parado na fila", itens: itens.slice(19) },
    ]),
  );
  await ctx.close();

  console.log(`[listas] ${itens.length} estados capturados no celular.`);
  if (problemas.length > 0) {
    throw new Error(`[listas] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[listas] ok — nenhum slot com caixa zerada, nada vazando, grade e escada de densidade medidas.",
  );
  return gerados;
}

/* ── Item: print pendente em /config (`--so=pendencias`) ─────────────── */

/**
 * A lista de pendência de print, no painel "Fila de envio" — os leads que
 * receberam o TEXTO mas não a peça que vende (ver ARCHITECTURE.md,
 * "`detalheEnvio` — o texto saiu, o print não").
 *
 * Existe como passo próprio por causa do ESTADO VAZIO. Cheia, a lista já
 * aparece nas capturas de /config de todo tema; vazia, ela não apareceria
 * em lugar nenhum — e é justamente aí que um bloco subordinado costuma
 * deixar caixa quebrada ou espaço morto no painel. Como o banco falso é um
 * ARQUIVO, dá para esvaziar a lista entre uma captura e outra sem derrubar
 * o servidor: é o mesmo truque de `definirTemaNoDoc`.
 *
 * As cobranças, nos dois estados: nada vaza da viewport do celular (o
 * detalhe é texto livre de até 300 caracteres), nenhum slot com caixa
 * zerada, e o painel continua um só — a lista é subordinada a ele, não uma
 * seção competindo.
 */
/** Caixa do painel "Fila de envio" — altura e borda direita, em px. */
const caixaDoPainelFila = (page) =>
  page.evaluate(() => {
    // Por `data-painel`, e não pelo texto do <h2>: o cabeçalho agora carrega
    // também a linha de resumo do bloco fechado.
    const secao = document.querySelector('[data-painel="fila-envio"]');
    if (!secao) return null;
    const r = secao.getBoundingClientRect();
    return { altura: Math.round(r.height), direita: Math.round(r.right) };
  });

/**
 * As duas cobranças que valem para QUALQUER estado do painel: ele não vaza
 * da viewport, e nenhuma folha com conteúdo dentro dele renderiza com caixa
 * zerada — um slot que "some" por colapsar não aparece como erro em captura
 * nenhuma, a tela só fica um pouco mais vazia. Compartilhado por
 * `--so=pendencias` e `--so=fila`, que olham o mesmo painel.
 */
async function conferirPainelFila(page, onde, largura, problemas) {
  const caixa = await caixaDoPainelFila(page);
  if (!caixa) {
    problemas.push(`${onde}: painel "Fila de envio" não foi encontrado`);
    return null;
  }
  if (caixa.direita > largura + 1) {
    problemas.push(`${onde}: painel vaza da viewport (direita=${caixa.direita}, tela=${largura})`);
  }
  const zeradas = await page.evaluate(() => {
    // Por `data-painel`, e não pelo texto do <h2>: o cabeçalho agora carrega
    // também a linha de resumo do bloco fechado.
    const secao = document.querySelector('[data-painel="fila-envio"]');
    if (!secao) return [];
    return [...secao.querySelectorAll("*")]
      // `<option>` não tem caixa própria (quem desenha a lista é o SO), e o
      // texto dele aparece do mesmo jeito. Medi-lo aqui acusaria de "slot
      // zerado" um seletor que funciona — o aferidor procura conteúdo
      // INVISÍVEL, não conteúdo fora do fluxo do documento.
      .filter((el) => el.tagName !== "OPTION")
      // Pelo MESMO motivo: o corpo de um bloco colapsado está escondido
      // porque alguém o fechou, não porque colapsou sozinho.
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim().length > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          altura: Math.round(r.height),
          largura: Math.round(r.width),
          texto: (el.textContent ?? "").trim().slice(0, 30),
        };
      })
      .filter((s) => s.altura <= 0 || s.largura <= 0);
  });
  for (const s of zeradas) {
    problemas.push(`${onde}: slot com caixa zerada ("${s.texto}") ${s.largura}×${s.altura}`);
  }
  return caixa;
}

/**
 * A /config nasce com tudo FECHADO: sem abrir estes dois, a lista que o
 * passo existe para medir não está na tela. Reaplicado a cada iteração
 * porque `semear()` reescreve `usuarios/admin` inteiro — mesma armadilha
 * (e mesmo remédio) do `definirTemaNoDoc`.
 */
const PAINEIS_PENDENCIAS = ["fila-envio", "fila-print-pendente"];

async function medirPendencias(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  const conferirPainel = (page, onde, largura) =>
    conferirPainelFila(page, onde, largura, problemas);

  // O tema CLARO entra na leva porque é onde os tokens apagados deste bloco
  // (ink-muted, surface-2, a borda do alternador) têm menos contraste de
  // sobra — no escuro eles perdoam. As capturas de aba não cobrem isto: o
  // painel fica muito abaixo da dobra de /config.
  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_PENDENCIAS);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrirPainel = async (onde) => {
      reporGrupoNaJanela();
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `pendencias/${onde}`);
      await page.getByRole("heading", { name: "Fila de envio" }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    };

    const capturarPainel = async (rotulo, arquivo) => {
      const alvo = page.locator("section", { has: page.getByRole("heading", { name: "Fila de envio" }) });
      const png = path.join(SAIDA, `pendencias-${arquivo}-${sufixo}${marca}.png`);
      // A nav é `fixed` no rodapé: numa captura de ELEMENTO mais alto que a
      // viewport ela fica pintada por cima da última faixa do painel — e é
      // justamente ali que mora a linha de detalhe longo que se quer olhar.
      // Some com ela só durante o disparo; quem julga o cromo no lugar é o
      // `exigirCromoNoLugar` das capturas de aba.
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    // ── CHEIA: duas abertas (uma com detalhe longo), a resolvida escondida.
    await abrirPainel(`cheia/${sufixo}`);
    const cheia = await conferirPainel(page, `cheia/${sufixo}`, viewport.width);
    for (const [alvo, oque] of [
      [/Print pendente/, "título do bloco"],
      [/print não anexou: galeria vazia/, "detalhe da pendência recente"],
      [/a galeria não carregou a imagem a tempo/, "detalhe longo"],
    ]) {
      if ((await page.getByText(alvo).count()) === 0) {
        problemas.push(`cheia/${sufixo}: ${oque} não apareceu`);
      }
    }
    // A resolvida NÃO entra na visão padrão — é o que faz a lista esvaziar.
    if ((await page.getByText(/print saiu cortado/).count()) > 0) {
      problemas.push(`cheia/${sufixo}: pendência resolvida apareceu na lista padrão`);
    }
    const alternadores = await page.getByRole("button", { name: "resolvido" }).count();
    if (alternadores !== 2) {
      problemas.push(`cheia/${sufixo}: esperava 2 alternadores "resolvido", achei ${alternadores}`);
    }
    await capturarPainel("lista cheia (2 abertas, detalhe longo)", "cheia");

    // ── RESOLVIDAS: o alternador marcado, para desfazer o clique errado.
    await page.getByRole("button", { name: "ver resolvidas" }).click();
    await page.waitForTimeout(600);
    if ((await page.getByText(/print saiu cortado/).count()) === 0) {
      problemas.push(`resolvidas/${sufixo}: a pendência já fechada não apareceu`);
    }
    await conferirPainel(page, `resolvidas/${sufixo}`, viewport.width);
    await capturarPainel("ver resolvidas (alternador marcado)", "resolvidas");

    // ── VAZIA: nenhum lead pendente. O painel não pode ficar com bloco
    // quebrado nem espaço morto — some a lista, fica a linha de estado.
    esvaziarPendencias();
    await abrirPainel(`vazia/${sufixo}`);
    const vazia = await conferirPainel(page, `vazia/${sufixo}`, viewport.width);
    if ((await page.getByText("Nenhuma pendência.").count()) === 0) {
      problemas.push(`vazia/${sufixo}: o estado vazio não disse nada`);
    }
    // Escopado à lista de pendências: o funil da visão da fila, no mesmo
    // painel, também é feito de <li> — e ele não é linha de pendência.
    if ((await page.locator('[data-lista="pendencias"] li').count()) > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha de lista com a lista vazia`);
    }
    // Espaço morto: o painel vazio tem que ser MENOR que o cheio, e a
    // diferença tem que ser a lista inteira, não uma caixa vazia no lugar.
    if (cheia && vazia) {
      const encolheu = cheia.altura - vazia.altura;
      console.log(
        `  [pendencias] ${sufixo}: painel ${cheia.altura}px cheio → ${vazia.altura}px vazio (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `vazia/${sufixo}: painel não encolheu sem pendências (${cheia.altura} → ${vazia.altura})`,
        );
      }
    }
    await capturarPainel("lista vazia (sem pendência)", "vazia");

    restaurarPendencias();
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Print pendente — painel "Fila de envio" (/config)', "pendencias", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[pendencias] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[pendencias] ok — lista cheia, resolvidas e VAZIA, sem vazamento nem caixa zerada.");
  return gerados;
}

/* ── Item: leads antigos sem vestígio (`--so=vestigio`) ──────────────── */

/**
 * O painel "Leads antigos sem vestígio de contato" — a tela de revisão dos
 * leads que ninguém sabe se já foram abordados (ver
 * `lib/leads/semVestigio.ts`).
 *
 * Passo próprio, e não carona nas capturas de aba, pelos mesmos dois
 * motivos do `--so=pendencias`: o painel fica muito abaixo da dobra de
 * /config, e o ESTADO VAZIO não apareceria em captura nenhuma. Tem um
 * terceiro só dele: o DIÁLOGO DE CONFIRMAÇÃO da exclusão, que é a única
 * tela do app onde se destrói lead — o texto dela precisa caber e ser
 * legível no celular, que é onde ele vai ser lido às onze da noite.
 *
 * O painel NÃO busca ao montar (é varredura de /leads inteira — ver o
 * cabeçalho do componente), então cada carga aqui aperta "Procurar" de
 * verdade. É o caminho do operador, e é o único que produz a lista.
 *
 * O tema CLARO entra pela mesma razão do `--so=pendencias`: é onde os
 * tokens apagados (ink-muted nas etiquetas "sem demo", a borda do
 * selecionado) têm menos contraste de sobra.
 */
const PAINEIS_VESTIGIO = ["leads-sem-vestigio"];

/** Caixa do painel da revisão — altura e borda direita, em px. */
const caixaDoPainelVestigio = (page) =>
  page.evaluate(() => {
    const secao = document.querySelector('[data-painel="leads-sem-vestigio"]');
    if (!secao) return null;
    const r = secao.getBoundingClientRect();
    return { altura: Math.round(r.height), direita: Math.round(r.right) };
  });

/** Mesmas duas cobranças do painel da fila, no seletor deste painel. */
async function conferirPainelVestigio(page, onde, largura, problemas) {
  const caixa = await caixaDoPainelVestigio(page);
  if (!caixa) {
    problemas.push(`${onde}: painel da revisão não foi encontrado`);
    return null;
  }
  if (caixa.direita > largura + 1) {
    problemas.push(`${onde}: painel vaza da viewport (direita=${caixa.direita}, tela=${largura})`);
  }
  const zeradas = await page.evaluate(() => {
    const secao = document.querySelector('[data-painel="leads-sem-vestigio"]');
    if (!secao) return [];
    return [...secao.querySelectorAll("*")]
      .filter((el) => el.tagName !== "OPTION")
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim().length > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          altura: Math.round(r.height),
          largura: Math.round(r.width),
          texto: (el.textContent ?? "").trim().slice(0, 30),
        };
      })
      .filter((s) => s.altura <= 0 || s.largura <= 0);
  });
  for (const s of zeradas) {
    problemas.push(`${onde}: slot com caixa zerada ("${s.texto}") ${s.largura}×${s.altura}`);
  }
  return caixa;
}

/**
 * O CABEÇALHO FECHADO TEM DE SER ÚTIL — a regra dos painéis colapsáveis,
 * virada aferidor. O cabeçalho divide uma linha entre o título e a linha de
 * resumo, e num título comprido o resumo é espremido até virar "an…": um
 * resumo truncado não diz o estado, e o operador volta a abrir tudo para
 * saber o que está acontecendo, que é a poluição que os painéis vieram
 * resolver. Mede pelo próprio nó: `scrollWidth > clientWidth` é o truncar.
 */
async function conferirResumoLegivel(page, onde, problemas) {
  const corte = await page.evaluate(() => {
    const secao = document.querySelector('[data-painel="leads-sem-vestigio"]');
    const resumo = secao?.querySelector("h2 button > span:nth-of-type(2)");
    if (!resumo) return null;
    return {
      texto: (resumo.textContent ?? "").trim(),
      scroll: Math.round(resumo.scrollWidth),
      cliente: Math.round(resumo.clientWidth),
    };
  });
  if (!corte) {
    problemas.push(`${onde}: a linha de resumo do cabeçalho não foi encontrada`);
    return;
  }
  if (corte.scroll > corte.cliente + 1) {
    problemas.push(
      `${onde}: resumo do cabeçalho truncado ("${corte.texto}": ${corte.scroll}px de texto em ${corte.cliente}px)`,
    );
  }
}

/**
 * Some com os leads antigos do banco falso (um ARQUIVO — mesmo truque de
 * `definirTemaNoDoc`) para capturar a LISTA VAZIA sem derrubar o servidor.
 */
let vestigioGuardados = null;
function esvaziarSemVestigio() {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  vestigioGuardados = {};
  for (const chave of Object.keys(mapa)) {
    if (chave.startsWith("leads/velho-")) {
      vestigioGuardados[chave] = mapa[chave];
      delete mapa[chave];
    }
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

function restaurarSemVestigio() {
  if (!vestigioGuardados) return;
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  Object.assign(mapa, vestigioGuardados);
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
  vestigioGuardados = null;
}

async function medirSemVestigio(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_VESTIGIO);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrirPainel = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `vestigio/${onde}`);
      await page
        .getByRole("heading", { name: "Leads sem vestígio" })
        .scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    };

    // O painel não busca ao montar: quem produz a lista é o botão.
    const procurar = async () => {
      await page.getByRole("button", { name: "Procurar" }).click();
      await page.waitForTimeout(800);
    };

    const capturarPainel = async (rotulo, arquivo) => {
      const alvo = page.locator("section", {
        has: page.getByRole("heading", { name: "Leads sem vestígio" }),
      });
      const png = path.join(SAIDA, `vestigio-${arquivo}-${sufixo}${marca}.png`);
      // A nav é `fixed` no rodapé e pinta por cima da última faixa numa
      // captura de ELEMENTO mais alto que a viewport — mesma razão (e mesmo
      // remédio) do `--so=pendencias`.
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    // ── ANTES DE PROCURAR: o resumo do cabeçalho tem que DIZER que não
    // procurou — é o preço de não buscar na montagem, e ele não pode
    // parecer "lista vazia".
    await abrirPainel(`inicial/${sufixo}`);
    await conferirPainelVestigio(page, `inicial/${sufixo}`, viewport.width);
    if ((await page.getByText(/não procurado/).count()) === 0) {
      problemas.push(`inicial/${sufixo}: o cabeçalho não disse que ainda não procurou`);
    }
    await conferirResumoLegivel(page, `inicial/${sufixo}`, problemas);

    // ── LISTA CHEIA: os cinco antigos, com nome longo e "aberta por fora".
    await procurar();
    const cheia = await conferirPainelVestigio(page, `cheia/${sufixo}`, viewport.width);
    const linhas = await page.locator('[data-lista="sem-vestigio"] li').count();
    if (linhas !== 5) {
      problemas.push(`cheia/${sufixo}: esperava 5 linhas na revisão, achei ${linhas}`);
    }
    for (const [alvo, oque] of [
      [/Consultório Santa Rita/, "o lead cru"],
      [/Centro de Odontologia Estética/, "o nome longo"],
      [/Clínica Odontológica Menino Deus/, "o lead com demo aberta por fora"],
    ]) {
      if ((await page.getByText(alvo).count()) === 0) {
        problemas.push(`cheia/${sufixo}: ${oque} não apareceu`);
      }
    }
    // As três cláusulas do recorte, cobradas na tela e não só no teste
    // unitário: um filtro que passa no vitest e não chega à tela é um filtro
    // que o operador não tem.
    for (const [alvo, oque] of [
      [/Sorriso Antigo/, "lead com seloContato"],
      [/Odonto Reservado pela fila/, "lead com doc em filaEnvios"],
      [/Implantes Já Descartados/, "lead já descartado"],
    ]) {
      if ((await page.getByText(alvo).count()) > 0) {
        problemas.push(`cheia/${sufixo}: ${oque} apareceu na lista — o recorte furou`);
      }
    }
    // "aberta por fora" acende UMA vez: só o lead com visita não-interna.
    // Os outros têm token dos dois canais e (um deles) visita INTERNA — e é
    // exatamente isso que não pode acender.
    const abertas = await page.getByText("aberta por fora", { exact: true }).count();
    if (abertas !== 1) {
      problemas.push(
        `cheia/${sufixo}: "aberta por fora" acendeu ${abertas}× (esperava 1 — token e visita interna não contam)`,
      );
    }
    // O resumo do cabeçalho com a lista em mãos ("antes de … · 5 leads") —
    // é ele que o operador lê com o painel fechado.
    await conferirResumoLegivel(page, `cheia/${sufixo}`, problemas);
    await capturarPainel("lista cheia (5 antigos, 1 aberta por fora)", "cheia");

    // ── O DIÁLOGO DA EXCLUSÃO: seleção real, e o texto que promete o que o
    // código faz. É a única tela do app onde se destrói lead.
    await page.getByRole("button", { name: /marcar os 5/ }).click();
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: /Excluir em definitivo/ }).click();
    await page.waitForTimeout(400);
    const dialogo = page.locator('[role="dialog"]');
    if ((await dialogo.count()) === 0) {
      problemas.push(`dialogo/${sufixo}: o modal de confirmação não abriu`);
    } else {
      // As quatro consequências, uma a uma. O diálogo não pode perder
      // nenhuma: é a única coisa que o operador lê antes de destruir.
      for (const [alvo, oque] of [
        [/404/, "a rota pública virando 404"],
        [/há link circulando/, "o aviso do link já compartilhado"],
        [/Storage/, "as capturas e imagens saindo do Storage"],
        [/penetração/i, "a penetração por nicho e cidade"],
        [/filaEnvios/, "o doc de filaEnvios removido junto"],
        [/5 leads em definitivo/, "a contagem no título"],
      ]) {
        if ((await dialogo.getByText(alvo).count()) === 0) {
          problemas.push(`dialogo/${sufixo}: ${oque} não está escrito na confirmação`);
        }
      }
      // O botão só libera com a palavra digitada — a trava, não o enfeite.
      const confirmar = dialogo.getByRole("button", { name: "Excluir em definitivo" });
      if (!(await confirmar.isDisabled())) {
        problemas.push(`dialogo/${sufixo}: "Excluir" liberado ANTES de digitar a confirmação`);
      }
      const caixa = await dialogo.boundingBox();
      if (caixa && caixa.x + caixa.width > viewport.width + 1) {
        problemas.push(`dialogo/${sufixo}: o modal vaza da viewport`);
      }
      // O PORTÃO QUE PEGOU O BUG: a primeira versão deste diálogo passava em
      // todas as asserções de TEXTO e mesmo assim era inutilizável no
      // celular — a confirmação é longa, o modal não tinha teto de altura, e
      // o campo "digite EXCLUIR" e os botões caíam ABAIXO da dobra. Um
      // diálogo destrutivo que não dá para confirmar (nem cancelar) é pior
      // que um diálogo feio, e nenhuma asserção de conteúdo o denunciaria.
      for (const [alvo, oque] of [
        [confirmar, "o botão de confirmar"],
        [dialogo.getByRole("button", { name: "Cancelar" }), "o botão de cancelar"],
        [dialogo.getByPlaceholder("EXCLUIR"), "o campo da palavra de confirmação"],
      ]) {
        const box = await alvo.boundingBox();
        if (!box) {
          problemas.push(`dialogo/${sufixo}: ${oque} não tem caixa (não está na tela)`);
        } else if (box.y + box.height > viewport.height + 1 || box.y < -1) {
          problemas.push(
            `dialogo/${sufixo}: ${oque} está fora da viewport (y=${Math.round(box.y)}..${Math.round(box.y + box.height)}, tela=${viewport.height}) — inalcançável`,
          );
        }
      }
      const png = path.join(SAIDA, `vestigio-dialogo-${sufixo}${marca}.png`);
      await page.screenshot({ path: png });
      itens.push({ rotulo: `confirmação da exclusão · ${sufixo}`, png });
      await dialogo.getByRole("button", { name: "Cancelar" }).click();
      await page.waitForTimeout(300);
    }

    // ── LISTA VAZIA: o painel tem que ENCOLHER, sem caixa quebrada nem
    // espaço morto — só a linha de estado no lugar da lista.
    esvaziarSemVestigio();
    await abrirPainel(`vazia/${sufixo}`);
    await procurar();
    const vazia = await conferirPainelVestigio(page, `vazia/${sufixo}`, viewport.width);
    if ((await page.getByText(/Nenhum lead sem vestígio antes de/).count()) === 0) {
      problemas.push(`vazia/${sufixo}: o estado vazio não disse nada`);
    }
    if ((await page.locator('[data-lista="sem-vestigio"] li').count()) > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha de lista com a lista vazia`);
    }
    if (cheia && vazia) {
      const encolheu = cheia.altura - vazia.altura;
      console.log(
        `  [vestigio] ${sufixo}: painel ${cheia.altura}px cheio → ${vazia.altura}px vazio (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `vazia/${sufixo}: painel não encolheu sem leads (${cheia.altura} → ${vazia.altura})`,
        );
      }
    }
    await capturarPainel("lista vazia (nenhum lead no corte)", "vazia");

    restaurarSemVestigio();
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(
      folha,
      "Leads antigos sem vestígio de contato (/config)",
      "vestigio",
      [
        { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
        { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
        { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
        { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
      ],
    ),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[vestigio] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[vestigio] ok — lista cheia, diálogo de confirmação e lista VAZIA, sem vazamento nem caixa zerada.",
  );
  return gerados;
}

/* ── Item: a visão da fila em /config (`--so=fila`) ──────────────────── */

/**
 * Mexe no banco falso (um ARQUIVO, mesmo truque de `definirTemaNoDoc`) sem
 * derrubar o servidor. É assim que os estados VAZIOS são capturados: sem
 * pool, sem contador, sem elegível.
 */
function editarBanco(fn) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  fn(mapa);
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

/**
 * A VISÃO da fila — o bloco "O que vai acontecer" do painel "Fila de envio".
 *
 * Existe como passo próprio pelos ESTADOS VAZIOS. Cheio, o bloco já aparece
 * nas capturas de /config de todo tema; vazio — fila sem elegíveis, sem
 * bloqueados e contador zerado — ele não apareceria em lugar nenhum, e é
 * exatamente aí que um bloco subordinado deixa caixa quebrada ou espaço
 * morto. O terceiro estado é o pool NUNCA CONSTRUÍDO, que tem texto próprio
 * (as sete contagens estruturais ficam zeradas até a primeira chamada do
 * celular) e não pode virar um funil de zeros sem explicação.
 *
 * A REVISÃO (claim que venceu sem confirmação) entra com DOIS estados, e não
 * um: com leads em revisão (a lista, o "reservado N×" e as duas ações por
 * linha) e SEM nenhum com a fila cheia em volta — este último porque é o caso em que uma
 * lista vazia no meio de um painel cheio deixa caixa quebrada, e o estado
 * "vazia" (onde tudo está vazio junto) não o revelaria. O passo também
 * confronta o NÚMERO do funil com a quantidade de linhas da lista: eles saem
 * da mesma varredura, e se divergirem é aqui que a divergência aparece.
 *
 * O tema claro entra pelo mesmo motivo do `--so=pendencias`: é onde os
 * tokens apagados deste bloco têm menos contraste de sobra, e as capturas
 * de aba não o cobrem — o painel fica muito abaixo da dobra de /config.
 */
/** Ver `PAINEIS_PENDENCIAS`: o painel e o bloco que este passo mede. */
/* ── Item: saúde da fila (`--so=saude`) ───────────────────────────────── */

/**
 * O bloco "Saúde da fila" no topo do painel "Fila de envio" — as variáveis
 * de ambiente de que o ciclo depende, presente/ausente (ver
 * `lib/fila/saude.ts`).
 *
 * O estado deste bloco vem do AMBIENTE DO SERVIDOR, não do banco: não dá para
 * trocá-lo no meio da rodada. Por isso o passo lê o próprio `process.env`
 * (que `main` repassa ao `next start`) para saber o que ESPERAR, e a leva
 * completa são duas rodadas:
 *
 *   RADAR_DEVICE_KEY=x RADAR_DEVICE_USER_ID= APP_PUBLIC_URL= \
 *     node scripts/qa-plataforma.mjs --so=saude --marca=bloqueada
 *   RADAR_DEVICE_KEY=x RADAR_DEVICE_USER_ID=admin APP_PUBLIC_URL=https://exemplo \
 *     node scripts/qa-plataforma.mjs --so=saude --marca=ok --sem-build
 *
 * "Bloqueada" é o estado CHEIO (faixa vermelha + ausentes); "ok" é o VAZIO
 * (sem faixa, tudo verde) — e o passo cobra que o bloco ENCOLHA sem a faixa.
 */
async function medirSaude(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];
  const exigidas = ["RADAR_DEVICE_KEY", "RADAR_DEVICE_USER_ID"];
  const presente = (nome) => (process.env[nome] ?? "").trim() !== "";
  const esperaBloqueada = exigidas.some((nome) => !presente(nome));
  const estado = esperaBloqueada ? "bloqueada" : "ok";
  const segredos = ["RADAR_DEVICE_KEY", "RADAR_DEVICE_USER_ID", "APP_PUBLIC_URL"]
    .map((nome) => (process.env[nome] ?? "").trim())
    .filter((valor) => valor.length >= 4);

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", ["fila-envio"]);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();
    const onde = `saude/${estado}/${sufixo}`;

    await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
    await assentar(page);
    await exigirLogado(page, onde);
    const bloco = page.locator('[data-bloco="saude"]');
    await bloco.scrollIntoViewIfNeeded();
    await page.locator('[data-bloco="saude"] [data-variavel]').first().waitFor({ timeout: 10_000 });

    const caixa = await bloco.boundingBox();
    if (!caixa) {
      problemas.push(`${onde}: bloco de saúde não apareceu`);
    } else if (caixa.x + caixa.width > viewport.width + 1) {
      problemas.push(`${onde}: bloco vaza da viewport (direita=${caixa.x + caixa.width})`);
    }

    const variaveis = await page.locator('[data-bloco="saude"] [data-variavel]').count();
    if (variaveis !== 3) problemas.push(`${onde}: esperava 3 variáveis, achei ${variaveis}`);

    const faixa = await page.locator('[data-saude="bloqueada"]').count();
    if (esperaBloqueada && faixa !== 1) problemas.push(`${onde}: faixa de entrega bloqueada não apareceu`);
    if (!esperaBloqueada && faixa !== 0) problemas.push(`${onde}: faixa de bloqueio apareceu com tudo presente`);

    // O cabeçalho do painel não pode dizer "Ativa" quando nada sai (a
    // semente deixa a fila PAUSADA, e "Pausada" tem precedência — também é
    // verdade). Sem bloqueio, "Bloqueada" não pode aparecer.
    const resumoCabecalho = (await page.locator('[data-painel="fila-envio"] h2').first().innerText()).slice(0, 120);
    if (esperaBloqueada && /Ativa ·|^Ativa$/m.test(resumoCabecalho)) {
      problemas.push(`${onde}: o cabeçalho diz "Ativa" com a entrega bloqueada — ${JSON.stringify(resumoCabecalho)}`);
    }
    if (!esperaBloqueada && /Bloqueada/.test(resumoCabecalho)) {
      problemas.push(`${onde}: o cabeçalho diz "Bloqueada" com tudo presente`);
    }

    // Nenhum VALOR de variável na página — só nomes.
    const texto = await page.locator("body").innerText();
    for (const valor of segredos) {
      if (texto.includes(valor)) problemas.push(`${onde}: o valor de uma variável vazou na tela`);
    }

    const png = path.join(SAIDA, `saude-${estado}-${sufixo}${marca}.png`);
    const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
    await bloco.screenshot({ path: png });
    await semNav.evaluate((no) => no.remove());
    itens.push({ rotulo: `${estado} (${Math.round(caixa?.height ?? 0)}px) · ${sufixo}`, png });
    console.log(`  [saude] ${onde}: bloco ${Math.round(caixa?.height ?? 0)}px`);

    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, `Saúde da fila — ${estado} (/config)`, `saude-${estado}`, [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();
  gerados.push(...itens.map((i) => i.png));

  if (problemas.length > 0) {
    throw new Error(`[saude] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(`[saude] ok — estado "${estado}", 3 variáveis, sem valor na tela, sem vazamento.`);
  return gerados;
}

/* ── Item: reconciliação (`--so=reconciliacao`) ──────────────────────── */

/**
 * A PRÉVIA da reconciliação no painel "Fila de envio" (ver
 * `lib/fila/reconciliacao.ts`): cheia (estados variados da claim, um nome
 * longo, uma reserva de lead excluído), a CONFIRMAÇÃO aberta, e VAZIA. O
 * laço nunca clica "Confirmar" — só abre a confirmação para capturá-la.
 *
 * O botão só fica habilitado com `RADAR_DEVICE_USER_ID` no ambiente do
 * servidor (que `main` repassa do próprio `process.env`); o passo cobra o
 * estado coerente com o que recebeu.
 */
let filaEnviosGuardados = null;

function semearReconciliacao({ vazia }) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  if (filaEnviosGuardados === null) {
    filaEnviosGuardados = {};
    for (const chave of Object.keys(mapa)) {
      if (chave.startsWith("filaEnvios/")) filaEnviosGuardados[chave] = mapa[chave];
    }
  }
  for (const chave of Object.keys(mapa)) if (chave.startsWith("filaEnvios/")) delete mapa[chave];
  if (!vazia) {
    const agora = Date.now();
    const reserva = (horas, extra = {}) => {
      const reservadoEm = new Date(agora - horas * 3_600_000).toISOString();
      return {
        estado: "reservado",
        claimId: `qa-${horas}`,
        reservadoEm,
        expiraEm: new Date(new Date(reservadoEm).getTime() + 5 * 60_000).toISOString(),
        dispositivo: "android",
        tentativas: 0,
        ultimoErro: null,
        enviadoEm: null,
        ...extra,
      };
    };
    const leads = [
      ["recon-a", "Barbearia Navalha de Ouro", reserva(14)],
      ["recon-b", "Estúdio de Tatuagem Agulha Fina & Pigmento Vivo — Unidade Centro Histórico", reserva(38, { estado: "falhou", tentativas: 2 })],
      ["recon-c", "Pet Shop Bicho Feliz", reserva(62, { expiraEm: new Date(0).toISOString() })],
      ["recon-d", "Multimarcas Vitrine", reserva(86, { estado: "invalido" })],
    ];
    for (const [id, nome, envio] of leads) {
      mapa[`leads/${id}`] = {
        placeId: id,
        nome,
        status: "novo",
        enriquecido: false,
        criadoEm: "2026-06-01T00:00:00.000Z",
        atualizadoEm: "2026-06-01T00:00:00.000Z",
      };
      mapa[`filaEnvios/${id}`] = { leadId: id, ...envio };
    }
    // Reserva de lead que já foi contactado: NÃO entra na prévia.
    mapa["leads/recon-contactado"] = {
      placeId: "recon-contactado",
      nome: "Já Contactado Ltda",
      status: "contactado",
      enriquecido: false,
      criadoEm: "2026-06-01T00:00:00.000Z",
      atualizadoEm: "2026-06-01T00:00:00.000Z",
    };
    mapa["filaEnvios/recon-contactado"] = { leadId: "recon-contactado", ...reserva(20) };
    // Reserva de lead EXCLUÍDO: só contada.
    mapa["filaEnvios/recon-excluido"] = { leadId: "recon-excluido", ...reserva(100) };
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

function restaurarReconciliacao() {
  if (filaEnviosGuardados === null) return;
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  for (const chave of Object.keys(mapa)) {
    if (chave.startsWith("filaEnvios/") || chave.startsWith("leads/recon-")) delete mapa[chave];
  }
  Object.assign(mapa, filaEnviosGuardados);
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
  filaEnviosGuardados = null;
}

async function medirReconciliacao(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];
  const autorPresente = (process.env.RADAR_DEVICE_USER_ID ?? "").trim() !== "";

  try {
    for (const [viewport, sufixo, tema] of [
      [VIEWPORT_CELULAR, "celular", "escuro"],
      [VIEWPORT_DESKTOP, "desktop", "escuro"],
      [VIEWPORT_CELULAR, "celular-claro", "claro"],
      [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
    ]) {
      definirTemaNoDoc("admin", tema);
      definirPaineisAbertosNoDoc("admin", ["fila-envio", "fila-reconciliacao"]);
      const ctx = await contextoLogado(browser, { viewport, secret, tema });
      const page = await ctx.newPage();
      const bloco = page.locator('[data-painel="fila-reconciliacao"]');

      const abrir = async (onde, esperar) => {
        await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
        await assentar(page);
        await exigirLogado(page, onde);
        await bloco.scrollIntoViewIfNeeded();
        await esperar();
        await page.waitForTimeout(300);
      };

      const medir = async (onde) => {
        const caixa = await bloco.boundingBox();
        if (!caixa) {
          problemas.push(`${onde}: bloco da reconciliação não apareceu`);
          return null;
        }
        if (caixa.x + caixa.width > viewport.width + 1) {
          problemas.push(`${onde}: bloco vaza da viewport (direita=${Math.round(caixa.x + caixa.width)})`);
        }
        const larguraRolavel = await page.evaluate(() => document.documentElement.scrollWidth);
        if (larguraRolavel > viewport.width + 1) {
          problemas.push(`${onde}: a página ganhou rolagem horizontal (${larguraRolavel}px)`);
        }
        return caixa;
      };

      const capturar = async (rotulo, arquivo) => {
        const png = path.join(SAIDA, `reconciliacao-${arquivo}-${sufixo}${marca}.png`);
        const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
        await bloco.screenshot({ path: png });
        await semNav.evaluate((no) => no.remove());
        itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
      };

      // ── CHEIA: 4 a marcar (estados variados), 1 excluído, o contactado fora.
      semearReconciliacao({ vazia: false });
      await abrir(`cheia/${sufixo}`, () =>
        page.locator('[data-lista="reconciliacao"] li').first().waitFor({ timeout: 10_000 }),
      );
      const cheia = await medir(`cheia/${sufixo}`);
      const linhas = await page.locator('[data-lista="reconciliacao"] li').count();
      if (linhas !== 4) problemas.push(`cheia/${sufixo}: esperava 4 linhas, achei ${linhas}`);
      if ((await page.getByText("Já Contactado Ltda").count()) > 0) {
        problemas.push(`cheia/${sufixo}: lead já contactado apareceu na prévia`);
      }
      for (const [alvo, oque] of [
        [/reserva é de lead excluído/, "contagem do lead excluído"],
        [/falhou · 2 tent\./, "estado com tentativas"],
        [/inválido/, "estado inválido"],
      ]) {
        if ((await bloco.getByText(alvo).count()) === 0) problemas.push(`cheia/${sufixo}: ${oque} não apareceu`);
      }
      const botao = page.getByRole("button", { name: /Marcar 4 como contactados/ });
      if ((await botao.count()) !== 1) {
        problemas.push(`cheia/${sufixo}: botão "Marcar 4 como contactados" não apareceu`);
      } else if ((await botao.isEnabled()) !== autorPresente) {
        problemas.push(`cheia/${sufixo}: botão ${autorPresente ? "desabilitado" : "habilitado"} com a variável ${autorPresente ? "presente" : "ausente"}`);
      }
      await capturar("prévia cheia (4 a marcar, 1 excluído)", "cheia");

      // ── CONFIRMAÇÃO aberta (nunca confirmada pelo laço).
      if (autorPresente && (await botao.count()) === 1) {
        await botao.click();
        await page.locator('[data-reconciliacao="confirmacao"]').waitFor({ timeout: 5_000 });
        await medir(`confirmacao/${sufixo}`);
        await capturar("confirmação aberta", "confirmacao");
        await page.getByRole("button", { name: "Cancelar" }).click();
      }

      // ── VAZIA: nenhuma reserva — o bloco ENCOLHE, sem caixa vazia.
      semearReconciliacao({ vazia: true });
      await abrir(`vazia/${sufixo}`, () =>
        page.getByText("Nenhum lead reservado continua em “novo”.").waitFor({ timeout: 10_000 }),
      );
      const vazia = await medir(`vazia/${sufixo}`);
      if ((await page.locator('[data-lista="reconciliacao"] li').count()) > 0) {
        problemas.push(`vazia/${sufixo}: sobrou linha com a prévia vazia`);
      }
      if ((await page.getByRole("button", { name: /como contactados/ }).count()) > 0) {
        problemas.push(`vazia/${sufixo}: botão de marcar apareceu sem nada a marcar`);
      }
      if (cheia && vazia) {
        const encolheu = Math.round(cheia.height - vazia.height);
        console.log(`  [reconciliacao] ${sufixo}: ${Math.round(cheia.height)}px cheia → ${Math.round(vazia.height)}px vazia (−${encolheu}px)`);
        if (encolheu <= 0) problemas.push(`vazia/${sufixo}: o bloco não encolheu sem reservas`);
      }
      await capturar("prévia vazia", "vazia");

      await ctx.close();
    }
  } finally {
    restaurarReconciliacao();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Reconciliação — painel "Fila de envio" (/config)', "reconciliacao", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();
  gerados.push(...itens.map((i) => i.png));

  if (problemas.length > 0) {
    throw new Error(`[reconciliacao] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[reconciliacao] ok — prévia cheia, confirmação aberta e VAZIA, sem vazamento.");
  return gerados;
}

/* ── Item: erros do aparelho (`--so=eventos`) ───────────────────────── */

/**
 * O bloco "Erros do aparelho" do painel "Fila de envio" (ver
 * `lib/fila/eventos.ts`): toda resposta não-200 de `/api/fila/proximo` e
 * `/api/fila/confirmar`, e o confirmar tardio (200). Dois estados: CHEIO (503
 * de config, 409, 400, 500 e um 200 tardio, de hoje e de ontem, um com lead
 * de nome longo, um com lead excluído) e VAZIO. Celular e desktop, escuro e claro.
 *
 * O dia operacional é recalculado aqui do mesmo jeito que o servidor faz
 * (`diaOperacionalKey`): São Paulo é UTC−3, e a semente usa
 * `inicioDiaOperacionalHora: 6`.
 */
function diaOperacionalQa(instante, inicioHora = 6) {
  const deslocado = new Date(instante.getTime() - 3 * 3_600_000 - inicioHora * 3_600_000);
  return deslocado.toISOString().slice(0, 10);
}

function semearEventos({ vazio }) {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  for (const chave of Object.keys(mapa)) if (chave.startsWith("filaEventos/")) delete mapa[chave];
  if (!vazio) {
    const agora = Date.now();
    const hoje = diaOperacionalQa(new Date(agora));
    const ontem = diaOperacionalQa(new Date(agora - 24 * 3_600_000));
    const eventos = [
      [hoje, 12, { rota: "confirmar", status: 503, leadId: "fila-p1", claimId: "c-503", motivo: "config_error" }],
      [hoje, 40, { rota: "confirmar", status: 409, leadId: "lead-ev-longo", claimId: "c-409", motivo: "claim_invalida" }],
      [hoje, 95, { rota: "confirmar", status: 400, leadId: null, claimId: null, motivo: "corpo_invalido" }],
      [hoje, 130, { rota: "proximo", status: 500, leadId: null, claimId: null, motivo: "internal_error" }],
      [hoje, 150, { rota: "confirmar", status: 200, leadId: "lead-ev-longo", claimId: "c-tardio", motivo: "confirmado_fora_da_claim" }],
      [ontem, 26 * 60, { rota: "confirmar", status: 409, leadId: "lead-ev-excluido", claimId: "c-x", motivo: "claim_invalida" }],
    ];
    const totais = {};
    for (const [dia, minutosAtras, evento] of eventos) {
      const em = new Date(agora - minutosAtras * 60_000).toISOString();
      mapa[`filaEventos/${dia}/itens/${agora - minutosAtras * 60_000}-qa`] = { ...evento, em };
      totais[dia] ??= { total: 0, porStatus: {} };
      totais[dia].total += 1;
      totais[dia].porStatus[String(evento.status)] = (totais[dia].porStatus[String(evento.status)] ?? 0) + 1;
    }
    for (const [dia, doc] of Object.entries(totais)) mapa[`filaEventos/${dia}`] = doc;
    mapa["leads/lead-ev-longo"] = {
      placeId: "lead-ev-longo",
      nome: "Clínica Veterinária e Pet Shop Amigo Fiel — Unidade Zona Norte, Avenida Assis Brasil",
      status: "contactado",
      enriquecido: false,
      criadoEm: "2026-06-01T00:00:00.000Z",
      atualizadoEm: "2026-06-01T00:00:00.000Z",
    };
  } else {
    delete mapa["leads/lead-ev-longo"];
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

async function medirEventos(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  try {
    for (const [viewport, sufixo, tema] of [
      [VIEWPORT_CELULAR, "celular", "escuro"],
      [VIEWPORT_DESKTOP, "desktop", "escuro"],
      [VIEWPORT_CELULAR, "celular-claro", "claro"],
      [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
    ]) {
      definirTemaNoDoc("admin", tema);
      definirPaineisAbertosNoDoc("admin", ["fila-envio", "fila-eventos"]);
      const ctx = await contextoLogado(browser, { viewport, secret, tema });
      const page = await ctx.newPage();
      const bloco = page.locator('[data-painel="fila-eventos"]');

      const abrir = async (onde, esperar) => {
        await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
        await assentar(page);
        await exigirLogado(page, onde);
        await bloco.scrollIntoViewIfNeeded();
        await esperar();
        await page.waitForTimeout(300);
      };

      const medir = async (onde) => {
        const caixa = await bloco.boundingBox();
        if (!caixa) {
          problemas.push(`${onde}: bloco de erros não apareceu`);
          return null;
        }
        if (caixa.x + caixa.width > viewport.width + 1) {
          problemas.push(`${onde}: bloco vaza da viewport (direita=${Math.round(caixa.x + caixa.width)})`);
        }
        const larguraRolavel = await page.evaluate(() => document.documentElement.scrollWidth);
        if (larguraRolavel > viewport.width + 1) {
          problemas.push(`${onde}: a página ganhou rolagem horizontal (${larguraRolavel}px)`);
        }
        return caixa;
      };

      const capturar = async (rotulo, arquivo) => {
        const png = path.join(SAIDA, `eventos-${arquivo}-${sufixo}${marca}.png`);
        const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
        await bloco.screenshot({ path: png });
        await semNav.evaluate((no) => no.remove());
        itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
      };

      // ── CHEIO: 5 de hoje (um deles o confirmar tardio, 200) + 1 de ontem.
      semearEventos({ vazio: false });
      await abrir(`cheio/${sufixo}`, () => page.locator('[data-lista="eventos"] li').first().waitFor({ timeout: 10_000 }));
      const cheio = await medir(`cheio/${sufixo}`);
      const linhas = await page.locator('[data-lista="eventos"] li').count();
      if (linhas !== 6) problemas.push(`cheio/${sufixo}: esperava 6 eventos, achei ${linhas}`);
      for (const [alvo, oque] of [
        [/5 hoje/, "total do dia no cabeçalho"],
        [/tarefa já liberada SAIU/, "explicação do confirmar tardio (200)"],
        [/config_error/, "o 503 de configuração"],
        [/Clínica Veterinária e Pet Shop Amigo Fiel/, "nome do lead (não o id)"],
        [/lead excluído ou desconhecido/, "lead que não existe mais"],
        [/corpo malformado/, "explicação do 400"],
      ]) {
        if ((await bloco.getByText(alvo).count()) === 0) problemas.push(`cheio/${sufixo}: ${oque} não apareceu`);
      }
      // O placeId não aparece CRU na /config (ver "O id, onde ele PODE aparecer").
      const textoBloco = await bloco.innerText();
      for (const id of ["lead-ev-longo", "lead-ev-excluido", "fila-p1"]) {
        if (textoBloco.includes(id)) problemas.push(`cheio/${sufixo}: o id cru "${id}" apareceu no bloco`);
      }
      await capturar("cheio (503, 409, 400, 500, 200 tardio hoje + 409 ontem)", "cheio");

      // ── VAZIO.
      semearEventos({ vazio: true });
      await abrir(`vazio/${sufixo}`, () => page.getByText("Nenhum erro hoje nem ontem.").waitFor({ timeout: 10_000 }));
      const vazio = await medir(`vazio/${sufixo}`);
      if ((await page.locator('[data-lista="eventos"] li').count()) > 0) {
        problemas.push(`vazio/${sufixo}: sobrou linha com a lista vazia`);
      }
      if ((await bloco.getByText(/nenhum hoje/).count()) === 0) {
        problemas.push(`vazio/${sufixo}: o cabeçalho não diz "nenhum hoje"`);
      }
      if (cheio && vazio) {
        const encolheu = Math.round(cheio.height - vazio.height);
        console.log(`  [eventos] ${sufixo}: ${Math.round(cheio.height)}px cheio → ${Math.round(vazio.height)}px vazio (−${encolheu}px)`);
        if (encolheu <= 0) problemas.push(`vazio/${sufixo}: o bloco não encolheu sem eventos`);
      }
      await capturar("vazio", "vazio");

      await ctx.close();
    }
  } finally {
    semearEventos({ vazio: true });
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Erros do aparelho — painel "Fila de envio" (/config)', "eventos", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();
  gerados.push(...itens.map((i) => i.png));

  if (problemas.length > 0) {
    throw new Error(`[eventos] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[eventos] ok — cheio e VAZIO, sem id cru, sem vazamento.");
  return gerados;
}

const PAINEIS_FILA = ["fila-envio", "fila-visao"];

async function medirFila(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_FILA);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrirPainel = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `fila/${onde}`);
      await page.getByRole("heading", { name: "O que vai acontecer" }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    };

    const capturarPainel = async (rotulo, arquivo) => {
      const alvo = page.locator("section", {
        has: page.getByRole("heading", { name: "Fila de envio" }),
      });
      const png = path.join(SAIDA, `fila-${arquivo}-${sufixo}${marca}.png`);
      // A nav é `fixed` no rodapé e pinta por cima da última faixa numa
      // captura de elemento mais alto que a viewport — mesmo motivo do
      // `--so=pendencias`.
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    const exigirTextos = async (onde, alvos) => {
      for (const [alvo, oque] of alvos) {
        if ((await page.getByText(alvo).count()) === 0) {
          problemas.push(`${onde}: ${oque} não apareceu`);
        }
      }
    };

    // ── CHEIA: fila ativa, ritmo liberado, 6 elegíveis (5 na tela + "e mais
    //    1"), 2 bloqueados, contador andando, pool de minutos atrás.
    editarBanco((mapa) => {
      mapa["config/fila"] = { ...mapa["config/fila"], ativo: true };
    });
    await abrirPainel(`cheia/${sufixo}`);
    const cheia = await conferirPainelFila(page, `cheia/${sufixo}`, viewport.width, problemas);
    await exigirTextos(`cheia/${sufixo}`, [
      [/de 20 hoje/, "contador do dia"],
      [/O dia operacional vira às 6h/, "instante da virada do dia"],
      [/Ritmo liberado/, "linha de ritmo liberado"],
      [/Retrato do pool/, "data do retrato do pool, ao lado das contagens estruturais"],
      [/print da demo não pronto/, "linha estrutural do funil"],
      [/demo automática aguardando aprovação/, "peneira da aprovação da automação no funil"],
      [/legado sem vestígio \(criado antes de 10\/08\/2026\)/, "peneira do legado, com a data de corte"],
      [/fora dos nichos permitidos/, "etapa de nicho"],
      [/elegíveis agora/, "total de elegíveis"],
      [/Pet Center Ipiranga/, "primeiro lead elegível"],
      [/e mais 2 na fila/, "aviso de que a lista é uma janela sobre a fila"],
      [/Casa do Pet Moinhos/, "o lead MANUAL, em primeiro apesar de ser o mais novo"],
      [/Multimarcas Farrapos/, "lead bloqueado por janela"],
      [/sem faixa aceita nos próximos 7 dias/, "próxima faixa aceita do bloqueado"],
    ]);
    const proximos = await page.locator('[data-lista="proximos"] li').count();
    if (proximos !== 5) {
      problemas.push(`cheia/${sufixo}: esperava 5 próximos na tela, achei ${proximos}`);
    }
    // O manual é o PRIMEIRO da lista mesmo sendo o mais novo da base: a
    // ordem da tela é a de `ordenarCandidatos`, e é aqui que a imagem
    // prova isso em vez de o teste unitário sozinho.
    const primeiro = (await page.locator('[data-lista="proximos"] li').first().textContent()) ?? "";
    if (!primeiro.includes("Casa do Pet Moinhos") || !primeiro.includes("manual")) {
      problemas.push(
        `cheia/${sufixo}: o primeiro da fila devia ser o manual com o selo, veio "${primeiro.trim().slice(0, 60)}"`,
      );
    }
    const tirar = await page.getByRole("button", { name: "tirar da fila" }).count();
    if (tirar !== 7) {
      problemas.push(`cheia/${sufixo}: esperava 7 botões "tirar da fila", achei ${tirar}`);
    }
    // A REVISÃO: a contagem no funil e a lista logo abaixo saem da MESMA
    // varredura, então as duas têm de aparecer juntas — é a checagem de que
    // o número do funil bate com a lista.
    await exigirTextos(`cheia/${sufixo}`, [
      [/em revisão \(o aparelho não confirmou\)/, "etiqueta da revisão no funil"],
      [/Sem prazo: só sai/, "a regra ao lado do número"],
      [/Ótica Mercúrio/, "lead em revisão recém reservado"],
      [/Serralheria Navegantes/, "lead em revisão de dias atrás"],
      [/reservado 3×/, "quantas vezes foi reservado"],
      [/reservado 1× ou mais/, "doc anterior ao contador"],
      [/última reserva/, "quando foi a reserva"],
    ]);
    if ((await page.getByText("Já Reconciliada Ltda").count()) > 0) {
      problemas.push(`cheia/${sufixo}: lead já contactado apareceu na revisão`);
    }
    const linhasRevisao = await page.locator('[data-lista="revisao"] li').count();
    if (linhasRevisao !== 3) {
      problemas.push(`cheia/${sufixo}: esperava 3 leads em revisão, achei ${linhasRevisao}`);
    }
    for (const nome of ["não saiu · liberar", "saiu · contactado"]) {
      const botoes = await page.getByRole("button", { name: nome }).count();
      if (botoes !== 3) problemas.push(`cheia/${sufixo}: esperava 3 botões "${nome}", achei ${botoes}`);
    }
    // As duas ações são LARGAS: lado a lado com o texto no celular, elas já
    // passaram por cima do nome e espremeram a linha numa coluna de uma
    // palavra. Cobra que o nome não cruza com as ações e que o texto da
    // linha tem largura de gente (não uma coluna de 70px).
    const geometria = await page.evaluate(() =>
      [...document.querySelectorAll("[data-linha-revisao]")].map((li) => {
        const nome = li.querySelector("[data-nome-revisao]")?.getBoundingClientRect();
        const acoes = li.querySelector("[data-acoes-revisao]")?.getBoundingClientRect();
        const texto = li.firstElementChild?.getBoundingClientRect();
        if (!nome || !acoes || !texto) return { ok: false, motivo: "peça ausente" };
        const cruza =
          nome.left < acoes.right && nome.right > acoes.left && nome.top < acoes.bottom && nome.bottom > acoes.top;
        return { ok: !cruza && texto.width >= 160, motivo: cruza ? "nome sob as ações" : `texto com ${Math.round(texto.width)}px` };
      }),
    );
    geometria.forEach((g, i) => {
      if (!g.ok) problemas.push(`cheia/${sufixo}: linha ${i + 1} da revisão quebrada (${g.motivo})`);
    });
    // A contagem do funil é lida da TELA e confrontada com a lista: se as
    // duas divergirem, este passo reprova em vez de a divergência passar.
    const totalNoFunil = await page.evaluate(() => {
      const rotulo = [...document.querySelectorAll("p")].find((el) =>
        el.textContent?.includes("em revisão (o aparelho não confirmou)"),
      );
      return Number(rotulo?.querySelector("span:last-child")?.textContent?.trim());
    });
    if (totalNoFunil !== linhasRevisao) {
      problemas.push(
        `cheia/${sufixo}: funil diz ${totalNoFunil} em revisão, a lista tem ${linhasRevisao}`,
      );
    }
    await capturarPainel("cheia (5 próximos + 2 bloqueados + 3 em revisão)", "cheia");

    // ── SEM REVISÃO: a fila continua CHEIA e só a revisão esvazia. É o
    //    estado em que um bloco subordinado costuma deixar caixa quebrada
    //    ou espaço morto no meio de um painel que está cheio em volta —
    //    invisível no estado "vazia", onde tudo está vazio junto.
    editarBanco((mapa) => {
      for (const chave of Object.keys(mapa)) {
        if (chave.startsWith("filaEnvios/fila-r")) delete mapa[chave];
      }
    });
    await abrirPainel(`sem-revisao/${sufixo}`);
    const semRevisao = await conferirPainelFila(
      page,
      `sem-revisao/${sufixo}`,
      viewport.width,
      problemas,
    );
    await exigirTextos(`sem-revisao/${sufixo}`, [
      [/Nenhum lead em revisão/, "estado vazio da revisão"],
      [/Pet Center Ipiranga/, "a fila em volta continua cheia"],
    ]);
    const sobrouRevisao = await page.locator('[data-lista="revisao"] li').count();
    if (sobrouRevisao > 0) {
      problemas.push(`sem-revisao/${sufixo}: sobrou linha da revisão com a lista vazia`);
    }
    if (cheia && semRevisao) {
      const encolheu = cheia.altura - semRevisao.altura;
      console.log(
        `  [fila] ${sufixo}: painel ${cheia.altura}px com revisão → ${semRevisao.altura}px sem (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `sem-revisao/${sufixo}: painel não encolheu sem revisão (${cheia.altura} → ${semRevisao.altura})`,
        );
      }
    }
    await capturarPainel("sem revisão (fila cheia em volta)", "sem-revisao");

    // ── VAZIA: fila ATIVA, pool sem candidato nenhum e contador zerado — os
    //    três estados vazios de uma vez.
    editarBanco((mapa) => {
      mapa["filaCandidatos/pool"] = { ...mapa["filaCandidatos/pool"], candidatos: [] };
      for (const chave of Object.keys(mapa)) {
        if (chave.startsWith("filaContadores/")) delete mapa[chave];
      }
    });
    await abrirPainel(`vazia/${sufixo}`);
    const vazia = await conferirPainelFila(page, `vazia/${sufixo}`, viewport.width, problemas);
    await exigirTextos(`vazia/${sufixo}`, [
      [/0 de 20 hoje/, "contador zerado"],
      [/Nenhum lead elegível agora/, "estado vazio dos próximos"],
      [/Ninguém parado na janela/, "estado vazio dos bloqueados"],
      // A revisão saiu no passo acima e continua fora: aqui as TRÊS
      // listas estão vazias ao mesmo tempo, que é o piso do painel.
      [/Nenhum lead em revisão/, "estado vazio da revisão"],
    ]);
    const sobrou = await page.locator('[data-lista="proximos"] li, [data-lista="bloqueados"] li').count();
    if (sobrou > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha de lead com as listas vazias`);
    }
    if (cheia && vazia) {
      const encolheu = cheia.altura - vazia.altura;
      console.log(
        `  [fila] ${sufixo}: painel ${cheia.altura}px cheio → ${vazia.altura}px vazio (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `vazia/${sufixo}: painel não encolheu sem leads (${cheia.altura} → ${vazia.altura})`,
        );
      }
    }
    await capturarPainel("vazia (sem elegível, sem bloqueado, contador zerado)", "vazia");

    // ── SEM POOL: o celular nunca pediu tarefa. Texto próprio, não um funil
    //    de zeros sem explicação — e a fila pausada, para a tarja de ritmo.
    editarBanco((mapa) => {
      delete mapa["filaCandidatos/pool"];
      mapa["config/fila"] = { ...mapa["config/fila"], ativo: false };
    });
    await abrirPainel(`sem-pool/${sufixo}`);
    await conferirPainelFila(page, `sem-pool/${sufixo}`, viewport.width, problemas);
    await exigirTextos(`sem-pool/${sufixo}`, [
      [/O pool ainda não foi construído/, "aviso de pool inexistente"],
      [/a fila está pausada/, "tarja de ritmo pausado"],
    ]);
    await capturarPainel("sem pool + fila pausada", "sem-pool");

    // Devolve o banco ao estado semeado para a próxima leva de viewport.
    semear();
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Visão da fila — painel "Fila de envio" (/config)', "fila", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[fila] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[fila] ok — cheia, SEM REVISÃO, vazia e sem pool, sem vazamento nem caixa zerada.",
  );
  return gerados;
}

/* ── Item: o BALÃO da fila, em toda tela (`--so=balao`) ──────────────── */

/**
 * O BALÃO — indicador FIXO na lateral direita, presente em todas as telas do
 * app, admin only.
 *
 * Este passo existe por duas razões, e a segunda é a que mais importa:
 *
 *  1. os ESTADOS do balão não aparecem em captura nenhuma das outras — fila
 *     cheia, fila vazia, fila pausada e a lista de PENDENTES DE DEMO só
 *     existem aqui;
 *  2. **ele é um elemento fixo global, e a regressão provável de um elemento
 *     fixo é cobrir conteúdo.** Por isso o passo faz uma VARREDURA DE
 *     COLISÃO em todas as abas que o laço já visita: a pílula fechada não
 *     pode interceptar nenhum controle (link, botão, campo), nem o cabeçalho,
 *     nem a barra de navegação, e não pode criar rolagem horizontal. Numa
 *     captura isolada isso passaria despercebido — o balão está lá, bonito,
 *     em cima do botão de outra pessoa.
 *
 * O tema claro entra pelo mesmo motivo das outras: é onde os tokens apagados
 * têm menos contraste de sobra. O celular entra porque é o único lugar onde
 * o conteúdo ocupa a largura inteira — no desktop a coluna é centrada em
 * 512px e sobra margem vazia dos dois lados.
 */

/** A pílula fechada e o painel aberto, por `data-balao`. */
const caixaDoBalao = (page) =>
  page.evaluate(() => {
    const balao = document.querySelector("[data-balao]");
    if (!balao) return null;
    const pilula = balao.querySelector("button[aria-expanded]");
    const painel = balao.querySelector('[role="dialog"]');
    const caixa = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        topo: Math.round(r.top),
        base: Math.round(r.bottom),
        esquerda: Math.round(r.left),
        direita: Math.round(r.right),
        altura: Math.round(r.height),
        largura: Math.round(r.width),
      };
    };
    return { estado: balao.getAttribute("data-balao"), pilula: caixa(pilula), painel: caixa(painel) };
  });

/**
 * A COLISÃO: o retângulo da pílula contra o de todo controle visível da
 * tela, mais o cabeçalho e a nav. Devolve a lista do que ela cobre — vazia
 * é o resultado esperado.
 */
const colisoesDoBalao = (page) =>
  page.evaluate(() => {
    const balao = document.querySelector("[data-balao]");
    const pilula = balao?.querySelector("button[aria-expanded]");
    if (!pilula) return { erro: "pílula não encontrada" };
    const p = pilula.getBoundingClientRect();
    const cruza = (r) =>
      r.width > 0 && r.height > 0 && r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top;

    const alvos = [...document.querySelectorAll("a, button, input, select, textarea, [role='button']")]
      .filter((el) => !balao.contains(el))
      .filter((el) => {
        const estilo = getComputedStyle(el);
        return estilo.display !== "none" && estilo.visibility !== "hidden";
      });

    const cobertos = alvos
      .filter((el) => cruza(el.getBoundingClientRect()))
      .map((el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}"`);

    // CONTEÚDO, não só controle: a cobrança é "não cobre conteúdo NEM
    // botão". Folhas de texto e caixas visíveis do <main> entram — é o que
    // torna a goteira reservada uma promessa verificável, e não uma
    // impressão de quem olhou a imagem.
    const conteudo = [...(document.querySelector("main")?.querySelectorAll("*") ?? [])]
      .filter((el) => !balao.contains(el))
      .filter((el) => {
        const estilo = getComputedStyle(el);
        if (estilo.display === "none" || estilo.visibility === "hidden") return false;
        // Só o que DESENHA: folha com texto, ou caixa com fundo/borda.
        const temTexto = el.children.length === 0 && (el.textContent ?? "").trim().length > 0;
        const temCaixa =
          estilo.borderTopWidth !== "0px" ||
          (estilo.backgroundColor !== "rgba(0, 0, 0, 0)" && estilo.backgroundColor !== "transparent");
        return temTexto || temCaixa;
      })
      .filter((el) => cruza(el.getBoundingClientRect()))
      .map((el) => `conteúdo ${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30)}"`);
    cobertos.push(...conteudo.slice(0, 5));

    for (const seletor of ["header", "nav"]) {
      const el = document.querySelector(seletor);
      if (el && cruza(el.getBoundingClientRect())) cobertos.push(`o ${seletor} do cromo`);
    }

    return {
      cobertos,
      // Elemento fixo na borda direita é o jeito clássico de criar rolagem
      // horizontal sem ninguém perceber até abrir no celular.
      rolagemHorizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      viewport: document.documentElement.clientWidth,
      direitaDaPilula: Math.round(p.right),
    };
  });

/**
 * A fixture da AGENDA (`semearAgenda`) com o que o balão precisa a mais: o
 * POOL PERSISTIDO (o modo do balão nunca varre `/leads` — sem pool gravado
 * a agenda dele sai vazia), montado dos mesmos leads, e um PENDENTE de demo
 * (manual sem demo), que continua na seção própria do balão.
 */
function semearAgendaNoBalao(estado) {
  const esperado = semearAgenda(estado);
  editarBanco((mapa) => {
    const pendente = {
      placeId: "agenda-pend",
      nome: "Pet Vila Nova",
      endereco: "Av. Ipiranga, 500 - Azenha, Porto Alegre - RS, 90160-091, Brasil",
      status: "novo",
      busca: { nicho: "petshop", regiao: "Porto Alegre RS", em: iso(1) },
      temTelefone: true,
      telefoneIntl: "5551966660001",
      filaManual: true,
      criadoEm: iso(1),
      atualizadoEm: iso(1),
      enriquecido: true,
    };
    if (estado !== "vazia") mapa["leads/agenda-pend"] = pendente;
    const candidatos = Object.entries(mapa)
      .filter(([chave]) => chave.startsWith("leads/agenda-") && chave !== "leads/agenda-pend")
      .map(([, l]) => ({
        id: l.placeId,
        nicho: "petshop",
        offset: l.horarios?.utcOffsetMinutes ?? 0,
        faixas: l.horarios?.faixas ?? [],
        criadoEm: l.criadoEm,
        ...(l.filaManual === true && { manual: true }),
      }));
    mapa["filaCandidatos/pool"] = {
      geradoEm: new Date().toISOString(),
      candidatos,
      lidos: candidatos.length,
      truncado: false,
      manuaisPendentes: estado === "vazia" ? [] : [{ id: "agenda-pend", motivo: "semDemo" }],
      manuaisPendentesTotal: estado === "vazia" ? 0 : 1,
    };
  });
  return esperado;
}

async function medirBalao(browser, secret) {
  // Os estados ABERTOS mostram a agenda, e ela exige o mesmo ambiente do
  // `--so=agenda`: sem as duas da fila a entrega está bloqueada, sem
  // `APP_PUBLIC_URL` a guarda de marcadores barra todo lead.
  if (
    !process.env.RADAR_DEVICE_KEY?.trim() ||
    !process.env.RADAR_DEVICE_USER_ID?.trim() ||
    !process.env.APP_PUBLIC_URL?.trim()
  ) {
    throw new Error(
      "[balao] rodar com RADAR_DEVICE_KEY, RADAR_DEVICE_USER_ID e APP_PUBLIC_URL no ambiente (a agenda do balão aberto)",
    );
  }
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    // O balão existe em TODA tela; `/leads` é a mais carregada de controles
    // e por isso a mais dura para um elemento fixo.
    const irPara = async (url, onde) => {
      await page.goto(`${BASE}${url}`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `balao/${onde}`);
    };

    const capturar = async (rotulo, arquivo, seletor) => {
      const png = path.join(SAIDA, `balao-${arquivo}-${sufixo}${marca}.png`);
      if (seletor) {
        await page.locator(seletor).first().screenshot({ path: png });
      } else {
        await page.screenshot({ path: png });
      }
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    const exigirTextos = async (onde, alvos) => {
      for (const [alvo, oque] of alvos) {
        if ((await page.getByText(alvo).count()) === 0) {
          problemas.push(`${onde}: ${oque} não apareceu`);
        }
      }
    };

    const abrirBalao = async (onde) => {
      await page.getByRole("button", { name: /^Fila de envio/ }).click();
      await page.waitForTimeout(600);
      const caixa = await caixaDoBalao(page);
      if (caixa?.estado !== "aberto" || !caixa.painel) {
        problemas.push(`${onde}: o balão não abriu`);
        return null;
      }
      if (caixa.painel.direita > viewport.width + 1 || caixa.painel.esquerda < -1) {
        problemas.push(
          `${onde}: o painel vaza da viewport (${caixa.painel.esquerda}…${caixa.painel.direita} em ${viewport.width})`,
        );
      }
      // O painel tem rolagem própria: ele nunca pode passar do topo da tela
      // nem entrar por baixo da nav.
      if (caixa.painel.topo < 0) {
        problemas.push(`${onde}: o painel sai pelo topo da tela (topo=${caixa.painel.topo})`);
      }
      return caixa;
    };

    const fecharBalao = async () => {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
    };

    // ── FECHADO, fila cheia: a pílula diz quantas ainda saem e que está
    //    ativa. O banco semeado nasce com a fila PAUSADA, então este passo
    //    liga antes.
    editarBanco((mapa) => {
      mapa["config/fila"] = { ...mapa["config/fila"], ativo: true };
    });
    await irPara("/leads", `fechado/${sufixo}`);
    const fechado = await caixaDoBalao(page);
    if (!fechado?.pilula) {
      problemas.push(`fechado/${sufixo}: o balão não apareceu para o admin`);
    } else if (fechado.pilula.altura <= 0 || fechado.pilula.largura <= 0) {
      problemas.push(`fechado/${sufixo}: pílula com caixa zerada`);
    }
    await exigirTextos(`fechado/${sufixo}`, [[/hoje/, "o rótulo do contador na pílula"]]);
    await capturar("fechado, fila ativa (tela inteira)", "fechado");

    // ── A VARREDURA DE COLISÃO, em todas as abas que o laço já visita.
    for (const aba of ABAS) {
      await irPara(aba.url, `colisao/${aba.id}/${sufixo}`);
      const colisao = await colisoesDoBalao(page);
      if (colisao.erro) {
        problemas.push(`colisao/${aba.id}/${sufixo}: ${colisao.erro}`);
        continue;
      }
      if (colisao.cobertos.length > 0) {
        problemas.push(
          `colisao/${aba.id}/${sufixo}: a pílula cobre ${colisao.cobertos.length} elemento(s): ${colisao.cobertos.join(", ")}`,
        );
      }
      if (colisao.rolagemHorizontal) {
        problemas.push(`colisao/${aba.id}/${sufixo}: a página ganhou rolagem horizontal`);
      }
      if (colisao.direitaDaPilula > colisao.viewport) {
        problemas.push(
          `colisao/${aba.id}/${sufixo}: a pílula vaza pela direita (${colisao.direitaDaPilula} > ${colisao.viewport})`,
        );
      }
    }
    console.log(`  [balao] ${sufixo}: colisão conferida nas ${ABAS.length} abas`);

    // ── ABERTO, agenda CHEIA: os 5 primeiros da agenda — a mesma ordem e
    //    os mesmos textos do painel —, o selo manual em primeiro, o que
    //    sobrou, o link para a agenda completa, e os PENDENTES DE DEMO com
    //    o motivo visível.
    const linhasDoBalao = () =>
      page.$$eval("[data-linha-agenda-balao] a", (as) => as.map((a) => (a.textContent ?? "").trim()));
    let esperado = semearAgendaNoBalao("cheia");
    // Nenhum painel guardado: o painel da fila só abre se o LINK o abrir.
    definirPaineisAbertosNoDoc("admin", []);
    await irPara("/leads", `aberto/${sufixo}`);
    await abrirBalao(`aberto/${sufixo}`);
    await page.waitForSelector("[data-linha-agenda-balao]", { timeout: 20000 }).catch(() => {});
    await exigirTextos(`aberto/${sufixo}`, [
      [/de 7 hoje/, "contador do dia"],
      [/Ritmo liberado/, "linha de ritmo"],
      [/nada aqui dispara envio/, "o aviso de que a tela é só leitura"],
      [/^Próximos$/, "título dos próximos (a agenda)"],
      [/já pode sair/, "o motivo da primeira linha"],
      [/intervalo de 10 min/, "o motivo do intervalo"],
      [/teto de 3 por hora/, "o motivo do teto"],
      [/elegíve(l|is) depois destes 5/, "o que sobrou além dos 5"],
      [/ver agenda completa/, "o link para o painel"],
      [/Pendentes de demo/, "título da lista de pendentes"],
      [/Pet Vila Nova/, "o lead pendente"],
      [/sem demo/, "o MOTIVO visível da pendência"],
      [/Fila montada sobre o pool de/, "a data do retrato do pool"],
    ]);
    const nomesBalao = await linhasDoBalao();
    if (JSON.stringify(nomesBalao) !== JSON.stringify(esperado.ordem.slice(0, 5))) {
      problemas.push(
        `aberto/${sufixo}: os próximos ${JSON.stringify(nomesBalao)} ≠ os 5 primeiros da agenda ${JSON.stringify(esperado.ordem.slice(0, 5))}`,
      );
    }
    const primeiro = (await page.locator("[data-linha-agenda-balao]").first().textContent()) ?? "";
    if (!primeiro.includes("manual")) {
      problemas.push(`aberto/${sufixo}: o primeiro dos próximos devia ter o selo manual`);
    }
    // As linhas da agenda NÃO têm "remover" (decisão do item 2); só o pendente.
    const removerNaAgenda = await page.locator("[data-linha-agenda-balao] button").count();
    if (removerNaAgenda > 0) problemas.push(`aberto/${sufixo}: botão dentro de linha da agenda (${removerNaAgenda})`);
    const pendentes = await page.locator('[data-lista="balao-pendentes"] li').count();
    if (pendentes !== 1) {
      problemas.push(`aberto/${sufixo}: esperava 1 pendente, achei ${pendentes}`);
    }
    // Arrastar está CORTADO: nada aqui pode virar alça de arrasto.
    const arrastaveis = await page.locator('[data-balao] [draggable="true"]').count();
    if (arrastaveis > 0) {
      problemas.push(`aberto/${sufixo}: apareceu elemento arrastável no balão (${arrastaveis})`);
    }
    await capturar("aberto, agenda cheia + pendente de demo", "aberto", '[data-balao]');

    // "ver agenda completa": a /config com o painel da fila ABERTO e a
    // agenda na tela — sem gravar a preferência.
    await page.locator("[data-balao-agenda-completa]").click();
    await page.waitForURL(/\/config\?abrir=fila-envio/, { timeout: 20000 });
    await assentar(page);
    await page
      .waitForFunction(() => document.querySelector('[data-bloco="agenda"] [data-linha-agenda]'), null, { timeout: 20000 })
      .catch(() => {});
    const noPainel = await page.evaluate(() => {
      const painel = document.querySelector('[data-painel="fila-envio"]');
      const corpo = painel?.querySelector("[data-corpo]");
      const agendaEl = document.querySelector('[data-bloco="agenda"]');
      const r = painel?.getBoundingClientRect();
      return {
        aberto: corpo?.getAttribute("data-corpo") === "aberto",
        agenda: Boolean(agendaEl && agendaEl.getBoundingClientRect().height > 0),
        topoDoPainel: r ? Math.round(r.top) : null,
        alturaDaTela: window.innerHeight,
      };
    });
    if (!noPainel.aberto) problemas.push(`agenda-completa/${sufixo}: o painel "Fila de envio" não abriu`);
    if (!noPainel.agenda) problemas.push(`agenda-completa/${sufixo}: a agenda não apareceu no painel`);
    if (noPainel.topoDoPainel === null || noPainel.topoDoPainel < 0 || noPainel.topoDoPainel > noPainel.alturaDaTela / 2) {
      problemas.push(`agenda-completa/${sufixo}: o painel não ficou no alto da tela (topo=${noPainel.topoDoPainel})`);
    }
    if (paineisAbertosNoDoc("admin").includes("fila-envio")) {
      problemas.push(`agenda-completa/${sufixo}: o link gravou a preferência do painel`);
    }
    await capturar("ver agenda completa → /config, painel aberto", "agenda-completa");

    // ── PAUSADA: a pílula muda de cor e de forma, o painel diz que nada
    //    sai — e os próximos continuam, "quando a fila voltar".
    esperado = semearAgendaNoBalao("pausada");
    await irPara("/hoje", `pausada/${sufixo}`);
    // A pílula tem 36px: "pausada" por extenso ali custaria largura que sai
    // da coluna de conteúdo do app inteiro (ver a goteira no layout). Então
    // o estado vem como FORMA (o glifo de pausa) e como cor, e a PALAVRA
    // vive no nome acessível — que é o que esta asserção cobra, porque cor
    // sozinha não é estado para quem não distingue as duas.
    const nomeDaPilula = await page
      .locator('[data-balao] button[aria-expanded]')
      .getAttribute("aria-label");
    if (!nomeDaPilula?.includes("pausada")) {
      problemas.push(
        `pausada/${sufixo}: o nome acessível da pílula não diz "pausada" (veio "${nomeDaPilula}")`,
      );
    }
    const barras = await page.locator('[data-balao] button[aria-expanded] span[aria-hidden] span').count();
    if (barras !== 2) {
      problemas.push(`pausada/${sufixo}: o glifo de pausa não apareceu (${barras} barras)`);
    }
    await capturar("pausada, fechado (tela inteira)", "pausada-fechado");
    await abrirBalao(`pausada/${sufixo}`);
    await page.waitForSelector("[data-linha-agenda-balao]", { timeout: 20000 }).catch(() => {});
    await exigirTextos(`pausada/${sufixo}`, [
      [/Nada sai agora: a fila está pausada/, "o motivo do ritmo — a PALAVRA, onde ela cabe"],
      [/Próximos · quando a fila voltar/, "os próximos de quando ela voltar"],
    ]);
    // Os barrados e a demo vencida da fixture não ocupam vaga: os mesmos 5.
    const nomesPausada = await linhasDoBalao();
    if (JSON.stringify(nomesPausada) !== JSON.stringify(esperado.ordem.slice(0, 5))) {
      problemas.push(`pausada/${sufixo}: os próximos ${JSON.stringify(nomesPausada)} ≠ os 5 primeiros da agenda`);
    }
    await capturar("pausada, aberto", "pausada-aberto", '[data-balao]');
    await fecharBalao();

    // ── VAZIA: fila ativa, pool gravado sem candidato nenhum, sem pendente
    //    e contador zerado — a agenda vazia diz até onde olhou (o teto).
    esperado = semearAgendaNoBalao("vazia");
    await irPara("/leads", `vazia/${sufixo}`);
    await abrirBalao(`vazia/${sufixo}`);
    await page.waitForSelector("[data-balao-agenda-vazia]", { timeout: 20000 }).catch(() => {});
    await exigirTextos(`vazia/${sufixo}`, [
      [/0 de 7 hoje/, "contador zerado"],
      [`Nenhum lead sai ${esperado.horizonteVazia}.`, `a agenda vazia até o teto ("${esperado.horizonteVazia}")`],
      [/ver agenda completa/, "o link para o painel, também vazio"],
    ]);
    const sobrou = await page
      .locator('[data-linha-agenda-balao], [data-lista="balao-pendentes"] li')
      .count();
    if (sobrou > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha de lead com as listas vazias`);
    }
    await capturar("vazia (agenda vazia, sem pendente, contador zerado)", "vazia", '[data-balao]');
    await fecharBalao();

    // As fichas e o "sem pool" usam o banco semeado de sempre.
    semear();
    definirTemaNoDoc("admin", tema);

    // ── A FICHA, os dois lados da seleção manual. A tarja é a única
    //    vitrine do estado no lugar onde ele é LIGADO: sem ela, marcar um
    //    lead sem demo seria clicar e não acontecer nada visível.
    await irPara("/leads/fila-m1", `ficha-manual/${sufixo}`);
    await exigirTextos(`ficha-manual/${sufixo}`, [
      [/Na fila por seleção manual/, "a tarja da seleção manual"],
      [/passa na frente da ordem natural/, "o que a marca faz, dito na ficha"],
      [/Tirar da fila manual/, "o botão no estado que DESFAZ a marcação"],
    ]);
    await capturar("ficha: na fila por seleção manual", "ficha-manual");

    await irPara("/leads/fila-p1", `ficha-pendente/${sufixo}`);
    await exigirTextos(`ficha-pendente/${sufixo}`, [
      [/PENDENTE: sem demo/, "a pendência COM o motivo, na ficha"],
      [/Não é entregue enquanto faltar essa peça/, "a consequência, dita na ficha"],
    ]);
    await capturar("ficha: manual PENDENTE (sem demo)", "ficha-pendente");

    // ── SEM POOL: o celular nunca pediu tarefa. Texto próprio, não uma
    //    lista vazia que se confundiria com "não tem ninguém".
    editarBanco((mapa) => {
      delete mapa["filaCandidatos/pool"];
    });
    await irPara("/leads", `sem-pool/${sufixo}`);
    await abrirBalao(`sem-pool/${sufixo}`);
    await page.waitForTimeout(800);
    await exigirTextos(`sem-pool/${sufixo}`, [
      [/O celular ainda não pediu tarefa nenhuma/, "texto próprio do pool inexistente"],
    ]);
    await capturar("sem pool (o celular nunca pediu tarefa)", "sem-pool", '[data-balao]');
    await ctx.close();

    // ── MEMBRO comum: o balão NÃO EXISTE no HTML, e não é `display:none`.
    semear();
    definirTemaNoDoc("membro-1", tema);
    const ctxMembro = await contextoLogado(browser, {
      viewport,
      secret,
      tema,
      userId: "membro-1",
      papel: "membro",
    });
    const pageMembro = await ctxMembro.newPage();
    await pageMembro.goto(`${BASE}/leads`, { waitUntil: "domcontentloaded" });
    await assentar(pageMembro);
    await exigirLogado(pageMembro, `membro/${sufixo}`);
    if ((await pageMembro.locator("[data-balao]").count()) > 0) {
      problemas.push(`membro/${sufixo}: o balão apareceu para membro comum`);
    }
    // A prova pela AUSÊNCIA precisa de imagem: é a tela inteira, no mesmo
    // lugar onde o admin vê a pílula, sem pílula nenhuma.
    const pngMembro = path.join(SAIDA, `balao-membro-${sufixo}${marca}.png`);
    await pageMembro.screenshot({ path: pngMembro });
    itens.push({ rotulo: `membro comum: sem balão nenhum · ${sufixo}`, png: pngMembro });
    await ctxMembro.close();

    // Devolve o banco ao estado semeado para a próxima leva de viewport.
    semear();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, "Balão da fila — indicador fixo, em toda tela", "balao", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[balao] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[balao] ok — fechado, aberto (agenda cheia + link para o painel), pausada, vazia e sem pool; nenhuma colisão em nenhuma aba; membro não vê.",
  );
  return gerados;
}

/* ── Item: contexto comercial em /config (`--so=comercial`) ──────────── */

/** Ver `PAINEIS_RESPOSTAS`: o painel que este passo mede. */
const PAINEIS_COMERCIAL = ["contexto-comercial"];

/** Tira (e devolve) o documento comercial, para capturar o estado VAZIO. */
let comercialGuardado = null;
function esvaziarContextoComercial() {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  comercialGuardado = mapa["config/contextoComercial"];
  delete mapa["config/contextoComercial"];
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

function restaurarContextoComercial() {
  if (!comercialGuardado) return;
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  mapa["config/contextoComercial"] = comercialGuardado;
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
  comercialGuardado = null;
}

/**
 * O painel "Contexto comercial" — o que a IA sabe sobre o que o operador
 * VENDE (ver ARCHITECTURE.md).
 *
 * Existe como passo próprio pelos dois motivos de sempre, mais um terceiro
 * que é só dele:
 *
 *  1. o ESTADO VAZIO é o estado INICIAL de qualquer instalação, e é o que
 *     manda o rascunho pedir preenchimento em vez de inventar — se ele
 *     ficar quebrado, quebra para todo mundo no primeiro dia;
 *  2. o tema claro, onde os tokens apagados têm menos contraste de sobra, e
 *     as capturas de aba não cobrem o painel (ele fica abaixo da dobra);
 *  3. a CAIXA DE TEXTO LIVRE com várias linhas — o painel existe para o
 *     operador acrescentar uma linha a cada pergunta nova, e uma caixa que
 *     corta o texto no meio não serve para isso. O aferidor cobra que o
 *     conteúdo caiba, ou que a caixa role.
 */
async function medirContextoComercial(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  const caixaDoPainel = (page) =>
    page.evaluate(() => {
      const secao = document.querySelector('[data-painel="contexto-comercial"]');
      if (!secao) return null;
      const r = secao.getBoundingClientRect();
      return { altura: Math.round(r.height), direita: Math.round(r.right) };
    });

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_COMERCIAL);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrir = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `comercial/${onde}`);
      await page.getByRole("heading", { name: "Contexto comercial" }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    };

    const capturar = async (rotulo, arquivo) => {
      const alvo = page.locator("section", {
        has: page.getByRole("heading", { name: "Contexto comercial" }),
      });
      const png = path.join(SAIDA, `comercial-${arquivo}-${sufixo}${marca}.png`);
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    const conferir = async (onde) => {
      const caixa = await caixaDoPainel(page);
      if (!caixa) {
        problemas.push(`${onde}: painel "Contexto comercial" não foi encontrado`);
        return null;
      }
      if (caixa.direita > viewport.width + 1) {
        problemas.push(`${onde}: painel vaza da viewport (direita=${caixa.direita})`);
      }
      const zeradas = await page.evaluate(() => {
        const secao = document.querySelector('[data-painel="contexto-comercial"]');
        if (!secao) return [];
        return [...secao.querySelectorAll("*")]
          .filter((el) => el.tagName !== "OPTION" && el.tagName !== "TEXTAREA")
          .filter((el) => !el.closest('[data-corpo="fechado"]'))
          .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim().length > 0)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return {
              altura: Math.round(r.height),
              largura: Math.round(r.width),
              texto: (el.textContent ?? "").trim().slice(0, 30),
            };
          })
          .filter((s) => s.altura <= 0 || s.largura <= 0);
      });
      for (const z of zeradas) {
        problemas.push(`${onde}: slot com caixa zerada ("${z.texto}") ${z.largura}x${z.altura}`);
      }
      return caixa;
    };

    // ── PREENCHIDO: seis linhas de texto livre, o caso real.
    await abrir(`preenchido/${sufixo}`);
    const cheio = await conferir(`preenchido/${sufixo}`);

    const campo = page.locator('[data-painel="contexto-comercial"] textarea');
    if ((await campo.count()) !== 1) {
      problemas.push(
        `preenchido/${sufixo}: esperava UMA caixa de texto livre, achei ${await campo.count()}`,
      );
    } else {
      const valor = await campo.inputValue();
      // É TEXTO LIVRE, com as quebras de linha do operador — não um
      // formulário de campos fixos, que é a decisão que este painel encarna.
      if (!valor.includes("NÃO fazemos loja virtual")) {
        problemas.push(`preenchido/${sufixo}: a caixa não nasceu com o documento dentro`);
      }
      if (valor.split("\n").length < 5) {
        problemas.push(`preenchido/${sufixo}: as quebras de linha do documento não sobreviveram`);
      }
      // A CAIXA MOSTRA O DOCUMENTO INTEIRO — mesmo aferidor da caixa do
      // rascunho, e pela mesma razão: com altura fixa ela terminava com
      // meia fileira de letras fatiada na borda de baixo, que lê como
      // quebrado mesmo dando para rolar. "Dá para rolar" NÃO é desculpa
      // aqui; só bater num teto de altura seria (e esta caixa não tem).
      const corte = await campo.evaluate((el) => ({
        escondido: el.scrollHeight - el.clientHeight,
        altura: el.clientHeight,
        teto: parseFloat(getComputedStyle(el).maxHeight) || Infinity,
      }));
      if (corte.escondido > 2 && corte.altura < corte.teto - 2) {
        problemas.push(`preenchido/${sufixo}: a caixa corta ${corte.escondido}px do documento`);
      }
    }
    // As DUAS REGRAS DURAS ficam escritas na tela: são a promessa do painel.
    for (const [alvo, oque] of [
      [/nunca inventa um número/, "a regra de não inventar número"],
      [/PREENCHER/, "a marcação que a IA usa no lugar do número"],
      [/prazo, escopo ou condição/, "a regra de não prometer prazo/escopo"],
    ]) {
      if ((await page.getByText(alvo).count()) === 0) {
        problemas.push(`preenchido/${sufixo}: ${oque} não aparece na tela`);
      }
    }
    // O cabeçalho FECHADO diz o tamanho do documento.
    if ((await page.getByText(/\d+ caracteres/).count()) === 0) {
      problemas.push(`preenchido/${sufixo}: o resumo não diz o tamanho do documento`);
    }
    await capturar("documento preenchido (texto livre, 6 linhas)", "preenchido");

    // ── VAZIO: o estado INICIAL de qualquer instalação.
    esvaziarContextoComercial();
    await abrir(`vazio/${sufixo}`);
    const vazio = await conferir(`vazio/${sufixo}`);

    if ((await page.getByText(/vazio/).count()) === 0) {
      problemas.push(`vazio/${sufixo}: o resumo não diz que o documento está vazio`);
    }
    const campoVazio = page.locator('[data-painel="contexto-comercial"] textarea');
    if ((await campoVazio.inputValue()) !== "") {
      problemas.push(`vazio/${sufixo}: a caixa deveria estar vazia`);
    }
    // O PLACEHOLDER é o que ensina o que escrever ali — sem ele, a caixa
    // vazia não diz que tipo de texto ela espera.
    if (!(await campoVazio.getAttribute("placeholder"))?.includes("R$")) {
      problemas.push(`vazio/${sufixo}: a caixa vazia não dá exemplo do que escrever`);
    }
    // As regras duras continuam ditas — é JUSTAMENTE sem o documento que
    // elas são o único freio contra a IA chutar um número plausível.
    if ((await page.getByText(/nunca inventa um número/).count()) === 0) {
      problemas.push(`vazio/${sufixo}: sem documento, a regra dura sumiu da tela`);
    }
    await capturar("documento vazio (estado inicial)", "vazio");
    restaurarContextoComercial();

    if (cheio && vazio) {
      console.log(
        `  [comercial] ${sufixo}: painel ${cheio.altura}px preenchido -> ${vazio.altura}px vazio`,
      );
    }
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, "Contexto comercial (/config)", "comercial", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[comercial] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[comercial] ok — documento preenchido e VAZIO, com as duas regras duras na tela.");
  return gerados;
}

/* ── Item: respostas pendentes em /config (`--so=respostas`) ─────────── */

/** Caixa do painel "Respostas pendentes" — altura e borda direita, em px. */
const caixaDoPainelRespostas = (page) =>
  page.evaluate(() => {
    const secao = document.querySelector('[data-painel="respostas-pendentes"]');
    if (!secao) return null;
    const r = secao.getBoundingClientRect();
    return { altura: Math.round(r.height), direita: Math.round(r.right) };
  });

/**
 * As mesmas duas cobranças de `conferirPainelFila`, sobre o painel próprio
 * de respostas: não vaza da viewport e nenhuma folha com conteúdo renderiza
 * com caixa zerada. Separado, e não um parâmetro daquele, porque o seletor
 * do painel é outro — e porque aqui a lista tem `<textarea>`, que TEM caixa
 * própria mas não tem `textContent` visível, e por isso o aferidor de slot
 * zerado precisa ignorá-lo junto com `<option>`.
 */
async function conferirPainelRespostas(page, onde, largura, problemas) {
  const caixa = await caixaDoPainelRespostas(page);
  if (!caixa) {
    problemas.push(`${onde}: painel "Respostas pendentes" não foi encontrado`);
    return null;
  }
  if (caixa.direita > largura + 1) {
    problemas.push(`${onde}: painel vaza da viewport (direita=${caixa.direita}, tela=${largura})`);
  }
  const zeradas = await page.evaluate(() => {
    const secao = document.querySelector('[data-painel="respostas-pendentes"]');
    if (!secao) return [];
    return [...secao.querySelectorAll("*")]
      .filter((el) => el.tagName !== "OPTION" && el.tagName !== "TEXTAREA")
      // O corpo de um bloco COLAPSADO está escondido porque alguém o
      // fechou, não porque colapsou sozinho — mesma regra do `--so=paineis`.
      // Aqui passou a importar: "Simular mensagem" é um bloco de nível 3
      // DENTRO deste painel, e fechado ele viraria uma parede de falso
      // positivo.
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim().length > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          altura: Math.round(r.height),
          largura: Math.round(r.width),
          texto: (el.textContent ?? "").trim().slice(0, 30),
        };
      })
      .filter((s) => s.altura <= 0 || s.largura <= 0);
  });
  for (const s of zeradas) {
    problemas.push(`${onde}: slot com caixa zerada ("${s.texto}") ${s.largura}×${s.altura}`);
  }

  // A CAIXA DO RASCUNHO MOSTRA O RASCUNHO INTEIRO. Com altura fixa ela
  // cortava o texto no meio de uma linha — meia fileira de letras fatiada,
  // que lê como quebrado mesmo rolando, e não dá para editar o que não se
  // vê. O aferidor: nada escondido, a menos que a caixa tenha batido no
  // teto (aí rolar é a resposta certa, e a captura não reprova).
  const cortadas = await page.evaluate(() => {
    const secao = document.querySelector('[data-painel="respostas-pendentes"]');
    if (!secao) return [];
    return [...secao.querySelectorAll("textarea")]
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      .map((el) => ({
        escondido: el.scrollHeight - el.clientHeight,
        altura: el.clientHeight,
        teto: parseFloat(getComputedStyle(el).maxHeight) || Infinity,
        inicio: el.value.slice(0, 30),
      }))
      .filter((t) => t.escondido > 2 && t.altura < t.teto - 2);
  });
  for (const t of cortadas) {
    problemas.push(
      `${onde}: caixa do rascunho corta ${t.escondido}px de texto ("${t.inicio}…")`,
    );
  }
  return caixa;
}

/**
 * Tira (e devolve) as respostas pendentes, para capturar o estado VAZIO.
 *
 * Leva junto os GRUPOS pendentes: "Nenhuma resposta esperando" só é
 * verdade quando não há nada a caminho, e a tela esconde essa linha de
 * propósito enquanto houver grupo na janela ou em erro. Sem esvaziar os
 * dois, o passo cobraria da tela uma frase que ela está certa em não
 * mostrar.
 */
let respostasGuardadas = null;
function esvaziarRespostas() {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  respostasGuardadas = {};
  for (const chave of Object.keys(mapa)) {
    const pendenteViva = chave.startsWith("filaRespostas/") && mapa[chave].estado === "pendente";
    const grupo = chave.startsWith("filaRespostasPendentes/");
    if (pendenteViva || grupo) {
      respostasGuardadas[chave] = mapa[chave];
      delete mapa[chave];
    }
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

function restaurarRespostas() {
  if (!respostasGuardadas) return;
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  Object.assign(mapa, respostasGuardadas);
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
  respostasGuardadas = null;
}

/**
 * Agente de um Android real. Existe porque o painel troca de AÇÃO conforme
 * o aparelho: no Android o botão é a âncora que abre o WhatsApp Business
 * por URI de intent; fora dele não há Business para abrir, e a mesma ação
 * copia o texto. Sem forçar o agente, a captura do "celular" mostraria o
 * caminho do desktop — provando o contrário do que ela existe para provar.
 */
const UA_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/131.0.0.0 Mobile Safari/537.36";

/**
 * O painel "Respostas pendentes" — o lead respondeu, a IA rascunhou, e
 * alguém precisa decidir (ver ARCHITECTURE.md).
 *
 * Existe como passo próprio por DOIS motivos, e o segundo é o que nenhum
 * outro passo alcança:
 *
 *  1. o ESTADO VAZIO, mesma razão do `--so=pendencias`: cheio, o painel
 *     aparece nas capturas de /config de todo tema; vazio, não apareceria
 *     em lugar nenhum — e é aí que um painel deixa caixa quebrada ou
 *     espaço morto. O passo cobra que ele ENCOLHA sem pendências, em vez
 *     de trocar a lista por um vão;
 *  2. a AÇÃO que muda com o aparelho. No Android o botão é uma âncora
 *     `intent://` que abre o WhatsApp Business; no desktop não há Business
 *     para abrir, e o mesmo botão copia o texto, com a tela dizendo por
 *     quê. São duas telas diferentes no mesmo código, e só forçando o
 *     agente uma captura consegue mostrar as duas.
 *
 * O tema claro entra pelo mesmo motivo do `--so=fila` e do
 * `--so=pendencias`: é onde os tokens apagados têm menos contraste de
 * sobra, e as capturas de aba não cobrem o painel — ele fica muito abaixo
 * da dobra de /config.
 */
/** Ver `PAINEIS_PENDENCIAS`: o painel que este passo mede. */
const PAINEIS_RESPOSTAS = ["respostas-pendentes"];
/** Espelha `PAINEL_SIMULAR` — o bloco de nível 3 dentro dele (ver o registro). */
const PAINEL_SIMULAR_QA = "respostas-simular";

/**
 * REPÕE o estado "acabou de chegar, ainda na janela" do grupo de `fila-4`,
 * imediatamente antes de cada carga da página.
 *
 * Três coisas conspiram contra esse estado sobreviver sozinho: a semeadura
 * roda antes do `next build` (minutos antes da primeira captura), cada
 * abertura do painel roda o flush de verdade, e o passo abre o painel
 * várias vezes. Sem repor, o grupo amadurece no meio do caminho, vira
 * rascunho, e a captura mostra o contrário do que ela existe para mostrar.
 *
 * Idempotente de propósito: reescreve a mensagem inteira, e não só o
 * carimbo. Depois de um flush que o reivindicou, o doc fica como ÂNCORA
 * vazia (`mensagens: []`, ver `reivindicarGrupoMaduro`) — renovar só a data
 * de uma âncora vazia não devolveria estado nenhum.
 *
 * E apaga o rascunho que esse grupo porventura tenha gerado: sem isso, um
 * amadurecimento acidental deixaria uma terceira pendência na lista para
 * sempre, e as asserções das capturas seguintes passariam a medir outra
 * coisa.
 */
function reporGrupoNaJanela() {
  const mapa = JSON.parse(fsSync.readFileSync(BANCO, "utf8"));
  const agora = new Date().toISOString();
  mapa["filaRespostasPendentes/fila-4"] = {
    leadId: "fila-4",
    mensagens: [{ texto: "oi, vi a mensagem de vocês", recebidoEm: agora }],
    primeiraMensagemEm: agora,
    ultimaMensagemEm: agora,
    tentativas: 0,
    ultimoErro: null,
  };
  for (const chave of Object.keys(mapa)) {
    if (chave.startsWith("filaRespostas/") && mapa[chave].leadId === "fila-4") {
      delete mapa[chave];
    }
  }
  fsSync.writeFileSync(BANCO, JSON.stringify(mapa));
}

async function medirRespostas(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema, userAgent] of [
    [VIEWPORT_CELULAR, "celular", "escuro", UA_ANDROID],
    [VIEWPORT_DESKTOP, "desktop", "escuro", undefined],
    [VIEWPORT_CELULAR, "celular-claro", "claro", UA_ANDROID],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro", undefined],
  ]) {
    const ehAndroid = userAgent !== undefined;
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_RESPOSTAS);
    const ctx = await contextoLogado(browser, { viewport, secret, tema, userAgent });
    const page = await ctx.newPage();

    const abrirPainel = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `respostas/${onde}`);
      await page.getByRole("heading", { name: "Respostas pendentes" }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    };

    const capturarPainel = async (rotulo, arquivo) => {
      const alvo = page.locator("section", {
        has: page.getByRole("heading", { name: "Respostas pendentes" }),
      });
      const png = path.join(SAIDA, `respostas-${arquivo}-${sufixo}${marca}.png`);
      // A nav é `fixed` no rodapé e pinta por cima da última faixa numa
      // captura de elemento mais alto que a viewport — mesmo motivo do
      // `--so=pendencias`.
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    // ── CHEIA: duas pendentes, uma com três mensagens, outra com rascunho
    //    longo e quebras de linha. A já usada NÃO pode aparecer.
    await abrirPainel(`cheia/${sufixo}`);
    const cheia = await conferirPainelRespostas(page, `cheia/${sufixo}`, viewport.width, problemas);

    for (const [alvo, oque] of [
      [/quanto fica pra gente\? e tem mensalidade\?/, "última mensagem do grupo de três"],
      [/recebi um link aqui de um site com o nome da minha loja/, "mensagem do segundo lead"],
      [/Pet Center Ipiranga/, "nome do lead"],
      [/petshop/, "nicho do lead"],
    ]) {
      if ((await page.getByText(alvo).count()) === 0) {
        problemas.push(`cheia/${sufixo}: ${oque} não apareceu`);
      }
    }
    // A já usada não volta para a lista — é o que faz a pendência SAIR.
    if ((await page.getByText(/Mando agora mesmo!/).count()) > 0) {
      problemas.push(`cheia/${sufixo}: resposta já usada apareceu na lista`);
    }

    const linhas = await page.locator('[data-lista="respostas"] > li').count();
    if (linhas !== 2) {
      problemas.push(`cheia/${sufixo}: esperava 2 respostas pendentes, achei ${linhas}`);
    }
    // TODAS as mensagens do grupo, não só a última: três na primeira linha.
    const noPrimeiro = await page
      .locator('[data-lista="respostas"] > li')
      .first()
      .locator('[data-bloco="mensagens"] > li')
      .count();
    if (noPrimeiro !== 3) {
      problemas.push(`cheia/${sufixo}: esperava 3 mensagens no primeiro grupo, achei ${noPrimeiro}`);
    }

    // O rascunho é campo EDITÁVEL, não texto estático — e é o que decide se
    // a edição do operador é o que vai para o WhatsApp.
    const caixas = page.locator('[data-lista="respostas"] textarea');
    if ((await caixas.count()) !== 2) {
      problemas.push(`cheia/${sufixo}: o rascunho não é campo editável`);
    } else if (!(await caixas.first().inputValue()).includes("sem mensalidade nenhuma")) {
      problemas.push(`cheia/${sufixo}: a caixa não nasceu com o rascunho dentro`);
    }

    // ── A AÇÃO MUDA COM O APARELHO. Aqui a captura para de ser ilustração:
    //    no Android tem que haver âncora `intent://` mirando o pacote do
    //    BUSINESS; no desktop não pode haver âncora nenhuma, e a tela tem
    //    que dizer por que o botão copia.
    const ancora = page.locator('[data-lista="respostas"] a[href^="intent://"]');
    const aviso = page.locator('[data-aviso="sem-business"]');
    if (ehAndroid) {
      if ((await ancora.count()) !== 2) {
        problemas.push(
          `cheia/${sufixo}: no Android esperava 2 âncoras de intent, achei ${await ancora.count()}`,
        );
      } else {
        const href = await ancora.first().getAttribute("href");
        for (const [trecho, oque] of [
          ["package=com.whatsapp.w4b", "o pacote do Business"],
          ["scheme=https", "o esquema do dado"],
          ["api.whatsapp.com/send?phone=5551966660000", "o telefone do lead"],
          ["S.browser_fallback_url=", "a reserva para quem não tem o Business"],
          [";end", "o fim do intent"],
        ]) {
          if (!href.includes(trecho)) {
            problemas.push(`cheia/${sufixo}: ${oque} não está no href (${trecho})`);
          }
        }
        // O pacote do WhatsApp COMUM não pode estar mirado em lugar nenhum:
        // é o aparelho com os dois instalados que motiva tudo isto.
        if (/package=com\.whatsapp[;&]/.test(href)) {
          problemas.push(`cheia/${sufixo}: o href mira o WhatsApp comum`);
        }
        if ((await aviso.count()) > 0) {
          problemas.push(`cheia/${sufixo}: o aviso de "sem Business" apareceu no celular`);
        }
      }
    } else {
      if ((await ancora.count()) > 0) {
        problemas.push(`cheia/${sufixo}: âncora de intent no desktop — ali ela não faz nada`);
      }
      // Botão que não faz nada em metade dos casos é pior que botão
      // ausente: aqui ele troca de mecanismo, e a tela diz qual.
      if ((await aviso.count()) === 0) {
        problemas.push(`cheia/${sufixo}: o desktop não explicou por que não abre o Business`);
      }
      if ((await page.getByRole("button", { name: /usar \(copiar texto\)/ }).count()) !== 2) {
        problemas.push(`cheia/${sufixo}: o desktop não ofereceu copiar o texto`);
      }
    }

    // A QUEBRA DE LINHA do rascunho longo sobrevive à codificação da URL.
    // É o teste que só a tela real faz: o unitário prova a função, este
    // prova que o que chegou na caixa é o que entrou no href.
    if (ehAndroid && (await ancora.count()) === 2) {
      const href = await ancora.nth(1).getAttribute("href");
      if (!href.includes("%0A")) {
        problemas.push(`cheia/${sufixo}: a quebra de linha do rascunho não virou %0A no href`);
      }
      const texto = new URL(`https://${href.slice("intent://".length, href.indexOf("#Intent;"))}`)
        .searchParams.get("text");
      if (texto !== (await caixas.nth(1).inputValue())) {
        problemas.push(`cheia/${sufixo}: o texto do href não bate com a caixa editável`);
      }
    }

    await capturarPainel("lista cheia (3 mensagens, rascunho longo)", "cheia");

    // ── A LINHA DE ESTADO e o GRUPO EM ERRO ────────────────────────────
    //
    // Os dois estados que só existem ANTES de o rascunho nascer, e que o
    // painel não mostrava de jeito nenhum. Nada aqui é fingido: o grupo de
    // `fila-4` está DENTRO da janela de 45s e o de `fila-5` está maduro —
    // abrir o painel rodou o flush de verdade, e quem recusou o segundo foi
    // o stub de IA respondendo 503.
    if ((await page.locator('[data-estado="aguardando"]').count()) === 0) {
      problemas.push(`cheia/${sufixo}: a linha de "chegou, esperando a janela" não apareceu`);
    } else if ((await page.getByText(/1 conversa recebida/).count()) === 0) {
      problemas.push(`cheia/${sufixo}: a linha de estado não diz QUANTAS chegaram`);
    }
    const erro = page.locator('[data-estado="com-erro"]');
    if ((await erro.count()) === 0) {
      problemas.push(`cheia/${sufixo}: o grupo que falhou na geração não apareceu`);
    } else {
      // O grupo em erro precisa dizer de QUEM é, quantas mensagens e que
      // não se perdeu — senão é só um vermelho sem providência.
      for (const [alvo, oque] of [
        [/Clínica Veterinária Tristeza/, "o nome do lead do grupo que falhou"],
        [/2 mensagens/, "quantas mensagens esperam"],
        [/voltaram para a fila/, "a promessa de que nada se perdeu"],
      ]) {
        if ((await erro.getByText(alvo).count()) === 0) {
          problemas.push(`cheia/${sufixo}: ${oque} não aparece no bloco de erro`);
        }
      }
      // PRIVACIDADE: a contagem basta — o texto da conversa nunca sai aqui.
      if ((await erro.getByText(/vocês atendem no sábado/).count()) > 0) {
        problemas.push(`cheia/${sufixo}: o bloco de erro VAZOU o texto da mensagem`);
      }
      if ((await erro.getByRole("button", { name: /tentar de novo/ }).count()) === 0) {
        problemas.push(`cheia/${sufixo}: o grupo em erro não é retentável na tela`);
      }
    }
    // O cabeçalho FECHADO carrega as duas contagens — é o único estado
    // visível do painel recolhido.
    const resumo = await page.evaluate(() => {
      const secao = document.querySelector('[data-painel="respostas-pendentes"]');
      return secao?.querySelector("h2 button span:nth-child(2)")?.textContent ?? "";
    });
    for (const trecho of ["na janela", "com erro"]) {
      if (!resumo.includes(trecho)) {
        problemas.push(`cheia/${sufixo}: o resumo do cabeçalho não diz "${trecho}" (é "${resumo}")`);
      }
    }
    await capturarPainel("linha de estado: 1 na janela, 1 em erro", "estado");


    // ── EDITADA: a edição do operador é o que vai para o WhatsApp, não o
    //    original. No Android isso tem que aparecer no href, na hora.
    await caixas.first().fill("Texto que o operador escreveu #1; do jeito dele.\nCom duas linhas.");
    await page.waitForTimeout(250);
    if (ehAndroid) {
      const href = await ancora.first().getAttribute("href");
      const texto = new URL(`https://${href.slice("intent://".length, href.indexOf("#Intent;"))}`)
        .searchParams.get("text");
      if (texto !== "Texto que o operador escreveu #1; do jeito dele.\nCom duas linhas.") {
        problemas.push(`editada/${sufixo}: o href não acompanhou a edição (${texto})`);
      }
      // O `#` e o `;` do texto editado não podem ter cortado o intent.
      if (href.split("#Intent;").length !== 2 || !href.endsWith(";end")) {
        problemas.push(`editada/${sufixo}: o texto editado partiu o URI de intent`);
      }
    }
    if ((await page.getByText("editado").count()) === 0) {
      problemas.push(`editada/${sufixo}: a tela não avisou que o rascunho foi editado`);
    }
    await conferirPainelRespostas(page, `editada/${sufixo}`, viewport.width, problemas);
    await capturarPainel("rascunho editado pelo operador", "editada");


    // ── A SIMULAÇÃO ────────────────────────────────────────────────────
    //
    // O bloco que testa só a IA. A captura precisa mostrar as duas coisas
    // que ele promete: o RESULTADO na hora, e o CONTEXTO ENVIADO aberto —
    // é este segundo que diz, diante de um rascunho ruim, se faltou
    // informação ou se a IA errou com informação suficiente.
    definirPaineisAbertosNoDoc("admin", [...PAINEIS_RESPOSTAS, PAINEL_SIMULAR_QA]);
    await abrirPainel(`simulacao/${sufixo}`);

    const bloco = page.locator('[data-painel="respostas-simular"]');
    if ((await bloco.count()) === 0) {
      problemas.push(`simulacao/${sufixo}: o bloco "Simular mensagem" não apareceu`);
    } else {
      // O LEAD PADRÃO vem do `leadContextoExcecao` já escolhido na fila —
      // o operador não digita o mesmo dado duas vezes.
      const campoLead = bloco.getByLabel("Lead de contexto da simulação");
      if ((await campoLead.inputValue()) !== "fila-1") {
        problemas.push(
          `simulacao/${sufixo}: o lead padrão não veio do leadContextoExcecao (veio "${await campoLead.inputValue()}")`,
        );
      }
      // O PREÇO no botão: cada clique gasta uma geração da cota do mês.
      const botao = bloco.locator('[data-acao="simular"]');
      if (!(await botao.textContent())?.includes("1 geração de IA")) {
        problemas.push(`simulacao/${sufixo}: o botão não diz o preço do clique`);
      }
      // Sem mensagem, o botão não pode disparar uma geração à toa.
      if (!(await botao.isDisabled())) {
        problemas.push(`simulacao/${sufixo}: o botão dispara com a mensagem vazia`);
      }

      const pendentesAntes = await page.locator('[data-lista="respostas"] > li').count();
      const campoTexto = bloco.getByLabel("Mensagem que o lead mandaria");
      await campoTexto.fill(
        "Oi! Vi a demonstração, ficou bacana.\nVocês atendem no sábado? E quanto custa, com quanto tempo fica pronto?",
      );
      await botao.click();
      await page.waitForTimeout(1200);

      const resultado = bloco.locator('[data-bloco="simulacao"]');
      if ((await resultado.count()) === 0) {
        problemas.push(`simulacao/${sufixo}: o rascunho não apareceu`);
      } else {
        // MARCADO como simulação: sem isso, o operador confunde com uma
        // pendência de verdade e tenta mandar.
        if ((await resultado.getByText(/não entra na lista, não vira envio/).count()) === 0) {
          problemas.push(`simulacao/${sufixo}: o resultado não está marcado como simulação`);
        }
        // A prova de que o CONTEXTO COMERCIAL chegou ao prompt: o stub só
        // devolve prazo e forma de pagamento quando a seção está lá.
        if ((await resultado.getByText(/10 dias úteis/).count()) === 0) {
          problemas.push(`simulacao/${sufixo}: o rascunho não usou o contexto comercial`);
        }
        // A lista de pendentes NÃO cresceu — medida ANTES e DEPOIS do
        // clique, e não contra um número fixo: o que o item promete é que
        // a simulação não vira pendência, não que a lista tenha tamanho N.
        const depois = await page.locator('[data-lista="respostas"] > li').count();
        if (depois !== pendentesAntes) {
          problemas.push(
            `simulacao/${sufixo}: a lista de pendentes foi de ${pendentesAntes} para ${depois}`,
          );
        }
        if ((await bloco.locator('[data-acao="regenerar"]').count()) === 0) {
          problemas.push(`simulacao/${sufixo}: não há como regenerar para comparar variações`);
        }
      }
      await conferirPainelRespostas(page, `simulacao/${sufixo}`, viewport.width, problemas);
      await capturarPainel("simulação com resultado", "simulacao");

      // ── CONTEXTO ENVIADO, EXPANDIDO.
      const detalhes = bloco.locator('[data-bloco="contexto-enviado"]');
      if ((await detalhes.count()) === 0) {
        problemas.push(`simulacao/${sufixo}: não há seção "contexto enviado"`);
      } else {
        await detalhes.locator("summary").click();
        await page.waitForTimeout(300);
        for (const [alvo, oque] of [
          [/Pet Center Ipiranga/, "o lead que deu contexto"],
          [/petshop/, "o nicho do lead"],
          [/preenchido — foi junto no prompt/, "se o documento comercial estava preenchido"],
          [/Posicionamento de preço/, "o posicionamento de preço"],
        ]) {
          if ((await detalhes.getByText(alvo).count()) === 0) {
            problemas.push(`contexto/${sufixo}: ${oque} não aparece na seção`);
          }
        }
        // A mensagem que o Radar tinha mandado — o outro lado da conversa.
        if ((await detalhes.getByText(/o Radar mandou/).count()) === 0) {
          problemas.push(`contexto/${sufixo}: a mensagem que o Radar mandou não aparece`);
        }
        await conferirPainelRespostas(page, `contexto/${sufixo}`, viewport.width, problemas);
        await capturarPainel("contexto enviado, expandido", "contexto");
      }
    }
    definirPaineisAbertosNoDoc("admin", PAINEIS_RESPOSTAS);

    // ── VAZIA: nenhuma resposta esperando. O painel não pode ficar com
    //    caixa quebrada nem espaço morto — some a lista, fica a linha.
    esvaziarRespostas();
    await abrirPainel(`vazia/${sufixo}`);
    const vazia = await conferirPainelRespostas(page, `vazia/${sufixo}`, viewport.width, problemas);
    if ((await page.getByText("Nenhuma resposta esperando.").count()) === 0) {
      problemas.push(`vazia/${sufixo}: o estado vazio não disse nada`);
    }
    if ((await page.locator('[data-lista="respostas"] > li').count()) > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha de lista com a lista vazia`);
    }
    // A explicação do mecanismo some junto: sem pendência, dizer como o
    // botão abre o Business é instruir uma tarefa que não existe (mesma
    // regra da lista de print).
    for (const [texto, onde2] of [
      ["abre a conversa no WhatsApp Business", "a instrução do Business"],
      ["copia o texto para a área de transferência", "a instrução de copiar"],
    ]) {
      if ((await page.getByText(texto).count()) > 0) {
        problemas.push(`vazia/${sufixo}: ${onde2} ficou na tela sem pendência nenhuma`);
      }
    }
    if (cheia && vazia) {
      const encolheu = cheia.altura - vazia.altura;
      console.log(
        `  [respostas] ${sufixo}: painel ${cheia.altura}px cheio → ${vazia.altura}px vazio (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `vazia/${sufixo}: painel não encolheu sem respostas (${cheia.altura} → ${vazia.altura})`,
        );
      }
    }
    await capturarPainel("lista vazia (nenhuma resposta)", "vazia");

    restaurarRespostas();
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, "Respostas pendentes (/config)", "respostas", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[respostas] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[respostas] ok — cheia, editada e VAZIA; intent do Business no celular, copiar no desktop.",
  );
  return gerados;
}

/* ── Item: o disparo de teste em /config (`--so=teste`) ──────────────── */

/**
 * O DISPARO DE TESTE — o bloco que faz o aparelho acordar a tela e mandar
 * mensagem, subordinado ao painel "Fila de envio".
 *
 * Existe como passo próprio pelos estados que nenhuma outra captura alcança:
 * a tarefa PENDENTE com o tempo restante (é ela que diz ao operador para não
 * clicar de novo), o resultado de um disparo BARRADO — com a etapa nominal,
 * que é o produto principal dos interruptores — e o CONFIRMADO. O quarto é o
 * destino vazio, em que o bloco tem que dizer "não configurado" em vez de
 * oferecer um botão que só falharia.
 *
 * O tema claro entra pelo mesmo motivo do `--so=fila` e do `--so=pendencias`:
 * é onde os tokens apagados deste bloco têm menos contraste de sobra, e as
 * capturas de aba não o cobrem — o painel fica muito abaixo da dobra.
 *
 * **Também os CINCO estados da captura do lead fixo** (item "captura no
 * próprio painel de teste"): pronta, enfileirada, gerando, falhou e
 * inexistente — sub-bloco próprio (`data-bloco="captura-teste"`), folha de
 * contato separada da do disparo (perguntas diferentes: uma é "o aparelho
 * vai mandar?", a outra é "por que o teste não injeta?"). Enfileirada e
 * gerando também conferem que "Disparar teste" fica DESABILITADO — a tarefa
 * não sai sem print pronto, e o operador não devia nem tentar.
 */
/** Ver `PAINEIS_PENDENCIAS`: o painel e o bloco que este passo mede. */
const PAINEIS_TESTE = ["fila-envio", "fila-disparo-teste"];

async function medirDisparoTeste(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];
  // Os cinco estados de CAPTURA (item 3) ganham folha própria — mistura-los
  // com os quatro estados do DISPARO na mesma folha deixaria nove linhas
  // por coluna, e as duas coisas respondem perguntas diferentes.
  const itensCaptura = [];

  /** A tarefa de teste tal como o doc `filaTestes/atual` a guarda. */
  const tarefa = (extra = {}) => ({
    claimId: "teste-qaQaQaQaQaQ",
    estado: "pendente",
    leadId: "radar-lead-teste",
    nome: "Barbearia Dom Aurélio",
    numero: "5544984570105",
    texto: "Oi, Barbearia Dom Aurélio! Fiz um site de exemplo pra vocês.",
    printUrl: "/qa.png",
    // Relativo ao instante da EDIÇÃO, não ao início do script: a rodada
    // percorre quatro viewports e leva minutos, e o contador da tela é
    // relativo ao carregamento — sem isto a última captura diria outro
    // número (e o aferidor do tempo restante falharia sozinho).
    criadoEm: new Date(Date.now() - 4 * 60000).toISOString(),
    expiraEm: new Date(Date.now() + 11 * 60000).toISOString(),
    criadoPor: "admin",
    pulou: [],
    entregueEm: null,
    confirmadoEm: null,
    resultado: null,
    detalhe: "",
    repeticoesTotal: 1,
    repeticoesRestantes: 0,
    repeticoesCanceladasEm: null,
    ...extra,
  });

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_TESTE);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrirPainel = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `teste/${onde}`);
      await page.getByRole("heading", { name: "Disparo de teste" }).scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    };

    // Captura o BLOCO, não a seção inteira: o painel "Fila de envio" passa
    // de 2000px de altura (config + visão + pendências) e já é capturado
    // por inteiro em `--so=fila` e `--so=pendencias`. Aqui o que precisa
    // ser julgado a olho é este bloco — numa folha de contato de seção
    // inteira ele sairia com 30px de altura.
    const capturarPainel = async (rotulo, arquivo) => {
      const alvo = page.locator('[data-bloco="disparo-teste"]');
      const png = path.join(SAIDA, `teste-${arquivo}-${sufixo}${marca}.png`);
      // A nav é `fixed` no rodapé e pinta por cima da última faixa numa
      // captura de elemento mais alto que a viewport — mesmo motivo do
      // `--so=fila`.
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await alvo.first().screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    const exigirTextos = async (onde, alvos) => {
      for (const [alvo, oque] of alvos) {
        if ((await page.getByText(alvo).count()) === 0) {
          problemas.push(`${onde}: ${oque} não apareceu`);
        }
      }
    };

    // Sub-bloco da captura — menor que o painel inteiro, e é o que muda nos
    // cinco estados (`--so=teste` cobre pendente/barrado/confirmado/
    // desligado; este é o zoom no que o item 3 acrescentou).
    const capturarBlocoCaptura = async (rotulo, arquivo) => {
      const alvo = page.locator('[data-bloco="captura-teste"]');
      const png = path.join(SAIDA, `teste-captura-${arquivo}-${sufixo}${marca}.png`);
      await alvo.first().screenshot({ path: png });
      itensCaptura.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    // O estado da captura vem de uma SEGUNDA chamada (`useEstadoCapturas`,
    // encadeada depois de `GET /api/fila/teste` resolver) — `assentar` já
    // espera `networkidle`, mas o placeholder "carregando…" é o sinal
    // direto de que essa segunda resposta ainda não chegou.
    const aguardarCaptura = () =>
      page
        .getByText("carregando…")
        .first()
        .waitFor({ state: "hidden", timeout: 5000 })
        .catch(() => {});

    // ── PENDENTE: a tarefa está na fila e o aparelho ainda não puxou. É o
    //    estado em que o operador olha para decidir se clica de novo — e a
    //    resposta é não: o tempo restante e a nota dos ~3 minutos.
    editarBanco((mapa) => {
      mapa["filaTestes/atual"] = tarefa();
    });
    await abrirPainel(`pendente/${sufixo}`);
    const pendente = await conferirPainelFila(page, `pendente/${sufixo}`, viewport.width, problemas);
    await exigirTextos(`pendente/${sufixo}`, [
      [/5544984570105/, "número de destino"],
      [/nunca o telefone do lead/, "aviso de que o destino não é o do lead"],
      [/pergunta a cada ~3 minutos/, "nota do intervalo da macro"],
      [/Aguardando o aparelho puxar/, "estado da tarefa pendente"],
      [/expira em \d+min/, "tempo restante da tarefa"],
      [/Barbearia Dom Aurélio/, "nome do lead alvo"],
    ]);
    const interruptores = await page.getByRole("button", { name: /^(ritmo|estruturais|nicho|janela)$/ }).count();
    if (interruptores !== 4) {
      problemas.push(`pendente/${sufixo}: esperava 4 interruptores, achei ${interruptores}`);
    }
    await capturarPainel("pendente (aguardando o aparelho)", "pendente");

    // ── REPETIÇÕES EM ANDAMENTO: pedidas 5, faltam 2 — o campo mostra
    //    quantas faltam e o botão de cancelar aparece. Este é o estado que
    //    prova que "clicou uma vez, o aparelho reporta e o servidor rearma
    //    sozinho" é visível na tela, não só no banco.
    editarBanco((mapa) => {
      mapa["filaTestes/atual"] = tarefa({ repeticoesTotal: 5, repeticoesRestantes: 2 });
    });
    await abrirPainel(`repeticoes-andamento/${sufixo}`);
    await exigirTextos(`repeticoes-andamento/${sufixo}`, [
      [/Faltam 2 de 5 repetições/, "contagem de repetições restantes"],
      [/Cancelar repetições restantes/, "botão de cancelar"],
    ]);
    await capturarPainel("repetições em andamento (faltam 2 de 5)", "repeticoes-andamento");

    // ── REPETIÇÕES CANCELADAS: o operador interrompeu com uma tarefa AINDA
    //    em voo (`entregue`, sem confirmação) — ela segue o curso normal
    //    (mostrado pela linha de estado "aguardando o confirmar"), só não
    //    rearma mais. Distinto de "zerou sozinho" — que não mostra nada.
    editarBanco((mapa) => {
      mapa["filaTestes/atual"] = tarefa({
        estado: "entregue",
        repeticoesTotal: 5,
        repeticoesRestantes: 0,
        repeticoesCanceladasEm: new Date(Date.now() - 30000).toISOString(),
        entregueEm: new Date(Date.now() - 60000).toISOString(),
      });
    });
    await abrirPainel(`repeticoes-cancelado/${sufixo}`);
    await exigirTextos(`repeticoes-cancelado/${sufixo}`, [
      [/Repetições canceladas pelo operador/, "aviso de cancelamento"],
      [/aguardando o confirmar/, "a tarefa em voo segue o curso normal"],
    ]);
    if ((await page.getByRole("button", { name: "Cancelar repetições restantes" }).count()) !== 0) {
      problemas.push(
        `repeticoes-cancelado/${sufixo}: o botão de cancelar não deveria aparecer depois de já cancelado`,
      );
    }
    await capturarPainel("repetições canceladas (tarefa em voo segue)", "repeticoes-cancelado");

    // ── BARRADO: o clique de verdade, com a fila pausada. O produto aqui é
    //    a ETAPA nominal — "parou em ritmo: a fila está pausada" —, não um
    //    "não deu" que devolveria a caixa preta que os interruptores abrem.
    editarBanco((mapa) => {
      delete mapa["filaTestes/atual"];
      mapa["config/fila"] = { ...mapa["config/fila"], ativo: false };
    });
    await abrirPainel(`barrado/${sufixo}`);
    await page.getByRole("button", { name: "Disparar teste" }).click();
    await page.waitForTimeout(700);
    await exigirTextos(`barrado/${sufixo}`, [
      [/parou em/, "aviso de que o disparo não saiu"],
      [/a fila está pausada/, "motivo nominal da etapa de ritmo"],
    ]);
    await conferirPainelFila(page, `barrado/${sufixo}`, viewport.width, problemas);
    await capturarPainel("barrado (parou no ritmo)", "barrado");

    // ── CONFIRMADO: o aparelho puxou, mandou e reportou. Fecha o ciclo na
    //    tela, para o operador não precisar abrir log de aparelho nenhum.
    editarBanco((mapa) => {
      mapa["config/fila"] = { ...mapa["config/fila"], ativo: true };
      mapa["filaTestes/atual"] = tarefa({
        estado: "confirmado",
        pulou: ["ritmo", "janela"],
        entregueEm: new Date(Date.now() - 3 * 60000).toISOString(),
        confirmadoEm: new Date(Date.now() - 2 * 60000).toISOString(),
        resultado: "enviado",
        detalhe: "o texto saiu, o print não anexou",
      });
    });
    await abrirPainel(`confirmado/${sufixo}`);
    const confirmado = await conferirPainelFila(
      page,
      `confirmado/${sufixo}`,
      viewport.width,
      problemas,
    );
    await exigirTextos(`confirmado/${sufixo}`, [
      [/Confirmado/, "estado confirmado"],
      [/o texto saiu, o print não anexou/, "detalhe reportado pelo aparelho"],
      [/pulou ritmo, janela/, "rastro das etapas puladas"],
    ]);
    await capturarPainel("confirmado (com detalhe do aparelho)", "confirmado");

    // ── DESLIGADO: sem `numeroTeste` não há destino. O bloco tem que DIZER
    //    isso, em vez de oferecer um botão que só falharia — e é o estado
    //    mais curto, onde um bloco subordinado costuma deixar espaço morto.
    editarBanco((mapa) => {
      delete mapa["filaTestes/atual"];
      mapa["config/fila"] = { ...mapa["config/fila"], numeroTeste: "" };
    });
    await abrirPainel(`desligado/${sufixo}`);
    const desligado = await conferirPainelFila(
      page,
      `desligado/${sufixo}`,
      viewport.width,
      problemas,
    );
    await exigirTextos(`desligado/${sufixo}`, [
      [/não configurado/, "aviso de destino ausente"],
      [/Nenhum teste disparado ainda/, "estado vazio da tarefa"],
    ]);
    await capturarPainel("desligado (sem número de destino)", "desligado");

    // O bloco ENCOLHE sem tarefa: é aqui que um subordinado costuma deixar
    // caixa quebrada ou um vão no lugar do conteúdo.
    if (confirmado && desligado) {
      const encolheu = confirmado.altura - desligado.altura;
      console.log(
        `  [teste] ${sufixo}: painel ${confirmado.altura}px com tarefa → ${desligado.altura}px sem (−${encolheu}px)`,
      );
      if (encolheu <= 0) {
        problemas.push(
          `desligado/${sufixo}: painel não encolheu sem tarefa (${confirmado.altura} → ${desligado.altura})`,
        );
      }
    }
    if (pendente && pendente.altura <= 0) {
      problemas.push(`pendente/${sufixo}: painel com altura zerada`);
    }

    // ── CAPTURA DO LEAD FIXO (item 3): os CINCO estados que o sub-bloco
    //    novo cobre — pronta, enfileirada, gerando, falhou e inexistente.
    //    O produto é o operador ver POR QUE o teste não injeta sem clicar
    //    em nada, e ter como regenerar sem sair do painel para a ficha.
    //
    //    Reseta ANTES (não só depois): a volta ao estado semeado é também
    //    a linha de base "pronta" — mesmo `capturaPronta` de sempre, e
    //    `numeroTeste` de volta (a rodada anterior, DESLIGADO, zerou-o).
    //    `semear()` reescreve `usuarios/admin` inteiro — o TEMA que
    //    `definirTemaNoDoc` gravou no topo da iteração some junto, então
    //    ele volta a ser gravado logo depois (mesmo truque de
    //    `esvaziarPendencias`/`repovoarPendencias`).
    semear();
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_TESTE);
    await abrirPainel(`captura-pronta/${sufixo}`);
    await aguardarCaptura();
    await exigirTextos(`captura-pronta/${sufixo}`, [
      [/1 captura/, "rótulo da captura pronta"],
      [/Refazer/, "botão de regenerar"],
      [/substitui as imagens atuais/, "aviso de que regenerar substitui"],
    ]);
    await capturarBlocoCaptura("pronta (com aviso de substituição)", "pronta");

    editarBanco((mapa) => {
      mapa["leads/radar-lead-teste"] = {
        ...mapa["leads/radar-lead-teste"],
        capturas: {
          estado: "enfileirado",
          execucaoId: "qa-enfileirado",
          pedidoEm: new Date(Date.now() - 30000).toISOString(),
        },
      };
    });
    await abrirPainel(`captura-enfileirada/${sufixo}`);
    await aguardarCaptura();
    await exigirTextos(`captura-enfileirada/${sufixo}`, [
      [/Enfileirado/, "rótulo enfileirado"],
      [/aguardando o runner/, "detalhe do enfileirado"],
      [/Gerar de novo/, "botão continua re-disparável"],
      [/a tarefa não sai sem print pronto/, "motivo do injetar desabilitado"],
    ]);
    if (!(await page.getByRole("button", { name: "Disparar teste" }).isDisabled())) {
      problemas.push(
        `captura-enfileirada/${sufixo}: "Disparar teste" deveria estar desabilitado com a captura em andamento`,
      );
    }
    await capturarBlocoCaptura("enfileirada (injetar desabilitado)", "enfileirada");
    // Painel INTEIRO aqui também: é a prova visual (não só a asserção) de
    // que "Disparar teste" aparece cinza com o motivo, não só desabilitado
    // no DOM sem ninguém ver.
    await capturarPainel("captura enfileirada — injetar cinza com o motivo", "captura-enfileirada-painel");

    editarBanco((mapa) => {
      mapa["leads/radar-lead-teste"] = {
        ...mapa["leads/radar-lead-teste"],
        capturas: {
          estado: "rodando",
          execucaoId: "qa-rodando",
          pedidoEm: new Date(Date.now() - 120000).toISOString(),
          iniciadoEm: new Date(Date.now() - 60000).toISOString(),
        },
      };
    });
    await abrirPainel(`captura-gerando/${sufixo}`);
    await aguardarCaptura();
    await exigirTextos(`captura-gerando/${sufixo}`, [
      [/Gerando…/, "rótulo gerando"],
      [/leva alguns minutos/, "detalhe do gerando"],
    ]);
    if (!(await page.getByRole("button", { name: "Disparar teste" }).isDisabled())) {
      problemas.push(
        `captura-gerando/${sufixo}: "Disparar teste" deveria estar desabilitado com a captura em andamento`,
      );
    }
    await capturarBlocoCaptura("gerando (injetar desabilitado)", "gerando");

    editarBanco((mapa) => {
      mapa["leads/radar-lead-teste"] = {
        ...mapa["leads/radar-lead-teste"],
        capturas: {
          estado: "falhou",
          execucaoId: "qa-falhou",
          pedidoEm: new Date(Date.now() - 600000).toISOString(),
          erro: "O GitHub recusou o token de capturas (401): ele venceu ou foi revogado.",
        },
      };
    });
    await abrirPainel(`captura-falhou/${sufixo}`);
    await aguardarCaptura();
    await exigirTextos(`captura-falhou/${sufixo}`, [
      [/Falhou/, "rótulo falhou"],
      [/venceu ou foi revogado/, "mensagem de erro"],
    ]);
    // Falhou não é "em andamento" — não deveria prender o disparo de teste.
    if (await page.getByRole("button", { name: "Disparar teste" }).isDisabled()) {
      problemas.push(
        `captura-falhou/${sufixo}: "Disparar teste" não deveria ficar preso por uma captura que falhou`,
      );
    }
    await capturarBlocoCaptura("falhou (com o erro)", "falhou");

    editarBanco((mapa) => {
      const lead = { ...mapa["leads/radar-lead-teste"] };
      delete lead.capturas;
      mapa["leads/radar-lead-teste"] = lead;
    });
    await abrirPainel(`captura-inexistente/${sufixo}`);
    await aguardarCaptura();
    await exigirTextos(`captura-inexistente/${sufixo}`, [
      [/Sem capturas/, "rótulo sem capturas"],
      [/Gerar captura/, "botão de gerar pela primeira vez"],
    ]);
    await capturarBlocoCaptura("inexistente (nunca gerada)", "inexistente");

    // Devolve o banco ao estado semeado para a próxima leva de viewport.
    semear();
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Disparo de teste — painel "Fila de envio" (/config)', "teste", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  const folhaCaptura = await browser.newPage();
  gerados.push(
    await folhaDeContato(
      folhaCaptura,
      "Captura do lead de teste — os cinco estados (/config)",
      "teste-captura",
      [
        {
          rotulo: "celular · escuro",
          itens: itensCaptura.filter((i) => i.rotulo.endsWith("· celular")),
        },
        {
          rotulo: "desktop · escuro",
          itens: itensCaptura.filter((i) => i.rotulo.endsWith("· desktop")),
        },
        {
          rotulo: "celular · claro",
          itens: itensCaptura.filter((i) => i.rotulo.endsWith("celular-claro")),
        },
        {
          rotulo: "desktop · claro",
          itens: itensCaptura.filter((i) => i.rotulo.endsWith("desktop-claro")),
        },
      ],
    ),
  );
  await folhaCaptura.close();

  if (problemas.length > 0) {
    throw new Error(`[teste] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[teste] ok — pendente, repetições (zerado/andamento/cancelado), barrado, confirmado e desligado, sem vazamento nem caixa zerada.",
  );
  return gerados;
}

/* ── Item: o seletor de lead (`--so=seletor`) ────────────────────────── */

/** O painel que guarda o campo "Lead de contexto (exceção)". */
const PAINEIS_SELETOR = ["fila-envio"];

/** Os dois leads de MESMO NOME em cidades diferentes — o caso do item. */
const SELETOR_HOMONIMOS = [
  {
    placeId: "ChIJseletorMaringa",
    nome: "Barbearia do Zé",
    endereco: "Rua Néo Alves Martins, 2820 - Zona 01, Maringá - PR, 87013-060, Brasil",
    nicho: "barbearia",
    comDemo: true,
  },
  {
    placeId: "ChIJseletorPoa",
    nome: "Barbearia do Zé",
    endereco: "R. da Praia, 44 - Centro Histórico, Porto Alegre - RS, 90010-150, Brasil",
    nicho: "barbearia",
    comDemo: false,
  },
];

/**
 * O endereço dos fixtures no formato que o GOOGLE devolve.
 *
 * `cidadeDoEndereco` lê o segmento da cidade de um `formattedAddress` real
 * ("R. da Praia, 100 - Centro, Porto Alegre - RS, 90010-150, Brasil"); o
 * atalho de fixture "Av. Brasil, 100 — Porto Alegre, RS" faz a cidade sair
 * como "100 — Porto Alegre". Isso é artefato da SEMEADURA, não do
 * componente — e uma folha de contato cheia dele não deixaria julgar o que
 * este passo existe para julgar. Vale só aqui dentro: `semear()` devolve
 * tudo ao fim do passo.
 */
function enderecoComoOGoogleDevolve(endereco) {
  const partes = /^(.+?),\s*(\d+)\s*—\s*(.+?),\s*([A-Z]{2})$/.exec(endereco ?? "");
  return partes
    ? `${partes[1]}, ${partes[2]} - Centro, ${partes[3]} - ${partes[4]}, 90010-150, Brasil`
    : endereco;
}

/**
 * A semeadura deste passo: os dois homônimos, os endereços em formato
 * real, e um `leadContextoExcecao` JÁ GRAVADO — é o estado que prova que
 * um id salvo aparece pelo nome.
 */
function prepararSeletor(contextoExcecao) {
  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) {
      if (!chave.startsWith("leads/")) continue;
      const lead = mapa[chave];
      if (lead?.endereco) {
        mapa[chave] = { ...lead, endereco: enderecoComoOGoogleDevolve(lead.endereco) };
      }
    }
    for (const homonimo of SELETOR_HOMONIMOS) {
      mapa[`leads/${homonimo.placeId}`] = {
        placeId: homonimo.placeId,
        nome: homonimo.nome,
        endereco: homonimo.endereco,
        status: "novo",
        busca: { nicho: homonimo.nicho, regiao: "Brasil", em: iso(4) },
        temTelefone: true,
        telefone: "(44) 99999-1234",
        telefoneIntl: "5544999991234",
        criadoEm: iso(4),
        atualizadoEm: iso(1),
        enriquecido: true,
        ...(homonimo.comDemo && {
          demo: { skinId: "barbearia-editorial", themeId: "cadeira", dados: {}, criadoEm: iso(3) },
        }),
      };
    }
    mapa["config/fila"] = { ...mapa["config/fila"], leadContextoExcecao: contextoExcecao };
  });
}

/**
 * O SELETOR DE LEAD — o componente que fez três campos da /config pararem
 * de pedir um placeId por escrito (ver "Seletor de lead" no
 * ARCHITECTURE.md).
 *
 * Existe como passo próprio por três coisas que nenhum teste unitário
 * julga:
 *
 * 1. **O campo FECHADO tem que dizer QUEM é o lead** — nome, nicho, cidade
 *    e demo, numa linha estreita de painel, sem o id em lugar nenhum. É o
 *    estado em que ele passa 99% do tempo.
 * 2. **O painel flutuante ABERTO**, que é a única parte do app que desenha
 *    por cima de outro conteúdo: sobreposição, largura no celular e a
 *    lista rolando são problema de layout, não de lógica.
 * 3. **Os dois estados que não se encena com dado bonito**: a busca
 *    filtrando (com o contador de requisições do BROWSER cobrando que
 *    digitar não vai à rede) e o "lead não encontrado", que é o campo com
 *    valor velho depois de a limpeza de leads apagar o alvo.
 *
 * O fim da ficha entra na mesma folha de propósito: é o único lugar onde o
 * id PODE aparecer, e as duas decisões são a mesma decisão.
 */
async function medirSeletorLead(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  /** Id que NÃO existe no banco — o lead que a limpeza levou. */
  const ID_SUMIDO = "ChIJlead-que-a-limpeza-levou";
  /** O lead cuja ficha vai para a folha (item 3). */
  const FICHA = "lead-nacional";

  /**
   * A caixa do seletor MAIS o painel flutuante dele. `locator.screenshot`
   * recorta a caixa do elemento, e a lista é `absolute` — sairia de fora.
   * União dos retângulos, em coordenadas do DOCUMENTO (a captura é
   * `fullPage`), com folga para a borda não encostar no corte.
   */
  const caixaDoSeletor = (page, nome) =>
    page.evaluate((alvo) => {
      const raiz = document.querySelector(`[data-seletor="${alvo}"]`);
      if (!raiz) return null;
      // A LINHA inteira (rótulo + campo) mais os filhos DIRETOS do seletor
      // — o gatilho e o painel flutuante. Filho direto, e não todo
      // descendente: a lista rola dentro de um `max-h`, e o `<ul>` lá
      // dentro tem caixa MAIOR que a do painel que o recorta; unir com ele
      // esticaria o corte até o fim da página.
      const caixas = [raiz.parentElement ?? raiz, raiz, ...raiz.children]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0);
      const folga = 10;
      const esquerda = Math.min(...caixas.map((r) => r.left)) - folga;
      const topo = Math.min(...caixas.map((r) => r.top)) - folga;
      const direita = Math.max(...caixas.map((r) => r.right)) + folga;
      const base = Math.max(...caixas.map((r) => r.bottom)) + folga;
      return {
        x: Math.max(0, Math.round(esquerda + window.scrollX)),
        y: Math.max(0, Math.round(topo + window.scrollY)),
        width: Math.round(direita - esquerda),
        height: Math.round(base - topo),
        // Em coordenadas de VIEWPORT, para o aferidor de vazamento.
        direita: Math.round(direita),
      };
    }, nome);

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    // `semear()` reescreve `usuarios/admin` inteiro — tema e painéis
    // abertos voltam a ser gravados depois dele (mesma armadilha do
    // `--so=teste`).
    semear();
    definirTemaNoDoc("admin", tema);
    definirPaineisAbertosNoDoc("admin", PAINEIS_SELETOR);
    prepararSeletor(SELETOR_HOMONIMOS[0].placeId);

    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    /** Toda ida à rota do seletor, contada no BROWSER. */
    let requisicoes = [];
    page.on("request", (req) => {
      const caminho = new URL(req.url()).pathname;
      if (caminho.startsWith("/api/config/leads-selecao")) requisicoes.push(caminho);
    });

    const seletor = page.locator('[data-seletor="fila-contexto-excecao"]');
    const gatilho = seletor.locator("button").first();

    const abrirPainel = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `seletor/${onde}`);
      await page.getByText("Lead de contexto (exceção)").scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
    };

    const capturar = async (rotulo, arquivo) => {
      const caixa = await caixaDoSeletor(page, "fila-contexto-excecao");
      if (!caixa) {
        problemas.push(`${arquivo}/${sufixo}: o seletor não está na tela`);
        return null;
      }
      if (caixa.direita > viewport.width + 1) {
        problemas.push(`${arquivo}/${sufixo}: o seletor vaza da viewport (${caixa.direita}px)`);
      }
      const png = path.join(SAIDA, `seletor-${arquivo}-${sufixo}${marca}.png`);
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await page.screenshot({
        path: png,
        fullPage: true,
        clip: { x: caixa.x, y: caixa.y, width: caixa.width, height: caixa.height },
      });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
      return caixa;
    };

    /** As linhas da lista aberta, como o operador as lê. */
    const linhasDaLista = () =>
      page.$$eval('[data-seletor="fila-contexto-excecao"] [data-lista="seletor-lead"] button', (bs) =>
        bs.map((b) => b.textContent?.trim() ?? ""),
      );

    const abrirLista = async (onde) => {
      await gatilho.click();
      await page.waitForSelector('[data-seletor="fila-contexto-excecao"] [data-lista="seletor-lead"]', {
        timeout: 5000,
      });
      await page.waitForTimeout(300);
      if ((await linhasDaLista()).length === 0) {
        problemas.push(`${onde}/${sufixo}: a lista abriu vazia`);
      }
    };

    // ── FECHADO, com id salvo: o campo diz o NOME, e o id não aparece.
    requisicoes = [];
    await abrirPainel(`fechado/${sufixo}`);
    const rotuloFechado = (await gatilho.textContent()) ?? "";
    if (!rotuloFechado.includes("Barbearia do Zé")) {
      problemas.push(
        `fechado/${sufixo}: o id salvo não apareceu pelo NOME (li "${rotuloFechado.trim()}")`,
      );
    }
    if (!rotuloFechado.includes("Maringá")) {
      problemas.push(`fechado/${sufixo}: falta a cidade — é ela que separa os dois homônimos`);
    }
    // O ID CRU NÃO APARECE EM LUGAR NENHUM DA PÁGINA. É a regra do item
    // inteiro, e é aqui que ela vira aferição e não intenção.
    const textoDaPagina = await page.evaluate(() => document.body.innerText);
    for (const id of [SELETOR_HOMONIMOS[0].placeId, SELETOR_HOMONIMOS[1].placeId]) {
      if (textoDaPagina.includes(id)) {
        problemas.push(`fechado/${sufixo}: o placeId "${id}" apareceu na /config`);
      }
    }
    // A LISTA não foi buscada: fechado custa uma leitura de documento, só.
    if (requisicoes.includes("/api/config/leads-selecao")) {
      problemas.push(`fechado/${sufixo}: a varredura de /leads aconteceu sem ninguém abrir a lista`);
    }
    await capturar("fechado, com id salvo (mostra o NOME)", "fechado");

    // ── ABERTO: a lista, com os dois homônimos distinguíveis.
    await abrirLista("aberto");
    const linhas = await linhasDaLista();
    const doZe = linhas.filter((l) => l.includes("Barbearia do Zé"));
    if (doZe.length !== 2) {
      problemas.push(`aberto/${sufixo}: esperava os dois homônimos, achei ${doZe.length}`);
    } else {
      if (!doZe.some((l) => l.includes("Maringá")) || !doZe.some((l) => l.includes("Porto Alegre"))) {
        problemas.push(`aberto/${sufixo}: os dois homônimos não se distinguem pela cidade`);
      }
      if (!doZe.some((l) => l.includes("com demo")) || !doZe.some((l) => l.includes("sem demo"))) {
        problemas.push(`aberto/${sufixo}: a linha não diz se o lead tem demo`);
      }
    }
    if (!linhas.every((l) => l.length > 0)) {
      problemas.push(`aberto/${sufixo}: linha da lista sem texto nenhum`);
    }
    await capturar("aberto (a lista, com nicho · cidade · demo)", "aberto");

    // ── BUSCA FILTRANDO: e o contador de requisições, no browser real.
    const antesDeDigitar = requisicoes.length;
    // TECLA A TECLA (`pressSequentially`, não `fill`): o que se mede aqui é
    // justamente o que acontece A CADA LETRA — um `fill` dispararia um
    // evento só e passaria mesmo com uma busca de servidor por tecla.
    await seletor.locator("input").pressSequentially("barbearia do zé", { delay: 40 });
    await page.waitForTimeout(400);
    const depoisDeDigitar = requisicoes.length;
    if (depoisDeDigitar !== antesDeDigitar) {
      problemas.push(
        `busca/${sufixo}: digitar foi à rede ${depoisDeDigitar - antesDeDigitar}× — o filtro é LOCAL`,
      );
    }
    const filtradas = await linhasDaLista();
    if (filtradas.length !== 2) {
      problemas.push(`busca/${sufixo}: o filtro devia sobrar 2 linhas, sobraram ${filtradas.length}`);
    }
    await capturar("busca filtrando (sem uma requisição sequer)", "busca");

    // ── LEAD NÃO ENCONTRADO: o valor velho, depois da limpeza de leads.
    editarBanco((mapa) => {
      mapa["config/fila"] = { ...mapa["config/fila"], leadContextoExcecao: ID_SUMIDO };
    });
    await abrirPainel(`sumido/${sufixo}`);
    const rotuloSumido = (await gatilho.textContent()) ?? "";
    if (!rotuloSumido.includes("lead não encontrado")) {
      problemas.push(`sumido/${sufixo}: esperava "lead não encontrado", li "${rotuloSumido.trim()}"`);
    }
    // O PAINEL NÃO QUEBRA: os vizinhos continuam desenhados, e o campo
    // continua abrindo para escolher outro.
    for (const vizinho of ["Número do teste", "Número de exceção", "Meta diária"]) {
      if ((await page.getByText(vizinho).count()) === 0) {
        problemas.push(`sumido/${sufixo}: "${vizinho}" sumiu — o valor velho derrubou o painel`);
      }
    }
    await abrirLista("sumido");
    await capturar("id salvo apontando para lead que sumiu", "sumido");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);

    // ── O FIM DA FICHA: o único lugar onde o id aparece (item 3).
    await page.goto(`${BASE}/leads/${FICHA}`, { waitUntil: "domcontentloaded" });
    await assentar(page);
    await exigirLogado(page, `ficha/${sufixo}`);
    const bloco = page.locator('[data-bloco="lead-id"]');
    if ((await bloco.count()) !== 1) {
      problemas.push(`ficha/${sufixo}: o bloco do id não está na ficha`);
    } else {
      const fim = await page.evaluate(() => {
        const el = document.querySelector('[data-bloco="lead-id"]');
        const codigo = el?.querySelector("code");
        const r = el.getBoundingClientRect();
        const pai = el.parentElement;
        return {
          texto: el.textContent ?? "",
          fonte: codigo ? getComputedStyle(codigo).fontFamily : "",
          tamanho: codigo ? parseFloat(getComputedStyle(codigo).fontSize) : 0,
          ultimo: pai?.lastElementChild === el,
          y: Math.round(r.top + window.scrollY),
          alturaDoc: document.documentElement.scrollHeight,
        };
      });
      if (!fim.texto.includes(FICHA)) {
        problemas.push(`ficha/${sufixo}: o id não está escrito no bloco`);
      }
      if (!/mono/i.test(fim.fonte)) {
        problemas.push(`ficha/${sufixo}: o id não está em fonte monoespaçada (${fim.fonte})`);
      }
      if (fim.tamanho > 12) {
        problemas.push(`ficha/${sufixo}: o id está grande demais para ser discreto (${fim.tamanho}px)`);
      }
      // No FIM do scroll: quem precisa dele desce até lá, quem não precisa
      // nunca o vê. Se ele subisse para o topo, viraria ruído permanente.
      if (!fim.ultimo) {
        problemas.push(`ficha/${sufixo}: o bloco do id não é o último elemento da ficha`);
      }
      if (fim.y < fim.alturaDoc * 0.6) {
        problemas.push(
          `ficha/${sufixo}: o id aparece cedo demais no scroll (${fim.y}px de ${fim.alturaDoc}px)`,
        );
      }
      if ((await page.getByRole("button", { name: "copiar" }).count()) === 0) {
        problemas.push(`ficha/${sufixo}: falta o botão de copiar`);
      }
    }
    await bloco.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const fimDaFicha = await page.evaluate(() => {
      const el = document.querySelector('[data-bloco="lead-id"]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const acima = el.previousElementSibling?.getBoundingClientRect();
      const topo = Math.min(r.top, acima?.top ?? r.top) - 12;
      return {
        x: 0,
        y: Math.max(0, Math.round(topo + window.scrollY)),
        width: Math.round(document.documentElement.clientWidth),
        height: Math.round(r.bottom - topo + 12),
      };
    });
    if (fimDaFicha) {
      const png = path.join(SAIDA, `seletor-ficha-${sufixo}${marca}.png`);
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await page.screenshot({ path: png, fullPage: true, clip: fimDaFicha });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `fim da ficha, com o id · ${sufixo}`, png });
    }

    await ctx.close();
  }

  // Devolve o banco ao estado semeado — os homônimos e os endereços em
  // formato do Google valem só dentro deste passo.
  semear();

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, "Seletor de lead (/config) e o id na ficha", "seletor", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[seletor] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[seletor] ok — fechado pelo nome, aberto, filtrando sem rede, lead sumido, e o id no fim da ficha.",
  );
  return gerados;
}

/* ── Item: os blocos colapsáveis de /config (`--so=paineis`) ─────────── */

/**
 * O PORTÃO dos painéis colapsáveis da /config.
 *
 * A página acumulou catorze painéis de origens diferentes e virou uma
 * parede única de conteúdo. Cada um virou bloco que abre e fecha, e o
 * ganho só existe se três coisas valerem ao mesmo tempo — nenhuma delas se
 * julga por teste unitário:
 *
 * 1. **Tudo fechado por padrão**, e a página CABENDO: se sobrar corpo de
 *    painel aberto, a parede continua lá.
 * 2. **O cabeçalho fechado diz o ESTADO**, não só o título. É o ponto do
 *    item: sem a linha de resumo o operador abre tudo para saber o que
 *    está acontecendo, e a poluição só trocou de forma. O aferidor cobra
 *    que os painéis com dado no banco falso mostrem algo ALÉM do título.
 * 3. **O aberto/fechado sobrevive à recarga**, por usuário — é o que
 *    separa esta preferência do estado de navegador que a querystring de
 *    /leads era antes (ver "Compactação de /leads e /buscas").
 *
 * Celular e desktop, escuro e claro: o claro entra pela mesma razão do
 * `--so=pendencias` — é onde os tokens apagados do cabeçalho (ink-muted no
 * título, ink-secondary no resumo) têm menos contraste de sobra.
 */

/** Estado de cada bloco na tela: aberto? corpo visível? o que o cabeçalho diz? */
const lerPaineis = (page) =>
  page.evaluate(() => {
    const visivel = (el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.width > 0;
    };
    return [...document.querySelectorAll("[data-painel]")].map((secao) => {
      const botao = secao.querySelector("button[aria-expanded]");
      const corpo = botao?.getAttribute("aria-controls")
        ? document.getElementById(botao.getAttribute("aria-controls"))
        : null;
      const titulo = botao?.querySelector("span")?.textContent?.trim() ?? "";
      const cabecalho = botao?.textContent?.trim() ?? "";
      return {
        id: secao.dataset.painel,
        aberto: botao?.getAttribute("aria-expanded") === "true",
        corpoVisivel: Boolean(corpo && visivel(corpo)),
        titulo,
        // O resumo é o que o cabeçalho diz ALÉM do título (a seta ▸/▾ é
        // `aria-hidden`, mas entra no textContent — some daqui).
        resumo: cabecalho.replace(titulo, "").replace(/[▸▾]/g, "").trim(),
      };
    });
  });

async function medirPaineisConfig(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  // O estado que este passo mede é o PADRÃO: usuário que nunca mexeu.
  definirPaineisAbertosNoDoc("admin", []);

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrirConfig = async (onde) => {
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `paineis/${onde}`);
      await exigirTema(page, tema, `paineis/${onde}`);
    };

    const alturaDaPagina = () =>
      page.evaluate(() => Math.round(document.body.getBoundingClientRect().height));

    /* ── 1. TUDO FECHADO ──────────────────────────────────────────────── */
    await abrirConfig("fechados");
    const fechados = await lerPaineis(page);

    // Todo painel do registro está na tela — um portão que não visita o
    // painel novo passa sempre (a lista tem teste de contrato).
    const naTela = new Set(fechados.map((p) => p.id));
    for (const { id } of PAINEIS_CONFIG_TOPO) {
      if (!naTela.has(id)) problemas.push(`fechados/${sufixo}: painel "${id}" não está na tela`);
    }
    for (const painel of fechados) {
      if (painel.aberto || painel.corpoVisivel) {
        problemas.push(
          `fechados/${sufixo}: "${painel.id}" nasceu ABERTO (aria-expanded=${painel.aberto})`,
        );
      }
      if (!painel.titulo) problemas.push(`fechados/${sufixo}: "${painel.id}" sem título no cabeçalho`);
    }

    // O ponto do item: cabeçalho fechado que diz o estado. O banco falso
    // dá dado a estes quatro, então nenhum deles pode mostrar só o título.
    for (const id of ["fila-envio", "respostas-pendentes", "usuarios", "busca"]) {
      const painel = fechados.find((p) => p.id === id);
      if (painel && !painel.resumo) {
        problemas.push(`fechados/${sufixo}: "${id}" fechado mostra só o título, sem resumo`);
      }
    }

    const alturaFechada = await alturaDaPagina();
    const pngFechado = path.join(SAIDA, `paineis-fechados-${sufixo}${marca}.png`);
    await page.screenshot({ path: pngFechado, fullPage: true });
    gerados.push(pngFechado);
    itens.push({ rotulo: `fechados · ${sufixo}`, png: pngFechado });

    /* ── 2. UM ABERTO ─────────────────────────────────────────────────── */
    await page
      .locator('[data-painel="fila-envio"] button[aria-expanded]')
      .first()
      .click();
    await assentar(page);
    const abertoUm = await lerPaineis(page);
    const fila = abertoUm.find((p) => p.id === "fila-envio");
    if (!fila?.aberto || !fila.corpoVisivel) {
      problemas.push(`aberto/${sufixo}: "fila-envio" não abriu ao clicar no cabeçalho`);
    }
    // Os quatro blocos da fila aparecem AO ABRIR o painel dela — cada um com
    // cabeçalho e resumo próprios, e cada um ainda fechado. Um que sumisse na
    // extração não apareceria como erro em captura nenhuma: a tela só ficaria
    // um pouco mais curta.
    for (const { id } of PAINEIS_CONFIG.filter((p) => p.nivel === 3)) {
      const bloco = abertoUm.find((p) => p.id === id);
      if (!bloco) problemas.push(`aberto/${sufixo}: bloco "${id}" não está dentro de "Fila de envio"`);
      else if (bloco.corpoVisivel) problemas.push(`aberto/${sufixo}: "${id}" nasceu aberto`);
      else if (!bloco.titulo) problemas.push(`aberto/${sufixo}: "${id}" sem título no cabeçalho`);
    }
    const outrosAbertos = abertoUm.filter((p) => p.id !== "fila-envio" && p.corpoVisivel);
    if (outrosAbertos.length > 0) {
      problemas.push(
        `aberto/${sufixo}: abrir um painel abriu outros (${outrosAbertos.map((p) => p.id).join(", ")})`,
      );
    }

    const alturaAberta = await alturaDaPagina();
    if (alturaAberta <= alturaFechada) {
      problemas.push(
        `aberto/${sufixo}: a página não cresceu ao abrir (${alturaFechada} → ${alturaAberta})`,
      );
    } else {
      console.log(
        `  [paineis] ${sufixo}: ${alturaFechada}px com tudo fechado → ${alturaAberta}px com "Fila de envio" aberto (+${alturaAberta - alturaFechada}px)`,
      );
    }

    const pngAberto = path.join(SAIDA, `paineis-um-aberto-${sufixo}${marca}.png`);
    await page.screenshot({ path: pngAberto, fullPage: true });
    gerados.push(pngAberto);
    itens.push({ rotulo: `um aberto · ${sufixo}`, png: pngAberto });

    /* ── 3. PERSISTIDO ENTRE RECARGAS ─────────────────────────────────── */
    // Recarga de verdade, não `history.back()`: o que se prova aqui é que o
    // PUT gravou no doc do usuário E que o servidor devolve o painel já
    // aberto no PRIMEIRO desenho (é ele quem resolve, não o cliente).
    await abrirConfig("recarga");
    const depois = await lerPaineis(page);
    const filaDepois = depois.find((p) => p.id === "fila-envio");
    if (!filaDepois?.aberto || !filaDepois.corpoVisivel) {
      problemas.push(`recarga/${sufixo}: "fila-envio" voltou fechado — a escolha não sobreviveu`);
    }
    const vazaram = depois.filter((p) => p.id !== "fila-envio" && p.corpoVisivel);
    if (vazaram.length > 0) {
      problemas.push(
        `recarga/${sufixo}: painel que estava fechado voltou aberto (${vazaram.map((p) => p.id).join(", ")})`,
      );
    }

    const pngRecarga = path.join(SAIDA, `paineis-recarga-${sufixo}${marca}.png`);
    await page.screenshot({ path: pngRecarga, fullPage: true });
    gerados.push(pngRecarga);
    itens.push({ rotulo: `após recarga · ${sufixo}`, png: pngRecarga });

    // Fecha de volta: o próximo tema começa do padrão, como o usuário novo.
    definirPaineisAbertosNoDoc("admin", []);
    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, "Painéis colapsáveis (/config)", "paineis", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[paineis] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    `  [paineis] ok — ${PAINEIS_CONFIG.length} blocos, todos fechados por padrão, resumo no cabeçalho e a escolha sobrevivendo à recarga.`,
  );
  return gerados;
}

/* ── Item: tema × aba ────────────────────────────────────────────────── */

async function capturarTemasEAbas(browser, secret, viewport, sufixo) {
  const gerados = [];
  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();
    const itens = [];
    for (const aba of ABAS) {
      await page.goto(`${BASE}${aba.url}`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `${tema}/${aba.id}`);
      await exigirTema(page, tema, `${tema}/${aba.id}`);
      await exigirCromoNoLugar(page, `${tema}/${aba.id}`);
      const png = path.join(SAIDA, `tema-${tema}-${aba.id}-${sufixo}${marca}.png`);
      await page.screenshot({ path: png });
      gerados.push(png);
      itens.push({ rotulo: aba.rotulo, png });
    }
    // Uma folha por TEMA (as 7 abas lado a lado): é o que se abre pra julgar
    // um tema inteiro de uma vez, em vez de 7 arquivos soltos.
    gerados.push(
      await folhaDeContato(page, `Tema "${tema}" — ${sufixo}`, `tema-${tema}-${sufixo}`, [
        { rotulo: tema, itens: itens.slice(0, 4) },
        { rotulo: tema, itens: itens.slice(4) },
      ]),
    );
    await ctx.close();
  }
  return gerados;
}

/* ── Item: a escolha é POR USUÁRIO ───────────────────────────────────── */

async function provarPorUsuario(browser) {
  const gerados = [];
  const itens = [];
  console.log("\n  [usuario] a escolha vive no doc do usuário, não no navegador:");

  // UM único contexto de browser (um "navegador", uma máquina compartilhada)
  // em que duas pessoas logam em sequência — é o caso que o localStorage
  // errava: o segundo herdava o tema do primeiro.
  const ctx = await browser.newContext({ viewport: VIEWPORT_DESKTOP });
  const page = await ctx.newPage();

  async function entrar(nome) {
    await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
    const resposta = await page.evaluate(
      async ({ nome, senha }) => {
        const r = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome, senha }),
        });
        return r.status;
      },
      { nome, senha: SENHA_QA },
    );
    if (resposta !== 204) throw new Error(`login de ${nome} respondeu ${resposta}`);
  }

  async function sair() {
    await page.evaluate(() => fetch("/api/logout", { method: "POST" }));
  }

  // Dois temas DIFERENTES quaisquer da lista ativa (assim a prova vale tanto
  // com os cinco temas quanto restrita a claro/escuro por QA_TEMAS).
  const escolhas = [
    { userId: "admin", tema: TEMAS[TEMAS.length - 1] },
    { userId: "membro-1", tema: TEMAS[TEMAS.length - 2] },
  ];

  // Fase 1 — cada um entra e escolhe o seu tema pelo SELETOR de verdade.
  for (const { userId, tema } of escolhas) {
    await entrar(userId);
    await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    await assentar(page);
    await exigirLogado(page, `usuario/${userId}`);

    // Escolher o tema que já está ativo é (corretamente) um no-op, e não
    // provaria gravação nenhuma. Passa por outro tema primeiro, garantindo
    // que a escolha final seja uma troca de verdade.
    const trajeto = [TEMAS.find((t) => t !== tema), tema].filter(Boolean);
    for (const alvo of trajeto) {
      await page.getByRole("button", { name: /Trocar de tema/ }).click();
      await page.getByRole("menuitemradio", { name: new RegExp(`^${alvo}`, "i") }).click();
      await page.waitForTimeout(700);
    }

    const noDom = await page.evaluate(() => document.documentElement.dataset.theme);
    const noDoc = lerTemaDoDoc(userId);
    console.log(
      `    ${userId.padEnd(10)} escolheu "${tema}" pelo seletor → DOM=${noDom}  doc=${noDoc}` +
        `  ${noDom === tema && noDoc === tema ? "ok" : "XX"}`,
    );
    await sair();
  }

  console.log(
    `    docs: admin=${lerTemaDoDoc("admin")}  membro-1=${lerTemaDoDoc("membro-1")}` +
      `  ${lerTemaDoDoc("admin") !== lerTemaDoDoc("membro-1") ? "→ independentes ok" : "XX iguais"}`,
  );

  // Fase 2 — o teste que importa: relogar no MESMO navegador e conferir que
  // o tema certo já vem no HTML DO SERVIDOR (primeira pintura, sem flash),
  // sem herdar o de quem usou a máquina antes.
  for (const { userId, tema } of escolhas) {
    await entrar(userId);
    const resposta = await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    const noHtml = (await resposta.text()).match(/<html[^>]*data-theme="([^"]+)"/)?.[1];
    await assentar(page);
    const png = path.join(SAIDA, `usuario-${userId}-${tema}${marca}.png`);
    await page.screenshot({ path: png });
    gerados.push(png);
    itens.push({ rotulo: `${userId} → ${noHtml}`, png });
    console.log(
      `    ${userId.padEnd(10)} relogou no MESMO navegador → data-theme no HTML do servidor` +
        ` = ${noHtml}  ${noHtml === tema ? "ok (sem flash)" : "XX"}`,
    );
    await sair();
  }

  gerados.push(
    await folhaDeContato(page, "Mesmo navegador, dois usuários, dois temas", "usuario", [
      { rotulo: "primeira pintura", itens },
    ]),
  );
  await ctx.close();
  return gerados;
}

/* ── Item: contraste lido do CSS computado ───────────────────────────── */

/** Pares que precisam passar — a regra de legibilidade do item 3. */
const PARES_CONTRASTE = [
  ["--foreground", "--surface", 7.0, "texto de leitura em card"],
  ["--foreground", "--background", 7.0, "texto de leitura na página"],
  ["--ink-secondary", "--surface", 4.5, "texto secundário em card"],
  ["--ink-muted", "--surface", 4.5, "rótulo/legenda em card"],
  ["--ink-muted", "--background", 4.5, "rótulo/legenda na página"],
  // --surface-2 é o degrau de elevação (chips, linhas de tabela, o item
  // ativo do seletor de tema). Faltava aqui, e era justamente onde o tema
  // escuro reprovava — quem achou foi a varredura no DOM, não esta tabela.
  ["--ink-muted", "--surface-2", 4.5, "rótulo/legenda em superfície elevada"],
  ["--ink-secondary", "--surface-2", 4.5, "texto secundário em superfície elevada"],
  ["--foreground", "--surface-2", 7.0, "texto de leitura em superfície elevada"],
  ["--accent", "--surface", 4.5, "aba ativa / link"],
  ["--accent-ink", "--accent", 4.5, "texto sobre o botão primário"],
  ["--warning", "--surface", 4.5, '"Perto do teto"'],
  ["--critical", "--surface", 4.5, '"No limite" / erro'],
  ["--good", "--surface", 4.5, "meta atingida"],
  ["--good-ink", "--good", 4.5, "texto sobre fill good"],
  ["--critical-ink", "--critical", 4.5, "texto sobre fill critical"],
  ["--apoio", "--surface", 4.5, "verde-lima de apoio como texto"],
  ["--faisca", "--surface", 4.5, "rosa de destaque como texto"],
  ["--faisca-ink", "--faisca", 4.5, "texto sobre o rosa"],
];

const RAMPA_STATUS = [
  ["--status-novo", "#ffffff"],
  ["--status-contactado", "#ffffff"],
  ["--status-respondeu", "#000000"],
  ["--status-fechado", "#000000"],
];

async function medirContraste(browser, secret) {
  const ctx = await contextoLogado(browser, { viewport: VIEWPORT_DESKTOP, secret });
  const page = await ctx.newPage();
  const linhas = [];
  let falhas = 0;

  for (const tema of TEMAS) {
    await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    await assentar(page);
    await exigirLogado(page, `contraste/${tema}`);
    const medida = await page.evaluate(
      ({ tema, pares, rampa }) => {
        document.documentElement.dataset.theme = tema;
        /*
         * getComputedStyle NÃO resolve custom property: `--foreground`
         * volta como o TEXTO declarado ("#eaf4e4"), não como rgb(). Uma
         * regex de números sobre esse texto lê dígitos do hex e inventa
         * uma cor — foi o que a primeira versão desta medição fez, e o
         * relatório saiu com `--status-respondeu #050908`.
         *
         * A saída é deixar o BROWSER pintar: um probe com
         * `color: var(--token)` devolve `rgb(r, g, b)` resolvido, e o
         * mesmo caminho serve para hex literal, rgba() e color-mix().
         */
        const probe = document.createElement("span");
        probe.style.display = "none";
        document.body.appendChild(probe);
        const doToken = (t) => {
          probe.style.color = "";
          probe.style.color = t.startsWith("--") ? `var(${t})` : t;
          const m = getComputedStyle(probe).color.match(/[\d.]+/g);
          return m && m.length >= 3 ? m.slice(0, 3).map(Number) : null;
        };
        const lin = (c) => {
          const s = c / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
        const razao = (a, b) => {
          const la = lum(a);
          const lb = lum(b);
          return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
        };
        const hex = (c) =>
          `#${c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("")}`;
        return {
          pares: pares.map(([a, b, min, papel]) => {
            const ca = doToken(a);
            const cb = doToken(b);
            return ca && cb
              ? { a, b, min, papel, r: razao(ca, cb), hexA: hex(ca), hexB: hex(cb) }
              : { a, b, min, papel, ausente: true };
          }),
          rampa: rampa.map(([token, ink]) => {
            const c = doToken(token);
            return c
              ? { token, hex: hex(c), L: lum(c) * 100, r: razao(c, doToken(ink)), ink }
              : { token, ausente: true };
          }),
        };
      },
      { tema, pares: PARES_CONTRASTE, rampa: RAMPA_STATUS },
    );

    console.log(`\n  [contraste] tema "${tema}"`);
    for (const p of medida.pares) {
      if (p.ausente) continue;
      const ok = p.r >= p.min;
      if (!ok) falhas++;
      console.log(
        `    ${ok ? "ok " : "XX "} ${p.r.toFixed(2).padStart(6)}:1 (min ${p.min})  ` +
          `${p.a} ${p.hexA} sobre ${p.b} ${p.hexB} — ${p.papel}`,
      );
    }
    let anterior = -1;
    for (const d of medida.rampa) {
      if (d.ausente) continue;
      const monot = d.L > anterior;
      const ok = d.r >= 4.5 && monot;
      if (!ok) falhas++;
      anterior = d.L;
      console.log(
        `    ${ok ? "ok " : "XX "} ${d.r.toFixed(2).padStart(6)}:1  ${d.token} ${d.hex} ` +
          `L=${d.L.toFixed(1)} ${monot ? "↑" : "não-monótono"} (ink ${d.ink})`,
      );
    }
    linhas.push({ tema, medida });
  }

  await ctx.close();
  const md = [
    "# Contraste por tema — lido do CSS COMPUTADO no browser",
    "",
    "Texto de leitura vive em superfície SÓLIDA (`--surface` / `--background`);",
    "nenhum par abaixo é medido contra gradiente. Ver ARCHITECTURE.md.",
    "",
    "| tema | par | papel | contraste | mínimo | veredito |",
    "|---|---|---|---|---|---|",
    ...linhas.flatMap(({ tema, medida }) =>
      medida.pares
        .filter((p) => !p.ausente)
        .map(
          (p) =>
            `| \`${tema}\` | \`${p.a}\` sobre \`${p.b}\` | ${p.papel} | **${p.r.toFixed(2)}:1** | ${p.min} | ${
              p.r >= p.min ? "passa" : "**REPROVA**"
            } |`,
        ),
    ),
  ].join("\n");
  const destino = path.join(SAIDA, `_contraste${marca}.md`);
  await fs.writeFile(destino, md);
  console.log(`\n  [contraste] ${falhas === 0 ? "todos os pares passam" : `${falhas} FALHA(S)`}`);
  return [destino];
}

/* ── Item: proporção de matiz no cromo (o "rosa em quantidade menor") ── */

async function medirIris(browser, secret) {
  const ctx = await contextoLogado(browser, { viewport: VIEWPORT_DESKTOP, secret });
  const page = await ctx.newPage();
  console.log(
    "\n  [iris] cromo RASTERIZADO (header + barra inferior), pixel a pixel:",
  );
  const linhas = [];
  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    await assentar(page);
    await exigirLogado(page, `iris/${tema}`);
    await exigirTema(page, tema, `iris/${tema}`);

    /*
     * A iridescência é um `::after` — `querySelectorAll("*")` NÃO enxerga
     * pseudo-elemento, e a primeira versão desta medição varria as cores
     * DECLARADAS dos nós e reportava "miolo 99.9%" nos cinco temas, sem
     * nunca ter visto a linha. A resposta honesta é rasterizar: captura o
     * header e a nav e conta pixel, que é o que a pessoa vê.
     */
    const faixas = { lima: 0, miolo: 0, rosa: 0 };
    let coloridos = 0;
    let total = 0;
    // Header e nav contados TAMBÉM em separado: somados, um dos dois poderia
    // estar sem linha nenhuma e o total continuaria bonito.
    const porElemento = {};
    for (const seletor of ["header", "nav"]) {
      const antes = { ...faixas, coloridos };
      const alvo = page.locator(seletor).first();
      const png = path.join(SAIDA, `_iris-${tema}-${seletor}${marca}.png`);
      await alvo.screenshot({ path: png });
      const { w, h, canais, px } = lerPng(png);
      for (let i = 0; i < w * h; i++) {
        const r = px[i * canais];
        const g = px[i * canais + 1];
        const b = px[i * canais + 2];
        total++;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const d = max - min;
        // Croma baixo = a superfície sólida do cromo (preto/cinza/branco):
        // não é matiz, e é a MAIORIA dos pixels — contá-la afogaria tudo.
        if (d < 40 || max < 45) continue;
        coloridos++;
        let hue;
        if (max === r) hue = (((g - b) / d) % 6) * 60;
        else if (max === g) hue = ((b - r) / d + 2) * 60;
        else hue = ((r - g) / d + 4) * 60;
        if (hue < 0) hue += 360;
        if (hue >= 55 && hue < 110) faixas.lima++;
        else if (hue >= 280 || hue < 20) faixas.rosa++;
        else faixas.miolo++;
      }
      await fs.unlink(png).catch(() => {});
      porElemento[seletor] = {
        lima: faixas.lima - antes.lima,
        miolo: faixas.miolo - antes.miolo,
        rosa: faixas.rosa - antes.rosa,
        coloridos: coloridos - antes.coloridos,
      };
    }

    const soma = faixas.lima + faixas.miolo + faixas.rosa || 1;
    const pct = (v) => ((v / soma) * 100).toFixed(1).padStart(5);
    const rosaPct = (faixas.rosa / soma) * 100;
    console.log(
      `    ${tema.padEnd(7)} lima ${pct(faixas.lima)}%  miolo ${pct(faixas.miolo)}%` +
        `  rosa ${pct(faixas.rosa)}%   |  cromo colorido: ` +
        `${((coloridos / total) * 100).toFixed(1)}% dos pixels` +
        `  ${rosaPct <= 20 ? "ok (rosa ≤20%)" : "XX rosa demais"}`,
    );
    for (const [seletor, v] of Object.entries(porElemento)) {
      const s2 = v.lima + v.miolo + v.rosa || 1;
      const p2 = (n) => ((n / s2) * 100).toFixed(1).padStart(5);
      console.log(
        `            ${seletor.padEnd(7)} lima ${p2(v.lima)}%  miolo ${p2(v.miolo)}%` +
          `  rosa ${p2(v.rosa)}%  (${v.coloridos} px coloridos)` +
          `  ${v.coloridos > 0 ? "ok" : "XX SEM linha iridescente"}`,
      );
    }
    linhas.push({ tema, faixas, soma, coloridos, total, porElemento });
  }
  await ctx.close();
  const destino = path.join(SAIDA, `_iris${marca}.md`);
  await fs.writeFile(
    destino,
    [
      "# Proporção de matiz no CROMO (header + barra inferior), rasterizado",
      "",
      "Captura dos dois elementos de cromo, decodificada pixel a pixel",
      "(`scripts/png.mjs`). Pixel de croma baixo (max-min < 40) é superfície",
      "sólida, não matiz, e fica fora da conta. Faixas: lima 55–110°,",
      "rosa ≥280° ou <20°, miolo o resto.",
      "",
      "| tema | lima | miolo | rosa | cromo colorido |",
      "|---|---|---|---|---|",
      ...linhas.map(
        (l) =>
          `| \`${l.tema}\` | ${((l.faixas.lima / l.soma) * 100).toFixed(1)}% | ` +
          `${((l.faixas.miolo / l.soma) * 100).toFixed(1)}% | ` +
          `**${((l.faixas.rosa / l.soma) * 100).toFixed(1)}%** | ` +
          `${((l.coloridos / l.total) * 100).toFixed(1)}% dos pixels |`,
      ),
    ].join("\n"),
  );
  return [destino];
}

/* ── Item: legibilidade no DOM real ─────────────────────────────────── */

/**
 * Varre TODO elemento que contém texto, em cada aba de cada tema, e responde
 * duas perguntas com número em vez de opinião:
 *
 *   1. tem gradiente na CADEIA DE FUNDO desse texto? (a regra de
 *      legibilidade proíbe — texto de leitura fica em superfície sólida);
 *   2. qual o contraste real entre a cor computada do texto e o fundo
 *      efetivo — não o par de tokens da planilha, mas o que está pintado.
 *
 * O par estático disto é `globals.legibilidade.test.ts`, que lê o CSS. Os
 * dois são necessários: o teste pega a regra nova antes de existir tela,
 * esta varredura pega o caso em que uma classe permitida foi aplicada no
 * lugar errado — coisa que nenhum parser de CSS enxerga.
 */
async function medirLegibilidade(browser, secret) {
  const ctx = await contextoLogado(browser, { viewport: VIEWPORT_DESKTOP, secret });
  const page = await ctx.newPage();
  console.log("\n  [legibilidade] texto × fundo efetivo, no DOM real de cada aba:");

  const porTema = [];
  let falhas = 0;

  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    let pior = null;
    let nos = 0;
    const gradientes = [];

    for (const aba of ABAS) {
      await page.goto(`${BASE}${aba.url}`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `legibilidade/${tema}/${aba.id}`);
      await exigirTema(page, tema, `legibilidade/${tema}/${aba.id}`);

      const achado = await page.evaluate(() => {
        const lin = (c) => {
          const s = c / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
        const rgba = (v) => {
          const m = v.match(/[\d.]+/g);
          return m ? m.slice(0, 4).map(Number) : null;
        };
        const razao = (a, b) => {
          const la = lum(a);
          const lb = lum(b);
          return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
        };

        /** Sobe até achar o primeiro fundo OPACO — é o que pinta atrás do texto. */
        function fundoEfetivo(el) {
          let atual = el;
          const gradientesNaCadeia = [];
          while (atual) {
            const cs = getComputedStyle(atual);
            if (cs.backgroundImage && cs.backgroundImage !== "none") {
              // `background-image` do PRÓPRIO elemento (pseudo-elemento não
              // entra: ::after pinta por cima, não por baixo).
              if (/gradient\(/.test(cs.backgroundImage)) {
                gradientesNaCadeia.push(
                  `${atual.tagName.toLowerCase()}.${String(atual.className).slice(0, 60)}`,
                );
              }
            }
            const cor = rgba(cs.backgroundColor);
            if (cor && (cor[3] === undefined || cor[3] >= 0.95)) {
              return { cor: cor.slice(0, 3), gradientesNaCadeia };
            }
            atual = atual.parentElement;
          }
          return { cor: [0, 0, 0], gradientesNaCadeia };
        }

        const resultado = { nos: 0, pior: null, gradientes: [] };
        for (const el of document.querySelectorAll("body *")) {
          // Só quem tem texto PRÓPRIO (nó de texto direto), com tamanho real.
          const texto = Array.from(el.childNodes)
            .filter((n) => n.nodeType === 3)
            .map((n) => n.textContent.trim())
            .join("");
          if (texto.length < 2) continue;
          const caixa = el.getBoundingClientRect();
          if (caixa.width < 2 || caixa.height < 2) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || Number(cs.opacity) < 0.3) continue;
          const cor = rgba(cs.color);
          if (!cor) continue;

          const { cor: fundo, gradientesNaCadeia } = fundoEfetivo(el);
          resultado.nos++;
          for (const g of gradientesNaCadeia) {
            if (!resultado.gradientes.includes(g)) resultado.gradientes.push(g);
          }
          const r = razao(cor.slice(0, 3), fundo);
          if (!resultado.pior || r < resultado.pior.razao) {
            resultado.pior = {
              razao: r,
              texto: texto.slice(0, 40),
              tamanho: cs.fontSize,
            };
          }
        }
        return resultado;
      });

      nos += achado.nos;
      for (const g of achado.gradientes) if (!gradientes.includes(g)) gradientes.push(g);
      if (achado.pior && (!pior || achado.pior.razao < pior.razao)) {
        pior = { ...achado.pior, aba: aba.id };
      }
    }

    // O piso é 4.5:1 (texto normal). Texto grande passaria com 3:1, mas não
    // vale relaxar: se o pior caso do app inteiro já cumpre o piso duro, não
    // há motivo pra abrir exceção por tamanho de fonte.
    const ok = pior && pior.razao >= 4.5 && gradientes.length === 0;
    if (!ok) falhas++;
    console.log(
      `    ${tema.padEnd(7)} ${nos} nós de texto  |  pior contraste ` +
        `${pior ? pior.razao.toFixed(2) : "?"}:1 em "${pior?.texto ?? ""}" (${pior?.aba}, ${pior?.tamanho})` +
        `  |  gradiente sob texto: ${gradientes.length === 0 ? "NENHUM" : gradientes.join(", ")}` +
        `  ${ok ? "ok" : "XX"}`,
    );
    porTema.push({ tema, nos, pior, gradientes });
  }

  await ctx.close();
  const destino = path.join(SAIDA, `_legibilidade${marca}.md`);
  await fs.writeFile(
    destino,
    [
      "# Legibilidade no DOM real — texto × fundo efetivo",
      "",
      "Varredura de TODO elemento com texto próprio, nas 7 abas, em cada tema.",
      "Para cada um: sobe a árvore até o primeiro fundo opaco (o que de fato",
      "pinta atrás do texto), registra se havia gradiente na cadeia e mede o",
      "contraste entre a `color` computada e esse fundo.",
      "",
      "| tema | nós de texto | pior contraste | onde | gradiente sob texto |",
      "|---|---|---|---|---|",
      ...porTema.map(
        (t) =>
          `| \`${t.tema}\` | ${t.nos} | **${t.pior?.razao.toFixed(2)}:1** | ` +
          `"${t.pior?.texto}" (${t.pior?.aba}) | ` +
          `${t.gradientes.length === 0 ? "nenhum" : t.gradientes.join(", ")} |`,
      ),
    ].join("\n"),
  );
  console.log(
    `\n  [legibilidade] ${falhas === 0 ? "todos os temas passam" : `${falhas} tema(s) REPROVADO(s)`}`,
  );
  return [destino];
}

/* ── Item: theme-color acompanha o tema do usuário ──────────────────── */

/** Espelha TEMAS_META[...].barra de src/lib/tema.ts (a --surface de cada tema). */
const BARRA_ESPERADA = {
  escuro: "#121b24",
  claro: "#ffffff",
  acido: "#111710",
  vapor: "#0b151d",
  prisma: "#140f22",
};

/**
 * Duas coisas, e as duas importam:
 *   1. o `<meta name="theme-color">` já sai CERTO no HTML do servidor — se
 *      só o cliente o ajustasse, a barra do navegador piscaria na cor
 *      errada em toda carga, que é o problema que o cookie-espelho resolve;
 *   2. trocar de tema pelo seletor muda o `content` na hora, SEM recarregar,
 *      e continua existindo UMA só tag (criar uma segunda faria o navegador
 *      considerar a primeira e a barra não mudaria).
 */
async function medirBarra(browser, secret) {
  const ctx = await contextoLogado(browser, { viewport: VIEWPORT_DESKTOP, secret });
  const page = await ctx.newPage();
  console.log("\n  [barra] <meta name=\"theme-color\"> por tema:");

  const linhas = [];
  let falhas = 0;
  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    // Carga de AQUECIMENTO: o servidor lê o cookie-espelho, e o cookie só é
    // escrito quando uma rota o escreve — no app real isso acontece no login.
    // Sem este passo, a medição do HTML do servidor sai atrasada em um tema
    // (foi o que a primeira rodada mostrou: servidor=#121b24 no "claro"), e o
    // atraso seria do laço, não do produto. Aqui o próprio GET /api/tema do
    // TemaSeletor põe o navegador no estado de regime.
    await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    await assentar(page);

    const resposta = await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
    const html = await resposta.text();
    const noServidor = /<meta name="theme-color" content="([^"]+)"/.exec(html)?.[1];
    await assentar(page);
    await exigirTema(page, tema, `barra/${tema}`);
    const { conteudo, tags } = await page.evaluate(() => {
      const todas = document.querySelectorAll('meta[name="theme-color"]');
      return { conteudo: todas[0]?.getAttribute("content") ?? null, tags: todas.length };
    });

    const esperado = BARRA_ESPERADA[tema];
    const ok = noServidor?.toLowerCase() === esperado && conteudo?.toLowerCase() === esperado && tags === 1;
    if (!ok) falhas++;
    console.log(
      `    ${tema.padEnd(7)} servidor=${noServidor}  DOM=${conteudo}  tags=${tags}` +
        `  esperado=${esperado}  ${ok ? "ok" : "XX"}`,
    );
    linhas.push({ tema, noServidor, conteudo, tags, esperado, ok });
  }

  // A troca pelo seletor, sem recarregar: é o "muda quando ele troca de tema".
  definirTemaNoDoc("admin", TEMAS[0]);
  await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
  await assentar(page);
  const leMeta = () =>
    page.evaluate(() =>
      document.querySelector('meta[name="theme-color"]')?.getAttribute("content"),
    );
  const antes = await leMeta();
  const alvo = TEMAS[TEMAS.length - 1];
  await page.getByRole("button", { name: /Trocar de tema/ }).click();
  await page.getByRole("menuitemradio", { name: new RegExp(`^${alvo}`, "i") }).click();
  await page.waitForTimeout(500);
  const depois = await leMeta();
  const semRecarregar = depois?.toLowerCase() === BARRA_ESPERADA[alvo] && antes !== depois;
  if (!semRecarregar) falhas++;
  console.log(
    `    troca ${TEMAS[0]} → ${alvo} sem recarregar: ${antes} → ${depois}` +
      `  ${semRecarregar ? "ok" : "XX"}`,
  );

  await ctx.close();
  const destino = path.join(SAIDA, `_barra${marca}.md`);
  await fs.writeFile(
    destino,
    [
      "# `<meta name=\"theme-color\">` por tema",
      "",
      "A cor da barra do navegador é a `--surface` do tema ativo do usuário — a",
      "mesma cor do header, para a barra ficar contínua com ele. Sai pronta no",
      "HTML do SERVIDOR (`generateViewport` lê o cookie-espelho), e o seletor",
      "reescreve o `content` na troca, sem recarregar.",
      "",
      "| tema | no HTML do servidor | no DOM | tags | esperado |",
      "|---|---|---|---|---|",
      ...linhas.map(
        (l) =>
          `| \`${l.tema}\` | \`${l.noServidor}\` | \`${l.conteudo}\` | ${l.tags} | ` +
          `\`${l.esperado}\` ${l.ok ? "✓" : "✗"} |`,
      ),
      "",
      `Troca pelo seletor, sem recarregar: \`${antes}\` → \`${depois}\`.`,
    ].join("\n"),
  );
  console.log(`\n  [barra] ${falhas === 0 ? "todos os temas passam" : `${falhas} FALHA(S)`}`);
  return [destino];
}

/* ── Item: custo — animações vivas no DOM em repouso ────────────────── */

/**
 * Conta o que está ANIMANDO em cada aba, com a página parada, e separa o que
 * é cromo do que é conteúdo. É a medição direta da regra "nenhuma animação
 * contínua no cromo da interface" — o fps mede a consequência, isto mede a
 * causa, e a causa é o que se conserta.
 *
 * `getAnimations()` devolve as animações VIVAS: uma transição que já
 * terminou não aparece, e uma animação `infinite` aparece para sempre. Por
 * isso a leitura é feita depois de a página assentar.
 */
async function medirCusto(browser, secret) {
  const ctx = await contextoLogado(browser, { viewport: VIEWPORT_DESKTOP, secret });
  const page = await ctx.newPage();
  console.log("\n  [custo] animações VIVAS com a página em repouso (cromo × conteúdo):");

  const linhas = [];
  let falhas = 0;
  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    const doTema = { cromo: [], conteudo: [] };
    for (const aba of ABAS) {
      await page.goto(`${BASE}${aba.url}`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `custo/${tema}/${aba.id}`);
      await exigirTema(page, tema, `custo/${tema}/${aba.id}`);
      // Mais um beat: a entrada de página (.page-transition, 0.28s finita)
      // ainda estaria viva e contaria como animação sem ser contínua.
      await page.waitForTimeout(800);

      const achado = await page.evaluate(() => {
        const cromo = [];
        const conteudo = [];
        for (const anim of document.getAnimations()) {
          const alvo = anim.effect?.target;
          if (!alvo || anim.playState !== "running") continue;
          const t = anim.effect.getComputedTiming();
          // Só o que é CONTÍNUO: iterações infinitas.
          if (t.iterations !== Infinity) continue;
          const nome = String(anim.animationName ?? anim.constructor.name);
          const emCromo = Boolean(
            alvo.closest?.("header, nav, [data-cromo]") ||
              alvo.closest?.(".cromo-linha, .cromo-aba-ativa, .cromo-realce"),
          );
          const registro = `${nome}@${alvo.tagName?.toLowerCase() ?? "?"}`;
          (emCromo ? cromo : conteudo).push(registro);
        }
        return { cromo, conteudo };
      });
      for (const c of achado.cromo) if (!doTema.cromo.includes(c)) doTema.cromo.push(c);
      for (const c of achado.conteudo) if (!doTema.conteudo.includes(c)) doTema.conteudo.push(c);
    }

    const ok = doTema.cromo.length === 0;
    if (!ok) falhas++;
    console.log(
      `    ${tema.padEnd(7)} cromo: ${doTema.cromo.length === 0 ? "NENHUMA" : doTema.cromo.join(", ")}` +
        `  |  conteúdo: ${doTema.conteudo.length === 0 ? "nenhuma" : doTema.conteudo.join(", ")}` +
        `  ${ok ? "ok" : "XX animação contínua no cromo"}`,
    );
    linhas.push({ tema, ...doTema });
  }

  await ctx.close();
  const destino = path.join(SAIDA, `_custo${marca}.md`);
  await fs.writeFile(
    destino,
    [
      "# Animações contínuas com a página em repouso",
      "",
      "`document.getAnimations()` filtrado por `playState === \"running\"` e",
      "`iterations === Infinity`, nas 7 abas de cada tema, depois de a página",
      "assentar (a entrada de página é finita e já terminou). Alvo dentro de",
      "`header`/`nav`/`.cromo-*` conta como CROMO.",
      "",
      "| tema | no cromo | no conteúdo |",
      "|---|---|---|",
      ...linhas.map(
        (l) =>
          `| \`${l.tema}\` | **${l.cromo.length === 0 ? "nenhuma" : l.cromo.join(", ")}** | ` +
          `${l.conteudo.length === 0 ? "nenhuma" : l.conteudo.join(", ")} |`,
      ),
    ].join("\n"),
  );
  console.log(
    `\n  [custo] ${falhas === 0 ? "cromo sem animação contínua em nenhum tema" : `${falhas} tema(s) REPROVADO(s)`}`,
  );
  return [destino];
}

/* ── Item: fps navegando entre as abas ───────────────────────────────── */

async function medirFps(browser, secret) {
  const gerados = [];
  const linhas = [];
  console.log(
    `\n  [fps] celular ${FPS_VIEWPORT.width}×${FPS_VIEWPORT.height} dpr2, CPU ${FPS_CPU_THROTTLE}×, ` +
      `NAVEGANDO entre as abas — mediana de ${FPS_CARGAS} cargas:`,
  );

  for (const tema of TEMAS) {
    definirTemaNoDoc("admin", tema);
    const medidas = [];
    for (let carga = 0; carga < FPS_CARGAS; carga++) {
      const ctx = await contextoLogado(browser, { viewport: FPS_VIEWPORT, secret, tema });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: FPS_CPU_THROTTLE });

      await page.goto(`${BASE}/hoje`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `fps/${tema}`);
      await exigirTema(page, tema, `fps/${tema}`);

      // Conta quadros CONTINUAMENTE enquanto a navegação acontece por
      // client-side routing (a nav é <Link>): o contador vive num rAF que
      // sobrevive à troca de rota, que é justamente o momento medido.
      const medida = await page.evaluate(async (janela) => {
        let quadros = 0;
        let rodando = true;
        const inicio = performance.now();
        const passo = () => {
          if (!rodando) return;
          quadros++;
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);

        const abas = ["/", "/leads", "/buscas", "/demos", "/mensagens", "/hoje"];
        const porAba = janela / abas.length;
        for (const href of abas) {
          const link = document.querySelector(`nav a[href="${href}"]`);
          if (link) link.click();
          await new Promise((r) => setTimeout(r, porAba));
        }
        rodando = false;
        const decorrido = performance.now() - inicio;
        return (quadros * 1000) / decorrido;
      }, FPS_JANELA_MS);
      medidas.push(medida);

      if (carga === FPS_CARGAS - 1) {
        const png = path.join(SAIDA, `fps-plataforma-${tema}${marca}.png`);
        await page.screenshot({ path: png });
        gerados.push(png);
      }
      await ctx.close();
    }
    medidas.sort((a, b) => a - b);
    const mediana = medidas[Math.floor(medidas.length / 2)];
    linhas.push({ tema, mediana, medidas });
    console.log(
      `    ${tema.padEnd(8)} mediana ${mediana.toFixed(1).padStart(5)} fps  ` +
        `(cargas: ${medidas.map((m) => m.toFixed(1)).join(" / ")})` +
        `${mediana < FPS_MINIMO ? "  ← REPROVADO" : ""}`,
    );
  }

  const destino = path.join(SAIDA, `_fps-plataforma${marca}.md`);
  await fs.writeFile(
    destino,
    [
      `# fps do cromo da plataforma — celular ${FPS_VIEWPORT.width}×${FPS_VIEWPORT.height} (dpr 2), CPU ${FPS_CPU_THROTTLE}×`,
      "",
      `Contagem contínua de quadros ENQUANTO se navega pelas abas (6 trocas de rota`,
      `em ${FPS_JANELA_MS}ms), mediana de ${FPS_CARGAS} cargas independentes.`,
      `Piso de aprovação: ${FPS_MINIMO} fps.`,
      "",
      "| tema | fps (mediana) | cargas | veredito |",
      "|---|---|---|---|",
      ...linhas.map(
        (l) =>
          `| \`${l.tema}\` | **${l.mediana.toFixed(1)}** | ${l.medidas
            .map((m) => m.toFixed(1))
            .join(" / ")} | ${l.mediana >= FPS_MINIMO ? "passa" : "**REPROVADO**"} |`,
      ),
    ].join("\n"),
  );
  gerados.push(destino);
  return gerados;
}

/* ── Item: skin default do diálogo de lote casa com o nicho do grupo (--so=lote) ── */

/**
 * `configDemoInicial` (ConfigDemoCampos.tsx) caía sempre em `SKINS[0]`
 * (barbearia-editorial), não importava o nicho do grupo — o diálogo de
 * "Gerar demos em lote" abria com essa skin mesmo num grupo de petshop. A
 * correção usa `skinsDoNicho`, e este item prova visualmente os DOIS lados:
 * um grupo cujo nicho casa com skin do registro (`busca-barbearias`,
 * "barbearia") e um sem skin nenhuma (`busca-centro`, "dentista") — os
 * dois já semeados por `semear()` para outros itens, sem fixture nova.
 */
async function medirLote(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    definirTemaNoDoc("admin", tema);
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    // Navegação completa (goto, não clique de link) a cada grupo — o
    // diálogo é desmontado de graça, sem precisar fechar o anterior.
    const abrirLote = async (buscaId, onde) => {
      await page.goto(`${BASE}/leads?buscaId=${buscaId}`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `lote/${onde}`);
      await exigirTema(page, tema, `lote/${onde}`);
      await page.getByRole("button", { name: "🧩 Gerar demos em lote" }).click();
      await page.waitForTimeout(300);
      return page.locator('[role="dialog"]');
    };

    const capturarDialogo = async (rotulo, arquivo) => {
      const png = path.join(SAIDA, `lote-${arquivo}-${sufixo}${marca}.png`);
      await page.locator('[role="dialog"]').screenshot({ path: png });
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    // ── Grupo cujo nicho CASA com skin (barbearia) ──────────────────────
    const dialogoMatch = await abrirLote("busca-barbearias", `casa/${sufixo}`);
    if ((await dialogoMatch.count()) === 0) {
      problemas.push(`casa/${sufixo}: o diálogo não abriu`);
    } else {
      const skinId = await dialogoMatch
        .locator('select[aria-label="Skin (template)"]')
        .inputValue();
      if (!skinId.startsWith("barbearia")) {
        problemas.push(`casa/${sufixo}: skin default "${skinId}" não é de barbearia`);
      }
      if ((await dialogoMatch.getByText(/Nenhuma skin do registro atende/).count()) > 0) {
        problemas.push(`casa/${sufixo}: aviso de "nenhuma skin" apareceu num grupo que TEM skin`);
      }
      await capturarDialogo("nicho com skin (barbearia)", "casa");
    }

    // ── Grupo cujo nicho NÃO casa com skin nenhuma (dentista) ───────────
    const dialogoSemSkin = await abrirLote("busca-centro", `sem-skin/${sufixo}`);
    if ((await dialogoSemSkin.count()) === 0) {
      problemas.push(`sem-skin/${sufixo}: o diálogo não abriu`);
    } else {
      const skinId = await dialogoSemSkin
        .locator('select[aria-label="Skin (template)"]')
        .inputValue();
      if (skinId !== "barbearia-editorial") {
        problemas.push(`sem-skin/${sufixo}: default mudou de SKINS[0] (achei "${skinId}")`);
      }
      const aviso = dialogoSemSkin.getByText(/Nenhuma skin do registro atende o nicho "dentista"/);
      if ((await aviso.count()) === 0) {
        problemas.push(`sem-skin/${sufixo}: o aviso de "nenhuma skin atende" não apareceu`);
      }
      await capturarDialogo("nicho sem skin (dentista)", "sem-skin");
    }

    await ctx.close();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(
      folha,
      'Diálogo "Gerar demos em lote" — skin default por nicho do grupo',
      "lote",
      [
        { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
        { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
        {
          rotulo: "celular · claro",
          itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")),
        },
        {
          rotulo: "desktop · claro",
          itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")),
        },
      ],
    ),
  );
  await folha.close();

  if (problemas.length > 0) {
    throw new Error(`[lote] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }

  return gerados;
}

/* ── Item: o painel "Automação" em /config (`--so=automacao`) ─────────── */

/** O painel e os dois blocos subordinados que este passo mede. */
const PAINEIS_AUTOMACAO = ["automacao", "automacao-aprovacao", "automacao-operador"];

/** Id do doc de busca da automação para o par — `idBuscaAutomacao` de `lib/automacao/pares.ts`. */
const idBuscaAutomacaoQa = (nicho, regiao) => {
  const norm = (t) => t.trim().toLowerCase().replace(/\s+/g, " ");
  const chave = `${norm(nicho)}|${norm(regiao)}`;
  return `automacao-${crypto.createHash("sha1").update(chave).digest("hex").slice(0, 16)}`;
};

/**
 * URL do print do hero semeado nos leads da fila de aprovação. O host é o
 * do Storage de verdade, mas a IMAGEM é servida pelo próprio laço
 * (`ctx.route`): a miniatura é carregada pelo navegador, então a
 * interceptação alcança — e a imagem servida é um print REAL do hero da
 * demo do lead, tirado no começo do passo, não um retângulo qualquer.
 */
const HERO_QA_URL = "https://storage.googleapis.com/radar-qa/automacao/hero-auto-1.png";

/** O que o passo semeia e desfaz — guardado para devolver o banco como estava. */
let automacaoGuardado = null;

const chaveDaAutomacao = (chave) =>
  chave === "config/automacao" ||
  chave === "filaCandidatos/pool" ||
  chave.startsWith("automacao/") ||
  chave.startsWith("automacaoExecucoes/") ||
  chave.startsWith("leads/auto-") ||
  chave.startsWith("buscas/automacao-") ||
  chave.startsWith("buscas/qa-auto-");

function guardarAutomacao() {
  editarBanco((mapa) => {
    automacaoGuardado = {};
    for (const chave of Object.keys(mapa)) {
      if (chaveDaAutomacao(chave)) automacaoGuardado[chave] = mapa[chave];
    }
  });
}

function restaurarAutomacao() {
  if (!automacaoGuardado) return;
  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) if (chaveDaAutomacao(chave)) delete mapa[chave];
    Object.assign(mapa, automacaoGuardado);
  });
  automacaoGuardado = null;
}

/** Uma demo automática PENDENTE, num lead que está no funil. */
function leadAutomatico(placeId, nome, nicho, skinId, themeId, capturas) {
  return {
    placeId,
    nome,
    status: "novo",
    enriquecido: false,
    telefoneIntl: "+55 44 99154-3803",
    endereco: `Av. Brasil, ${100 + placeId.length} - Zona 1, Maringá - PR, 87013-000, Brasil`,
    busca: { nicho, regiao: "Maringá PR", em: iso(2) },
    horarios: { faixas: [], utcOffsetMinutes: -180, obtidoEm: iso(2) },
    demo: {
      skinId,
      themeId,
      dados: {},
      criadoEm: iso(0.2),
      atualizadoEm: iso(0.2),
      criadoPor: "automacao",
      origem: "automacao",
      aprovacao: "pendente",
      execucaoAutomacao: "qa-exec-ok",
    },
    ...(capturas && { capturas }),
    criadoEm: iso(1),
    atualizadoEm: iso(0.2),
  };
}

const LEADS_AUTOMACAO = () => [
  leadAutomatico("auto-1", "Barbearia Navalha de Ouro", "barbearia", "barbearia-editorial", "tabela", {
    estado: "pronto",
    execucaoId: "cap-1",
    pedidoEm: iso(0.19),
    iniciadoEm: iso(0.19),
    geradoEm: iso(0.18),
    imagens: [{ ancora: "hero", tela: "celular", ordem: 1, url: HERO_QA_URL, largura: 780, altura: 1688 }],
  }),
  // Nome LONGO de propósito: a linha tem de truncar, não empurrar os botões.
  leadAutomatico(
    "auto-2",
    "Barbearia Dom Bigode & Filhos — Unidade Centro Histórico de Maringá",
    "barbearia",
    "barbearia2-sul",
    "lateral",
    { estado: "rodando", execucaoId: "cap-2", pedidoEm: iso(0.01), iniciadoEm: new Date(AGORA.getTime() - 60000).toISOString() },
  ),
  leadAutomatico("auto-3", "Pet Shop Focinho Molhado", "petshop", "petshop-focinho-feliz", "visita", {
    estado: "enfileirado",
    execucaoId: "cap-3",
    pedidoEm: new Date(AGORA.getTime() - 60000).toISOString(),
  }),
  leadAutomatico("auto-4", "Tattoo Sombra Viva", "tatuagem", "tatuagem-editorial", "vitral", {
    estado: "falhou",
    execucaoId: "cap-4",
    pedidoEm: iso(0.19),
    erro: "timeout esperando a seção hero",
  }),
];

/** A execução da noite, nas duas versões que a tela distingue. */
function execucaoQa(estado) {
  const base = {
    id: estado === "falhou" ? "qa-exec-falha" : "qa-exec-ok",
    disparo: "schedule",
    runUrl: "https://github.com/dididiwdmayla/creatingmk1/actions/runs/1",
    iniciadaEm: iso(0.25),
    atualizadaEm: iso(0.2),
    finalizadaEm: iso(0.2),
    alvo: 15,
    falta: 6,
    estoqueAntes: { prontos: 7, aguardandoAprovacao: 2, capturasEmAndamento: 0, total: 9 },
    paresTentados: ["barbearia|maringá pr"],
    falhas: [],
  };
  if (estado === "falhou") {
    return {
      ...base,
      estado: "falhou",
      unidades: [
        { id: "u1", tipo: "demo", leadId: "auto-1", fonte: "existente", estado: "feita", tentativas: 1 },
        { id: "u2", tipo: "busca", estado: "nao_processada", tentativas: 0 },
      ],
      demosCriadas: ["auto-1"],
      buscas: [],
      requisicoesBusca: 0,
      chamadasIA: 2,
      erro: "o laço parou depois de 3 erros seguidos (HTTP 502 em /api/automacao/passo)",
      motivo: "erro: o laço parou depois de 3 erros seguidos (HTTP 502 em /api/automacao/passo)",
    };
  }
  return {
    ...base,
    estado: "concluida",
    estoqueDepois: { prontos: 7, aguardandoAprovacao: 4, capturasEmAndamento: 2, total: 13 },
    unidades: [
      ...["auto-1", "auto-2", "auto-3", "auto-4"].map((leadId, i) => ({
        id: `u${i}`,
        tipo: "demo",
        leadId,
        fonte: i < 2 ? "existente" : "busca",
        estado: "feita",
        tentativas: 1,
      })),
      { id: "u9", tipo: "demo", leadId: "auto-x", fonte: "busca", estado: "falhou", tentativas: 2 },
      { id: "ub", tipo: "busca", estado: "feita", tentativas: 1, novos: 6 },
    ],
    demosCriadas: ["auto-1", "auto-2", "auto-3", "auto-4"],
    buscas: [{ parChave: "barbearia|maringá pr", nicho: "barbearia", regiao: "Maringá PR", buscaId: "b", paginas: 2, novos: 6 }],
    requisicoesBusca: 3,
    chamadasIA: 8,
    falhas: [{ unidadeId: "u9", tipo: "demo", leadId: "auto-x", motivo: "a função morreu no meio 2 vez(es)", em: iso(0.2) }],
    motivo: "teto de requisições de busca da noite",
  };
}

/**
 * Semeia um ESTADO do painel. O pool é APAGADO de propósito: quem o refaz é
 * a própria rota do painel (`lerPool` → `construirPool`), a partir dos leads
 * — é o caminho real do estoque e da fila de aprovação, e não um número
 * escrito à mão no doc.
 */
function semearAutomacao({ ativo, ultima, fila }) {
  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) if (chaveDaAutomacao(chave)) delete mapa[chave];
    mapa["config/automacao"] = { ativo, alvoEstoque: 15, textoIA: true, aprovacaoAutomatica: false, corteLegado: "2026-08-10", tetoBuscasNoite: 6, tetoIANoite: 20 };
    if (fila) for (const l of LEADS_AUTOMACAO()) mapa[`leads/${l.placeId}`] = l;
    if (ultima) {
      const execucao = execucaoQa(ultima);
      mapa[`automacaoExecucoes/${execucao.id}`] = execucao;
      mapa["automacao/ultima"] = { execucaoId: execucao.id, estado: execucao.estado, em: execucao.finalizadaEm };
      mapa["automacao/trava"] = { execucaoId: "", expiraEm: execucao.finalizadaEm, liberadaEm: execucao.finalizadaEm };
    }
    // "O que falta": um nicho sem skin a mais (o "dentista" já vem da
    // semeadura geral) e um par SATURADO — busca do operador + doc da
    // automação com as três últimas noites somando menos de 3 novos.
    mapa["buscas/qa-auto-pilates"] = {
      id: "qa-auto-pilates", nome: "Pilates — Batel", nicho: "Estúdio de Pilates", regiao: "Curitiba PR",
      cor: "#8a5cf6", criadaEm: iso(6), totalCriados: 9, totalExistentes: 2, userId: "admin",
    };
    mapa["buscas/qa-auto-op"] = {
      id: "qa-auto-op", nome: "Barbearias — Maringá", nicho: "barbearia", regiao: "Maringá PR",
      cor: "#c98500", criadaEm: iso(20), totalCriados: 12, totalExistentes: 3, userId: "admin",
    };
    const idPar = idBuscaAutomacaoQa("barbearia", "Maringá PR");
    mapa[`buscas/${idPar}`] = {
      id: idPar, nome: "barbearia — Maringá PR (automação)", nicho: "barbearia", regiao: "Maringá PR",
      cor: "#2f82e0", criadaEm: iso(12), totalCriados: 9, totalExistentes: 20, origem: "automacao", userId: "automacao",
    };
    [1, 0, 1, 7].forEach((novos, i) => {
      mapa[`buscas/${idPar}/execucoes/qa${i}`] = { em: iso(i + 1), novos, existentes: 12 };
    });
  });
}

/** Caixa do painel e slots zerados — o aferidor dos outros passos, no painel novo. */
async function conferirPainelAutomacao(page, onde, largura, problemas) {
  const r = await page.evaluate(() => {
    const secao = document.querySelector('[data-painel="automacao"]');
    if (!secao) return null;
    const caixa = secao.getBoundingClientRect();
    const zeradas = [...secao.querySelectorAll("*")]
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      .filter((el) => el.children.length === 0 && (el.textContent ?? "").trim().length > 0)
      // A forma do resumo que não é a desta largura (`sm:hidden` / `hidden
      // sm:inline`) está escondida DE PROPÓSITO, como um corpo fechado.
      .filter((el) => getComputedStyle(el).display !== "none")
      .map((el) => {
        const b = el.getBoundingClientRect();
        return { w: Math.round(b.width), h: Math.round(b.height), texto: (el.textContent ?? "").trim().slice(0, 30) };
      })
      .filter((s) => s.w <= 0 || s.h <= 0);
    const vazando = [...secao.querySelectorAll("*")]
      .filter((el) => !el.closest('[data-corpo="fechado"]'))
      // Contra a borda do CARTÃO, não só da viewport: o sufixo "páginas"
      // passava do cartão sem sair da tela, e a comparação só com a viewport
      // não via (a captura mostrou).
      .filter((el) => getComputedStyle(el).display !== "none")
      .filter((el) => el.getBoundingClientRect().right > Math.min(window.innerWidth, caixa.right) + 1)
      .map((el) => el.tagName.toLowerCase() + ((el.textContent ?? "").trim().slice(0, 20) ? ` "${(el.textContent ?? "").trim().slice(0, 20)}"` : ""));
    return { direita: Math.round(caixa.right), altura: Math.round(caixa.height), zeradas, vazando: vazando.slice(0, 3) };
  });
  if (!r) {
    problemas.push(`${onde}: painel "automacao" não foi encontrado`);
    return null;
  }
  if (r.direita > largura + 1) problemas.push(`${onde}: painel vaza da viewport (direita=${r.direita}, tela=${largura})`);
  for (const v of r.vazando) problemas.push(`${onde}: ${v} vaza do cartão`);
  for (const s of r.zeradas) problemas.push(`${onde}: slot com caixa zerada ("${s.texto}") ${s.w}×${s.h}`);
  return r;
}

async function medirAutomacao(browser, secret) {
  const gerados = [];
  const problemas = [];
  const itens = [];
  guardarAutomacao();

  // O PRINT DO HERO: o hero de verdade da demo do lead, fotografado no
  // tamanho do celular — é ele que a miniatura da fila mostra.
  semearAutomacao({ ativo: true, ultima: "ok", fila: true });
  let heroPng;
  {
    const ctx = await contextoLogado(browser, { viewport: VIEWPORT_CELULAR, secret });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/demo/auto-1`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    heroPng = await page.screenshot();
    await ctx.close();
  }

  try {
    for (const [viewport, sufixo, tema] of [
      [VIEWPORT_CELULAR, "celular", "escuro"],
      [VIEWPORT_DESKTOP, "desktop", "escuro"],
      [VIEWPORT_CELULAR, "celular-claro", "claro"],
      [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
    ]) {
      definirTemaNoDoc("admin", tema);
      const ctx = await contextoLogado(browser, { viewport, secret, tema });
      await ctx.route(HERO_QA_URL, (rota) => rota.fulfill({ status: 200, contentType: "image/png", body: heroPng }));
      const page = await ctx.newPage();

      const abrir = async (onde, abertos) => {
        definirPaineisAbertosNoDoc("admin", abertos);
        await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
        await assentar(page);
        await exigirLogado(page, `automacao/${onde}`);
        await exigirTema(page, tema, `automacao/${onde}`);
        const secao = page.locator('[data-painel="automacao"]');
        await secao.scrollIntoViewIfNeeded();
        // O bloco "O que falta" busca na PRIMEIRA ABERTURA — espera a lista.
        if (abertos.includes("automacao-operador")) {
          await page.locator('[data-bloco="nichos-sem-skin"]').waitFor({ timeout: 10000 }).catch(() => {});
        }
        await page.waitForTimeout(400);
        return secao;
      };

      const capturar = async (secao, rotulo, arquivo) => {
        const png = path.join(SAIDA, `automacao-${arquivo}-${sufixo}${marca}.png`);
        const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
        await secao.screenshot({ path: png });
        await semNav.evaluate((no) => no.remove());
        itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
      };

      const resumo = async () =>
        page.evaluate(() => {
          const el = document.querySelector('[data-painel="automacao"] h2 button > span:nth-of-type(2)');
          // `innerText`: das duas formas (celular/desktop), só a VISÍVEL.
          return el
            ? { texto: (el.innerText ?? "").trim(), scroll: el.scrollWidth, cliente: el.clientWidth }
            : null;
        });

      // ── FECHADO: o cabeçalho diz o estado numa linha, sem truncar.
      semearAutomacao({ ativo: true, ultima: "ok", fila: true });
      let secao = await abrir(`fechado/${sufixo}`, []);
      const r = await resumo();
      if (!r) problemas.push(`fechado/${sufixo}: linha de resumo ausente`);
      else {
        const esperado = viewport === VIEWPORT_CELULAR
          ? /^ligada · \d+\/15 · 4 a aprovar$/
          : /^ligada · estoque \d+\/15 · 4 aguardando aprovação$/;
        if (!esperado.test(r.texto)) {
          problemas.push(`fechado/${sufixo}: resumo inesperado "${r.texto}"`);
        }
        if (r.scroll > r.cliente + 1) {
          problemas.push(`fechado/${sufixo}: resumo truncado ("${r.texto}": ${r.scroll}px em ${r.cliente}px)`);
        }
      }
      if (await page.locator('[data-painel="automacao"] [data-corpo="aberto"]').count()) {
        problemas.push(`fechado/${sufixo}: o painel nasceu aberto`);
      }
      await capturar(secao, "fechado (ligada, fila cheia)", "fechado");

      // ── DESLIGADA, sem execução nenhuma, fila CHEIA (captura pronta,
      // gerando, enfileirada e falhou).
      semearAutomacao({ ativo: false, ultima: null, fila: true });
      secao = await abrir(`desligada/${sufixo}`, PAINEIS_AUTOMACAO);
      await conferirPainelAutomacao(page, `desligada/${sufixo}`, viewport.width, problemas);
      if ((await page.locator('[data-interruptor="ativo"][aria-pressed="false"]').count()) !== 1) {
        problemas.push(`desligada/${sufixo}: o interruptor da automação não aparece desligado`);
      }
      if ((await page.getByText("Última execução: nenhuma ainda.").count()) === 0) {
        problemas.push(`desligada/${sufixo}: sem execução, a tela não disse "nenhuma ainda"`);
      }
      const linhas = await page.locator('[data-lista="aprovacao"] li').count();
      if (linhas !== 4) problemas.push(`desligada/${sufixo}: esperava 4 itens na fila de aprovação, achei ${linhas}`);
      const hero = await page.evaluate(() => {
        const img = document.querySelector('[data-lead="auto-1"] img');
        return img ? { carregou: img.complete && img.naturalWidth > 0, largura: img.getBoundingClientRect().width } : null;
      });
      if (!hero?.carregou) problemas.push(`desligada/${sufixo}: o print do hero (captura pronta) não carregou`);
      if ((await page.locator('[data-lead="auto-2"]').getByText("print gerando…").count()) === 0) {
        problemas.push(`desligada/${sufixo}: captura rodando não disse "print gerando…"`);
      }
      if ((await page.locator('[data-lead="auto-4"]').getByText("print falhou").count()) === 0) {
        problemas.push(`desligada/${sufixo}: captura que falhou não disse "print falhou"`);
      }
      if ((await page.locator('[data-lead="auto-1"] a', { hasText: "abrir demo" }).getAttribute("href")) !== "/demo/auto-1") {
        problemas.push(`desligada/${sufixo}: o link da demo não aponta para /demo/auto-1`);
      }
      if ((await page.locator('[data-bloco="nichos-sem-skin"]').getByText("Estúdio de Pilates").count()) === 0) {
        problemas.push(`desligada/${sufixo}: "Estúdio de Pilates" não apareceu entre os nichos sem skin`);
      }
      if ((await page.locator('[data-bloco="pares-saturados"]').getByText(/barbearia — Maringá PR/).count()) === 0) {
        problemas.push(`desligada/${sufixo}: o par saturado não apareceu`);
      }
      await capturar(secao, "desligada · fila cheia · o que falta", "desligada");

      // ── LIGADA, última execução CONCLUÍDA.
      semearAutomacao({ ativo: true, ultima: "ok", fila: true });
      secao = await abrir(`ok/${sufixo}`, ["automacao"]);
      await conferirPainelAutomacao(page, `ok/${sufixo}`, viewport.width, problemas);
      const tomOk = await page.locator('[data-bloco="automacao-ultima"]').getAttribute("data-tom");
      if (tomOk !== "ok") problemas.push(`ok/${sufixo}: última execução com tom "${tomOk}", esperava "ok"`);
      if ((await page.getByText("✓ Concluída").count()) === 0) problemas.push(`ok/${sufixo}: selo "Concluída" ausente`);
      if (!(await page.locator('[data-acao="rodar-agora"]').isVisible())) {
        problemas.push(`ok/${sufixo}: o botão "Rodar agora" não está na tela`);
      }
      const molduraOk = await page.locator('[data-bloco="automacao-ultima"]').evaluate((el) => getComputedStyle(el).borderTopColor);
      await capturar(secao, "ligada · última concluída", "ok");

      // ── LIGADA, última execução FALHOU, fila VAZIA. A falha tem de ser
      // inconfundível com o sucesso: moldura de outra cor, selo e texto.
      semearAutomacao({ ativo: true, ultima: "falhou", fila: false });
      secao = await abrir(`falha/${sufixo}`, ["automacao", "automacao-aprovacao"]);
      await conferirPainelAutomacao(page, `falha/${sufixo}`, viewport.width, problemas);
      const ultimaFalha = page.locator('[data-bloco="automacao-ultima"]');
      if ((await ultimaFalha.getAttribute("data-tom")) !== "falha") problemas.push(`falha/${sufixo}: tom não é "falha"`);
      if ((await ultimaFalha.getByText("✕ Falhou").count()) === 0) problemas.push(`falha/${sufixo}: selo "Falhou" ausente`);
      if ((await ultimaFalha.getByText(/3 erros seguidos/).count()) === 0) problemas.push(`falha/${sufixo}: o erro não foi dito`);
      const molduraFalha = await ultimaFalha.evaluate((el) => getComputedStyle(el).borderTopColor);
      if (molduraFalha === molduraOk) {
        problemas.push(`falha/${sufixo}: moldura da falha (${molduraFalha}) igual à do sucesso — confundível`);
      }
      if ((await page.locator('[data-vazio="aprovacao"]').count()) === 0) {
        problemas.push(`falha/${sufixo}: fila vazia sem a linha "Nenhuma demo automática…"`);
      }
      const rFalha = await resumo();
      if (!rFalha?.texto.endsWith("última falhou")) {
        problemas.push(`falha/${sufixo}: o cabeçalho não diz que a última falhou ("${rFalha?.texto}")`);
      }
      if (rFalha && rFalha.scroll > rFalha.cliente + 1) {
        problemas.push(`falha/${sufixo}: resumo truncado ("${rFalha.texto}": ${rFalha.scroll}px em ${rFalha.cliente}px)`);
      }
      await capturar(secao, "ligada · última FALHOU · fila vazia", "falha");

      await ctx.close();
    }
  } finally {
    restaurarAutomacao();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Painel "Automação" (/config)', "automacao", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();
  gerados.push(...itens.map((i) => i.png));

  if (problemas.length > 0) {
    throw new Error(`[automacao] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log(
    "[automacao] ok — fechado, desligada, concluída e FALHA; fila cheia (pronta/gerando/enfileirada/falhou) e vazia; o que falta.",
  );
  return gerados;
}

/* ── Item: EXPIRAÇÃO das demos automáticas (`--so=expiracao`) ─────────── */

/**
 * O horário agendado da execução — `AGENDA_UTC` de `lib/automacao/
 * painelTipos.ts` (o script não compila TS). As fixtures são datadas a
 * partir da PRÓXIMA varredura, que é o instante pelo qual o painel conta:
 * uma fixture relativa a "agora" mudaria de lado com a hora da rodada.
 */
function proximaVarreduraQa(agoraMs) {
  const a = new Date(agoraMs);
  const hoje = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate(), 6, 30);
  return hoje > agoraMs ? hoje : hoje + 86400000;
}

let expiracaoGuardado = null;
const chaveDaExpiracao = (chave) =>
  chaveDaAutomacao(chave) ||
  chave === "config/fila" ||
  chave.startsWith("leads/exp-") ||
  chave.startsWith("filaEnvios/exp-");

function guardarExpiracao() {
  editarBanco((mapa) => {
    expiracaoGuardado = {};
    for (const chave of Object.keys(mapa)) if (chaveDaExpiracao(chave)) expiracaoGuardado[chave] = mapa[chave];
  });
}

function restaurarExpiracao() {
  if (!expiracaoGuardado) return;
  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) if (chaveDaExpiracao(chave)) delete mapa[chave];
    Object.assign(mapa, expiracaoGuardado);
  });
  expiracaoGuardado = null;
}

/** A demo como a automação a grava (as três marcas da origem), criada `horas` antes da próxima varredura. */
function demoAutoQa(horas, proxima, extra = {}) {
  const criadoEm = new Date(proxima - horas * 3600000).toISOString();
  return {
    skinId: "barbearia-editorial",
    themeId: "tabela",
    dados: {},
    criadoEm,
    atualizadoEm: criadoEm,
    criadoPor: "automacao",
    origem: "automacao",
    aprovacao: "aprovada",
    aprovacaoEm: criadoEm,
    execucaoAutomacao: "qa-exec-exp",
    envios: [
      { token: "qa-link", geradoEm: criadoEm, canal: "link" },
      { token: "qa-wa", geradoEm: criadoEm, canal: "whatsapp" },
    ],
    ...extra,
  };
}

function leadExpQa(placeId, nome, demo, extra = {}) {
  return {
    placeId,
    nome,
    status: "novo",
    enriquecido: false,
    telefoneIntl: "+55 44 99154-3803",
    endereco: "Av. Brasil, 200 - Zona 1, Maringá - PR, 87013-000, Brasil",
    busca: { nicho: "barbearia", regiao: "Maringá PR", em: iso(10) },
    horarios: { faixas: [], utcOffsetMinutes: -180, obtidoEm: iso(10) },
    ...(demo && { demo }),
    criadoEm: iso(10),
    atualizadoEm: iso(3),
    ...extra,
  };
}

/** A varredura que a "última execução" mostra, nos três estados. */
const VARREDURA_QA = {
  cheio: { prazoHoras: 72, candidatas: 4, apagadas: 3, puladas: 1, porMotivo: { filaEnvios: 1 }, restantes: 0, storageFalhou: 0, storageConcluido: 0, apagados: ["x1", "x2", "x3"] },
  vazio: { prazoHoras: 72, candidatas: 0, apagadas: 0, puladas: 0, porMotivo: {}, restantes: 0, storageFalhou: 0, storageConcluido: 0, apagados: [] },
  pausada: { prazoHoras: 72, naoRodou: "fila de envio pausada (sem chance de mandar, nada vence)", candidatas: 0, apagadas: 0, puladas: 0, porMotivo: {}, restantes: 0, storageFalhou: 0, storageConcluido: 0, apagados: [] },
};

/**
 * CHEIO: três demos vencem até a próxima varredura (80h, 90h e 75h), uma
 * não (60h), e três estão protegidas (contactado, manual de 200h, reserva
 * na fila) — o painel tem de dizer 3. Estoque alvo 15 contra a meta 10 da
 * fila: o aviso aparece. VAZIO: só a de 60h e a contactada, alvo 8 (sem
 * aviso). PAUSADA: o cheio com a fila pausada. Em todos, o lead da demo
 * APAGADA (como a varredura o deixa) para a página neutra.
 */
function semearExpiracao(estado) {
  const proxima = proximaVarreduraQa(Date.now());
  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) if (chaveDaExpiracao(chave)) delete mapa[chave];
    mapa["config/automacao"] = {
      ativo: true, alvoEstoque: estado === "vazio" ? 8 : 15, textoIA: true, aprovacaoAutomatica: false,
      corteLegado: "2026-08-10", tetoBuscasNoite: 6, tetoIANoite: 20, expiracaoDemoHoras: 72,
    };
    mapa["config/fila"] = { ...(expiracaoGuardado?.["config/fila"] ?? {}), ativo: estado !== "pausada", metaDiaria: 10 };
    if (estado !== "vazio") {
      mapa["leads/exp-1"] = leadExpQa("exp-1", "Barbearia Navalha Velha", demoAutoQa(80, proxima));
      mapa["leads/exp-2"] = leadExpQa("exp-2", "Barbearia do Porto", demoAutoQa(90, proxima));
      mapa["leads/exp-3"] = leadExpQa("exp-3", "Barbearia Três Irmãos", demoAutoQa(75, proxima, { aprovacao: "pendente" }));
      mapa["leads/exp-6"] = leadExpQa("exp-6", "Barbearia Manual", demoAutoQa(200, proxima, { origem: undefined, criadoPor: "admin", execucaoAutomacao: undefined }));
      mapa["leads/exp-7"] = leadExpQa("exp-7", "Barbearia Reservada", demoAutoQa(80, proxima));
      mapa["filaEnvios/exp-7"] = {
        leadId: "exp-7", estado: "reservado", claimId: "qa-claim", reservadoEm: iso(1),
        expiraEm: new Date(AGORA.getTime() - 86400000 + 300000).toISOString(), reservas: 1,
        dispositivo: "android", tentativas: 0, ultimoErro: null, enviadoEm: null,
      };
    }
    mapa["leads/exp-4"] = leadExpQa("exp-4", "Barbearia Recente", demoAutoQa(60, proxima));
    mapa["leads/exp-5"] = leadExpQa("exp-5", "Barbearia Contactada", demoAutoQa(100, proxima), { status: "contactado" });
    // A demo APAGADA: sem `demo`, sem `capturas`, com a marca — como a varredura deixa.
    mapa["leads/exp-apagada"] = leadExpQa("exp-apagada", "Barbearia Que Venceu", undefined, {
      automacaoExpirada: { em: iso(0.1), demoCriadaEm: iso(3.4), skinId: "barbearia-editorial", aprovacao: "aprovada", execucaoId: "qa-exec-exp" },
    });
    const execucao = { ...execucaoQa("ok"), id: "qa-exec-exp", varredura: VARREDURA_QA[estado] };
    mapa[`automacaoExecucoes/${execucao.id}`] = execucao;
    mapa["automacao/ultima"] = { execucaoId: execucao.id, estado: execucao.estado, em: execucao.finalizadaEm };
    mapa["automacao/trava"] = { execucaoId: "", expiraEm: execucao.finalizadaEm, liberadaEm: execucao.finalizadaEm };
  });
}

/** Luminância relativa e contraste WCAG de "rgb(r, g, b)". */
function luminanciaQa(cor) {
  const [r, g, b] = (cor.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrasteQa(a, b) {
  const [l1, l2] = [luminanciaQa(a), luminanciaQa(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

async function medirExpiracao(browser, secret) {
  if (!process.env.RADAR_DEVICE_KEY || !process.env.RADAR_DEVICE_USER_ID) {
    throw new Error(
      "[expiracao] rode com RADAR_DEVICE_KEY e RADAR_DEVICE_USER_ID no ambiente — sem elas a fila está bloqueada e a varredura não rodaria (o estado CHEIO não existe)",
    );
  }
  const gerados = [];
  const problemas = [];
  const itensPainel = [];
  const itensPagina = [];
  const alturas = {};
  guardarExpiracao();

  try {
    for (const [viewport, sufixo, tema] of [
      [VIEWPORT_CELULAR, "celular", "escuro"],
      [VIEWPORT_DESKTOP, "desktop", "escuro"],
      [VIEWPORT_CELULAR, "celular-claro", "claro"],
      [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
    ]) {
      definirTemaNoDoc("admin", tema);
      // No fuso de quem opera: a próxima varredura (06:30 UTC) aparece como 03:30.
      const ctx = await contextoLogado(browser, { viewport, secret, tema, timezoneId: "America/Sao_Paulo" });
      const page = await ctx.newPage();
      const bloco = page.locator('[data-bloco="automacao-expiracao"]');
      const contagem = page.locator('[data-expiracao="contagem"]');
      const aviso = page.locator('[data-aviso="estoque-excede-fila"]');

      const abrir = async (estado) => {
        semearExpiracao(estado);
        definirPaineisAbertosNoDoc("admin", ["automacao"]);
        await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
        await assentar(page);
        await exigirLogado(page, `expiracao/${estado}/${sufixo}`);
        await exigirTema(page, tema, `expiracao/${estado}/${sufixo}`);
        await bloco.scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
      };

      const capturar = async (rotulo, arquivo) => {
        const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
        const pngBloco = path.join(SAIDA, `expiracao-${arquivo}-${sufixo}${marca}.png`);
        // O bloco e a última execução (onde a varredura aparece), juntos.
        const caixaBloco = await bloco.boundingBox();
        const caixaUltima = await page.locator('[data-bloco="automacao-ultima"]').boundingBox();
        await page.screenshot({
          path: pngBloco,
          fullPage: true,
          clip: {
            x: Math.max(caixaBloco.x - 12, 0),
            y: caixaBloco.y + (await page.evaluate(() => window.scrollY)) - 8,
            width: Math.min(caixaBloco.width + 24, viewport.width),
            height: caixaUltima.y + caixaUltima.height - caixaBloco.y + 16,
          },
        });
        await semNav.evaluate((no) => no.remove());
        itensPainel.push({ rotulo: `${rotulo} · ${sufixo}`, png: pngBloco });
      };

      const textoContagem = async () => ((await contagem.innerText()) ?? "").trim();

      // ── CHEIO.
      await abrir("cheio");
      await conferirPainelAutomacao(page, `cheio/${sufixo}`, viewport.width, problemas);
      const tc = await textoContagem();
      if (!/^3 demos automáticas não enviadas serão apagadas na próxima varredura \(.+\)\.$/.test(tc)) {
        problemas.push(`cheio/${sufixo}: contagem inesperada "${tc}"`);
      }
      if ((await contagem.getAttribute("data-tom")) !== "apaga") problemas.push(`cheio/${sufixo}: contagem sem o tom "apaga"`);
      if (!(await aviso.isVisible())) problemas.push(`cheio/${sufixo}: o aviso do estoque maior que a fila não apareceu`);
      else {
        const ta = await aviso.innerText();
        if (!ta.includes("(15)") || !ta.includes("meta 10")) problemas.push(`cheio/${sufixo}: aviso sem os números ("${ta}")`);
        const corAviso = await aviso.evaluate((el) => getComputedStyle(el).color);
        const corContagem = await contagem.evaluate((el) => getComputedStyle(el).color);
        if (corAviso === corContagem) problemas.push(`cheio/${sufixo}: aviso na mesma cor da contagem — não se destaca`);
      }
      const prazoInput = bloco.locator("input[type=number]");
      if ((await prazoInput.inputValue()) !== "72") problemas.push(`cheio/${sufixo}: prazo não mostra 72`);
      if ((await prazoInput.getAttribute("min")) !== "24") problemas.push(`cheio/${sufixo}: prazo sem o mínimo 24`);
      const explicacao = await bloco.innerText();
      if (!explicacao.includes("primeira varredura depois de 72h") || !explicacao.includes("entre 72h e 96h")) {
        problemas.push(`cheio/${sufixo}: a tela não diz que o prazo efetivo depende da varredura diária`);
      }
      // A hora do texto e a da contagem saem do MESMO instante agendado.
      if (!explicacao.includes("execução das 03:30") || !tc.includes(", 03:30)")) {
        problemas.push(`cheio/${sufixo}: a hora da varredura não é 03:30 no fuso do operador nos dois lugares`);
      }
      // O espaço depois da hora: o build o comia quando a frase era texto JSX.
      if (!explicacao.includes('03:30 (ou no "Rodar agora")')) {
        problemas.push(`cheio/${sufixo}: a frase do agendamento saiu colada ("03:30(ou")`);
      }
      const varr = await page.locator('[data-ultima="varredura"]').innerText().catch(() => "");
      if (!varr.includes("3 demos apagadas · 1 pulada")) problemas.push(`cheio/${sufixo}: última execução sem a varredura ("${varr}")`);
      alturas[`cheio-${sufixo}`] = Math.round((await bloco.boundingBox()).height);
      await capturar("CHEIO (3 a apagar + aviso)", "cheio");

      // O PRAZO editado ao vivo: 85h deixa só a de 90h; "7" é recusado na tela.
      await prazoInput.fill("85");
      await prazoInput.press("Tab");
      await page.waitForResponse((r) => r.url().endsWith("/api/config/automacao") && r.request().method() === "PUT").catch(() => {});
      await page.waitForTimeout(400);
      const tc85 = await textoContagem();
      if (!/^1 demo automática não enviada será apagada na próxima varredura/.test(tc85)) {
        problemas.push(`cheio/${sufixo}: com 85h a contagem não acompanhou ("${tc85}")`);
      }
      await prazoInput.fill("7");
      await prazoInput.press("Tab");
      await page.waitForTimeout(400);
      if ((await prazoInput.inputValue()) !== "85") problemas.push(`cheio/${sufixo}: "7" (abaixo do mínimo) não foi revertido`);

      // ── VAZIO.
      await abrir("vazio");
      await conferirPainelAutomacao(page, `vazio/${sufixo}`, viewport.width, problemas);
      const tv = await textoContagem();
      if (!/^Nenhuma demo será apagada na próxima varredura \(.+\)\.$/.test(tv)) problemas.push(`vazio/${sufixo}: contagem inesperada "${tv}"`);
      if (await aviso.count()) problemas.push(`vazio/${sufixo}: o aviso apareceu com alvo 8 e meta 10`);
      const varrV = await page.locator('[data-ultima="varredura"]').innerText().catch(() => "");
      if (!varrV.includes("0 demos apagadas · 0 puladas")) problemas.push(`vazio/${sufixo}: última execução sem a varredura vazia ("${varrV}")`);
      alturas[`vazio-${sufixo}`] = Math.round((await bloco.boundingBox()).height);
      await capturar("VAZIO (nada a apagar, sem aviso)", "vazio");

      // ── FILA PAUSADA.
      await abrir("pausada");
      await conferirPainelAutomacao(page, `pausada/${sufixo}`, viewport.width, problemas);
      const tp = await textoContagem();
      if (!tp.includes("não apaga nada: fila de envio pausada") || !tp.includes("3 demos já estariam vencidas")) {
        problemas.push(`pausada/${sufixo}: contagem inesperada "${tp}"`);
      }
      const varrP = await page.locator('[data-ultima="varredura"]').innerText().catch(() => "");
      if (!varrP.includes("não rodou — fila de envio pausada")) problemas.push(`pausada/${sufixo}: última execução não diz que não rodou ("${varrP}")`);
      await capturar("FILA PAUSADA (não apaga)", "pausada");

      await ctx.close();
    }

    // ── A PÁGINA NEUTRA da demo apagada: pública, sem sessão nenhuma.
    semearExpiracao("vazio");
    for (const [viewport, rotuloTela] of [
      [VIEWPORT_CELULAR, "celular"],
      [VIEWPORT_DESKTOP, "desktop"],
    ]) {
      for (const esquema of ["dark", "light"]) {
        const ctx = await browser.newContext({
          viewport,
          colorScheme: esquema,
          ...(viewport === VIEWPORT_CELULAR && { deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
        });
        const page = await ctx.newPage();
        const onde = `pagina/${rotuloTela}/${esquema}`;
        const resp = await page.goto(`${BASE}/demo/exp-apagada?t=qa-link`, { waitUntil: "networkidle" });
        if (resp?.status() !== 200) problemas.push(`${onde}: status ${resp?.status()}, esperava 200`);
        const r = await page.evaluate(() => {
          const main = document.querySelector('[data-demo="indisponivel"]');
          const h1 = main?.querySelector("h1");
          const p = main?.querySelector("p");
          const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
          const temas = [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.getAttribute("media") ?? "");
          const caixaH1 = h1?.getBoundingClientRect();
          return {
            existe: Boolean(main),
            titulo: h1?.textContent ?? "",
            texto: p?.textContent ?? "",
            fundoMain: main ? getComputedStyle(main).backgroundColor : "",
            fundoBody: getComputedStyle(document.body).backgroundColor,
            corH1: h1 ? getComputedStyle(h1).color : "",
            corP: p ? getComputedStyle(p).color : "",
            robots,
            temas,
            cromo: document.querySelectorAll("nav, header").length,
            rolagemX: document.documentElement.scrollWidth - window.innerWidth,
            h1Topo: caixaH1?.top ?? -1,
            h1Base: caixaH1?.bottom ?? -1,
            altura: window.innerHeight,
            corpo: document.body.innerText,
          };
        });
        if (!r.existe) problemas.push(`${onde}: página neutra não renderizou`);
        if (r.titulo !== "Esta demonstração não está mais disponível.") problemas.push(`${onde}: título "${r.titulo}"`);
        if (r.corpo.includes("Barbearia Que Venceu")) problemas.push(`${onde}: o nome do negócio apareceu na página neutra`);
        if (!r.robots.includes("noindex")) problemas.push(`${onde}: sem noindex ("${r.robots}")`);
        if (!(r.temas.includes("(prefers-color-scheme: light)") && r.temas.includes("(prefers-color-scheme: dark)"))) {
          problemas.push(`${onde}: theme-color sem os dois esquemas (${r.temas.join(", ")})`);
        }
        if (r.cromo > 0) problemas.push(`${onde}: cromo da plataforma (nav/header) na página pública`);
        if (r.rolagemX > 0) problemas.push(`${onde}: rolagem horizontal de ${r.rolagemX}px`);
        if (r.fundoBody !== r.fundoMain) problemas.push(`${onde}: fundo do body (${r.fundoBody}) diferente do da página (${r.fundoMain})`);
        const lum = luminanciaQa(r.fundoMain);
        if (esquema === "dark" ? lum > 0.05 : lum < 0.8) problemas.push(`${onde}: fundo ${r.fundoMain} não é ${esquema}`);
        const cTitulo = contrasteQa(r.corH1, r.fundoMain);
        const cTexto = contrasteQa(r.corP, r.fundoMain);
        if (cTitulo < 7) problemas.push(`${onde}: contraste do título ${cTitulo.toFixed(1)} < 7`);
        if (cTexto < 4.5) problemas.push(`${onde}: contraste do texto ${cTexto.toFixed(1)} < 4.5`);
        if (r.h1Topo < 0 || r.h1Base > r.altura) problemas.push(`${onde}: título fora da tela`);
        console.log(`[expiracao] ${onde}: 200, fundo ${r.fundoMain}, contraste título ${cTitulo.toFixed(1)} / texto ${cTexto.toFixed(1)}`);
        const png = path.join(SAIDA, `expiracao-pagina-${rotuloTela}-${esquema === "dark" ? "escuro" : "claro"}${marca}.png`);
        await page.screenshot({ path: png });
        itensPagina.push({ rotulo: `${rotuloTela} · ${esquema === "dark" ? "escuro" : "claro"}`, png });
        await ctx.close();
      }
    }
    {
      const ctx = await browser.newContext({ viewport: VIEWPORT_DESKTOP });
      const page = await ctx.newPage();
      const resp = await page.goto(`${BASE}/demo/exp-nao-existe`);
      if (resp?.status() !== 404) problemas.push(`pagina: lead inexistente deu ${resp?.status()}, esperava 404`);
      await ctx.close();
    }
  } finally {
    restaurarExpiracao();
  }

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Expiração — bloco do painel "Automação"', "expiracao-painel", [
      { rotulo: "celular · escuro", itens: itensPainel.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itensPainel.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itensPainel.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itensPainel.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  gerados.push(
    await folhaDeContato(folha, "Expiração — página neutra de /demo/{id} (demo apagada)", "expiracao-pagina", [
      { rotulo: "celular", itens: itensPagina.filter((i) => i.rotulo.startsWith("celular")) },
      { rotulo: "desktop", itens: itensPagina.filter((i) => i.rotulo.startsWith("desktop")) },
    ]),
  );
  await folha.close();
  gerados.push(...itensPainel.map((i) => i.png), ...itensPagina.map((i) => i.png));

  console.log(`[expiracao] altura do bloco (px): ${JSON.stringify(alturas)}`);
  if (problemas.length > 0) {
    throw new Error(`[expiracao] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[expiracao] ok — cheio (contagem, aviso, prazo ao vivo), vazio, fila pausada; página neutra 200 nos dois esquemas; inexistente 404.");
  return gerados;
}

/* ── main ────────────────────────────────────────────────────────────── */

/* ── Item: a AGENDA da fila (`--so=agenda`) ─────────────────────────── */

/**
 * A AGENDA — o primeiro bloco do painel "Fila de envio" (ver
 * `lib/fila/agenda.ts`): quem sai, a partir de quando e por quê; quem vai
 * ser barrado; quem perde a demo antes da vez; o que não coube.
 *
 * As fixtures são DATADAS A PARTIR DO INSTANTE DA RODADA, e não de hora
 * fixa: a agenda é feita de horários, e uma fixture de hora fixa mudaria de
 * lado sozinha conforme a hora em que o laço roda. Cada janela que abre
 * "depois" é UMA faixa de funcionamento, num dia da semana só, começando no
 * instante calculado (`faixaUnica`) — antes dele o lead está fechado, em
 * qualquer hora de rodada. A família `petshop` é "bom" o dia inteiro (ver
 * `janelasContato` em semear), então quem decide a hora é o funcionamento.
 * O dia operacional vira 12h depois da rodada (`inicioDiaOperacionalHora`
 * calculado), para a sequência de hoje nunca atravessar a virada.
 *
 * A sequência CHEIA (meta 7, teto 3/h, intervalo 10 min, alvo 9):
 *   manual (agora) · A +10 · B +20 · C +60 (teto) · D +70 ·
 *   W +90 ("abre às", SP) · L +150 ("abre às … (hora dele)", Lisboa) ·
 *   [meta 7] · N na virada ("meta de 7 batida · dia novo") · O +10 · P fora.
 * FIM DE SEMANA: quatro que só abrem 3h depois do fim de AMANHÃ — a agenda
 * lista os quatro com horário e diz até que dia vai ("até o fim de segunda").
 * COM BARRADOS: a mesma, mais G (o mais antigo, frase do grupo com
 * `{link}`) e V (demo automática que a próxima varredura apaga antes da vez
 * dele) — e as NOVE linhas continuam as mesmas: não ocupam vaga. PAUSADA:
 * a de barrados com a fila pausada. VAZIA: nenhum candidato.
 *
 * Rodar com `RADAR_DEVICE_KEY` e `RADAR_DEVICE_USER_ID` no ambiente — sem
 * elas a fila está bloqueada (saúde) e a agenda leva o aviso vermelho em
 * todo estado — e com `APP_PUBLIC_URL`: a mensagem global semeada usa
 * `{demo}`, e sem a origem pública a guarda de marcadores barra TODO lead
 * (a primeira rodada mostrou isso: "Vão ser barrados (10)", sequência vazia
 * — o comportamento certo da fila, e o motivo de a variável ser exigida).
 */
const PAINEIS_AGENDA = ["fila-envio"];

/** O fuso de São Paulo (fixo, -180) e a faixa única que abre em `inicioMs`. */
function faixaUnica(offsetMin, inicioMs, duracaoMin) {
  const local = (ms) => new Date(ms + offsetMin * 60000);
  const a = local(inicioMs);
  const f = local(inicioMs + duracaoMin * 60000);
  return {
    diaAbre: a.getUTCDay(),
    horaAbre: a.getUTCHours(),
    minAbre: a.getUTCMinutes(),
    diaFecha: f.getUTCDay(),
    horaFecha: f.getUTCHours(),
    minFecha: f.getUTCMinutes(),
  };
}

/** Aberto o dia inteiro, nos 7 dias. */
const FAIXAS_24H = Array.from({ length: 7 }, (_, dia) => ({
  diaAbre: dia,
  horaAbre: 0,
  minAbre: 0,
  diaFecha: dia,
  horaFecha: 23,
  minFecha: 59,
}));

const HORA_SP_QA = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function semearAgenda(estado) {
  const agora = Date.now();
  const minuto = (ms) => Math.ceil(ms / 60000) * 60000;
  const W_ABRE = minuto(agora + 90 * 60000);
  const L_ABRE = minuto(agora + 150 * 60000);
  const horaSp = Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", hour: "2-digit", hourCycle: "h23" }).format(agora),
  );
  const inicioDia = (horaSp + 12) % 24;
  // A virada do dia operacional: a próxima vez que São Paulo marca `inicioDia`:00.
  const viradaMs = (() => {
    for (let t = minuto(agora); ; t += 60000) {
      const partes = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(t);
      if (partes === `${String(inicioDia).padStart(2, "0")}:00` && t > agora) return t;
    }
  })();
  const proxima = proximaVarreduraQa(agora);
  // O FIM DE SEMANA, generalizado para qualquer hora de rodada: nada sai
  // hoje nem amanhã (operacionais), e tudo abre 3h depois do fim de
  // amanhã — como sábado à tarde com tudo abrindo segunda. A agenda tem de
  // ir até o fim DAQUELE dia, não parar vazia no fim de amanhã.
  const DIA = 24 * 3600000;
  const fimDeAmanha = viradaMs + DIA;
  const fdsAbre = minuto(fimDeAmanha + 3 * 3600000);
  // O nome do dia operacional que começa no instante (a chave dele é a data
  // de São Paulo da virada que o abre).
  const nomeDoDia = (ms) =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long" }).format(ms).split("-")[0];
  // Os de AMANHÃ abrem na virada — ou, se ela vier antes, 2h depois da
  // próxima varredura: a vez de V (que abre 1h depois dela) tem de cair
  // DENTRO das 9 linhas, senão ele nunca chega à vez e vira só "fora".
  const amanhaAbre = Math.max(viradaMs, proxima + 2 * 3600000);
  const capturaPronta = {
    estado: "pronto",
    execucaoId: "exec-qa-agenda",
    pedidoEm: iso(2),
    imagens: [{ ancora: "hero", tela: "celular", ordem: 1, url: "/qa.png", largura: 390, altura: 844 }],
  };
  const lead = (placeId, nome, criadoDiasAtras, faixas, extra = {}) => ({
    placeId,
    nome,
    endereco: "Av. Ipiranga, 500 - Azenha, Porto Alegre - RS, 90160-091, Brasil",
    status: "novo",
    busca: { nicho: "petshop", regiao: "Porto Alegre RS", em: iso(criadoDiasAtras) },
    temTelefone: true,
    telefoneIntl: "5551966660000",
    temSite: false,
    siteProprio: false,
    demo: { skinId: "barbearia-editorial", themeId: "cadeira", dados: {}, criadoEm: iso(criadoDiasAtras) },
    capturas: capturaPronta,
    criadoEm: iso(criadoDiasAtras),
    atualizadoEm: iso(1),
    enriquecido: true,
    horarios: { faixas, utcOffsetMinutes: -180, obtidoEm: iso(1) },
    ...extra,
  });

  const cheia = [
    lead("agenda-m", "Mundo Animal Petrópolis", 0.5, FAIXAS_24H, { filaManual: true }),
    lead("agenda-a", "Pet Center Ipiranga", 9, FAIXAS_24H),
    lead("agenda-b", "Banho & Tosa Menino Deus", 8, FAIXAS_24H),
    lead("agenda-c", "Clínica Veterinária Tristeza", 7, FAIXAS_24H),
    lead("agenda-d", "Pet Shop Bom Fim", 6, FAIXAS_24H),
    lead("agenda-w", "Agropet Cavalhada", 5, [faixaUnica(-180, W_ABRE, 360)]),
    lead("agenda-l", "Pet Boutique Chiado — Cães & Gatos de Raça", 4, [faixaUnica(60, L_ABRE, 360)], {
      endereco: "Rua Garrett 50, 1200-204 Lisboa, Portugal",
      horarios: { faixas: [faixaUnica(60, L_ABRE, 360)], utcOffsetMinutes: 60, obtidoEm: iso(1) },
    }),
    // Os três de AMANHÃ: abrem em `amanhaAbre` (12h de faixa), com a meta já zerada.
    ...[
      ["agenda-n", "Casa do Pet Moinhos", 2],
      ["agenda-o", "Aquário Floresta", 1.5],
      ["agenda-p", "Ração & Cia Partenon", 1],
    ].map(([id, nome, dias]) => lead(id, nome, dias, [faixaUnica(-180, amanhaAbre, 720)])),
  ];
  const fimDeSemana = [
    ["agenda-s1", "Pet Feliz Cristal", 4],
    ["agenda-s2", "Bicho Bom Camaquã", 3],
    ["agenda-s3", "Toca do Pet Ipanema", 2],
    ["agenda-s4", "Pet & Cia Belém Novo", 1],
  ].map(([id, nome, dias]) => lead(id, nome, dias, [faixaUnica(-180, fdsAbre, 360)]));
  const barrados = [
    // O mais antigo: sem as frases, a mensagem é a do GRUPO, com o marcador errado.
    lead("agenda-g", "Petshop Glória (frase com {link})", 10, FAIXAS_24H, { buscaId: ["busca-agenda-erro"] }),
    // Demo automática que vence 1h antes da próxima varredura, e abre 1h
    // depois dela — antes dos de amanhã, e mais antiga que eles.
    lead("agenda-v", "Pet Vila Assunção", 3, [faixaUnica(-180, proxima + 3600000, 720)], {
      demo: demoAutoQa(73, proxima),
    }),
  ];

  editarBanco((mapa) => {
    for (const chave of Object.keys(mapa)) {
      if (
        chave.startsWith("leads/fila") ||
        chave.startsWith("leads/agenda-") ||
        chave.startsWith("filaContadores/") ||
        chave === "filaCandidatos/pool"
      ) {
        delete mapa[chave];
      }
    }
    mapa["config/fila"] = {
      ...mapa["config/fila"],
      ativo: estado !== "pausada",
      metaDiaria: 7,
      tetoPorHora: 3,
      intervaloMinimoSegundos: 600,
      exigirJanelaBoa: true,
      nichosPermitidos: ["petshop"],
      inicioDiaOperacionalHora: inicioDia,
    };
    mapa["config/automacao"] = {
      ...mapa["config/automacao"],
      ativo: true,
      alvoEstoque: 9,
      expiracaoDemoHoras: 72,
      corteLegado: "2026-08-10",
    };
    mapa["buscas/busca-agenda-erro"] = {
      id: "busca-agenda-erro",
      nome: "Petshops — Glória",
      nicho: "petshop",
      regiao: "Porto Alegre RS",
      criadaEm: iso(20),
      cor: "#2f82e0",
      mensagemPadrao: "Oi {nome}! Fiz uma demo do site de vocês: {link}",
    };
    if (estado === "vazia") return;
    if (estado === "fimdesemana") {
      for (const l of fimDeSemana) mapa[`leads/${l.placeId}`] = l;
      return;
    }
    for (const l of [...cheia, ...(estado === "cheia" ? [] : barrados)]) mapa[`leads/${l.placeId}`] = l;
  });

  return {
    ordem: [
      "Mundo Animal Petrópolis",
      "Pet Center Ipiranga",
      "Banho & Tosa Menino Deus",
      "Clínica Veterinária Tristeza",
      "Pet Shop Bom Fim",
      "Agropet Cavalhada",
      "Pet Boutique Chiado — Cães & Gatos de Raça",
      "Casa do Pet Moinhos",
      "Aquário Floresta",
    ],
    horaW: HORA_SP_QA.format(W_ABRE),
    horaL: HORA_SP_QA.format(L_ABRE),
    horaLisboa: new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(L_ABRE + 60 * 60000),
    // A linha de N: abrindo NA virada, o último portão é a meta; abrindo
    // depois, é a janela — com a meta dita antes.
    textoMeta:
      amanhaAbre === viradaMs
        ? "meta de 7 batida · dia novo"
        : `meta de 7 batida · abre às ${HORA_SP_QA.format(amanhaAbre)}`,
    // Até onde a agenda vai. Com alguém saindo hoje: o fim de amanhã. Sem
    // ninguém: o teto, o sétimo dia (hoje e os seis seguintes) — o que
    // começa na virada de daqui a cinco dias. No fim de semana: o dia em
    // que o primeiro sai.
    horizonteCheia: "até o fim de amanhã",
    horizonteVazia: `até o fim de ${nomeDoDia(viradaMs + 5 * DIA)}`,
    fds: {
      ordem: ["Pet Feliz Cristal", "Bicho Bom Camaquã", "Toca do Pet Ipanema", "Pet & Cia Belém Novo"],
      hora: HORA_SP_QA.format(fdsAbre),
      horizonte: `até o fim de ${nomeDoDia(fimDeAmanha)}`,
    },
  };
}

async function medirAgenda(browser, secret) {
  if (
    !process.env.RADAR_DEVICE_KEY?.trim() ||
    !process.env.RADAR_DEVICE_USER_ID?.trim() ||
    !process.env.APP_PUBLIC_URL?.trim()
  ) {
    throw new Error(
      "[agenda] rodar com RADAR_DEVICE_KEY, RADAR_DEVICE_USER_ID e APP_PUBLIC_URL no ambiente (ver o comentário do passo)",
    );
  }
  const gerados = [];
  const problemas = [];
  const itens = [];

  for (const [viewport, sufixo, tema] of [
    [VIEWPORT_CELULAR, "celular", "escuro"],
    [VIEWPORT_DESKTOP, "desktop", "escuro"],
    [VIEWPORT_CELULAR, "celular-claro", "claro"],
    [VIEWPORT_DESKTOP, "desktop-claro", "claro"],
  ]) {
    const ctx = await contextoLogado(browser, { viewport, secret, tema });
    const page = await ctx.newPage();

    const abrir = async (estado) => {
      definirTemaNoDoc("admin", tema);
      definirPaineisAbertosNoDoc("admin", PAINEIS_AGENDA);
      const esperado = semearAgenda(estado);
      await page.goto(`${BASE}/config`, { waitUntil: "domcontentloaded" });
      await assentar(page);
      await exigirLogado(page, `agenda/${estado}/${sufixo}`);
      await page.locator('[data-bloco="agenda"]').scrollIntoViewIfNeeded();
      await page.waitForFunction(
        () => !document.querySelector('[data-bloco="agenda"] .animate-pulse'),
        null,
        { timeout: 20000 },
      );
      await page.waitForTimeout(300);
      return esperado;
    };

    const capturar = async (rotulo, arquivo) => {
      const png = path.join(SAIDA, `agenda-${arquivo}-${sufixo}${marca}.png`);
      const semNav = await page.addStyleTag({ content: "nav { display: none !important }" });
      await page.locator('[data-bloco="agenda"]').screenshot({ path: png });
      await semNav.evaluate((no) => no.remove());
      itens.push({ rotulo: `${rotulo} · ${sufixo}`, png });
    };

    const texto = () => page.locator('[data-bloco="agenda"]').innerText();
    const exigir = async (onde, alvos) => {
      const t = await texto();
      for (const [alvo, oque] of alvos) {
        if (!(alvo instanceof RegExp ? alvo.test(t) : t.includes(alvo))) problemas.push(`${onde}: ${oque} não apareceu`);
      }
    };
    const nomesDasLinhas = () =>
      page.$$eval("[data-linha-agenda] a", (as) => as.map((a) => (a.textContent ?? "").trim()));
    const altura = () =>
      page.$eval('[data-bloco="agenda"]', (el) => Math.round(el.getBoundingClientRect().height));

    // As linhas são LEGÍVEIS: a coluna da hora não cruza o nome, e o texto
    // tem largura de gente (no celular a coluna é ~300px).
    const conferirLinhas = async (onde) => {
      const geometria = await page.$$eval("[data-linha-agenda]", (lis) =>
        lis.map((li) => {
          const hora = li.firstElementChild?.getBoundingClientRect();
          const corpo = li.lastElementChild?.getBoundingClientRect();
          if (!hora || !corpo) return { ok: false, motivo: "peça ausente" };
          const cruza = hora.right > corpo.left;
          return { ok: !cruza && corpo.width >= 160, motivo: cruza ? "hora sob o nome" : `texto com ${Math.round(corpo.width)}px` };
        }),
      );
      geometria.forEach((g, i) => {
        if (!g.ok) problemas.push(`${onde}: linha ${i + 1} quebrada (${g.motivo})`);
      });
      // A agenda é o TOPO do painel: antes da saúde.
      const primeiro = await page.evaluate(() => {
        const agenda = document.querySelector('[data-bloco="agenda"]');
        const saude = document.querySelector('[data-bloco="saude"]');
        return Boolean(agenda && saude && agenda.compareDocumentPosition(saude) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      if (!primeiro) problemas.push(`${onde}: a agenda não está no topo do painel (antes da saúde)`);
    };

    // ── CHEIA ──────────────────────────────────────────────────────────
    let esperado = await abrir("cheia");
    await conferirPainelFila(page, `cheia/${sufixo}`, viewport.width, problemas);
    await conferirLinhas(`cheia/${sufixo}`);
    const nomes = await nomesDasLinhas();
    if (JSON.stringify(nomes) !== JSON.stringify(esperado.ordem)) {
      problemas.push(`cheia/${sufixo}: ordem ${JSON.stringify(nomes)} ≠ ${JSON.stringify(esperado.ordem)}`);
    }
    await exigir(`cheia/${sufixo}`, [
      [/a partir de/, "o rótulo \"a partir de\""],
      [/já pode sair/, "a primeira linha, agora"],
      [/manual/, "o selo do manual"],
      [/intervalo de 10 min/, "o motivo do intervalo"],
      [/teto de 3 por hora/, "o motivo do teto"],
      [`${esperado.horaW}`, `a hora em que a janela de W abre (${esperado.horaW})`],
      [`abre às ${esperado.horaW}`, "o motivo da janela, na hora do lead de São Paulo"],
      [`abre às ${esperado.horaLisboa} em Lisboa`, "o motivo da janela do lead de Lisboa, na hora DELE"],
      [esperado.horaL, `a hora do lead de Lisboa no fuso do operador (${esperado.horaL})`],
      [esperado.textoMeta, `a linha depois da meta ("${esperado.textoMeta}")`],
      [/\+ 1 elegível depois destes 9/, "o que sobrou além do alvo"],
      [/candidatos lidos agora/, "o rodapé do pool refeito em memória"],
      [`horário de São Paulo, ${esperado.horizonteCheia}.`, `o horizonte no subtítulo ("${esperado.horizonteCheia}")`],
    ]);
    // A hora de Lisboa aparece UMA vez na linha dele (o motivo já a diz).
    const linhaLisboa = (await page.locator('[data-linha-agenda="agenda-l"]').innerText()) ?? "";
    if (linhaLisboa.split(esperado.horaLisboa).length - 1 !== 1) {
      problemas.push(`cheia/${sufixo}: a hora de Lisboa repetida na linha ("${linhaLisboa.replace(/\s+/g, " ")}")`);
    }
    for (const seletor of ["[data-agenda-barrados]", "[data-agenda-vencidos]", "[data-agenda-aviso]"]) {
      if ((await page.locator(seletor).count()) > 0) problemas.push(`cheia/${sufixo}: ${seletor} sem motivo`);
    }
    const alturaCheia = await altura();
    await capturar("cheia (9 linhas, 1 fora)", "cheia");

    // ── COM BARRADOS: G e V não ocupam vaga — as nove linhas são AS MESMAS.
    esperado = await abrir("barrados");
    await conferirPainelFila(page, `barrados/${sufixo}`, viewport.width, problemas);
    await conferirLinhas(`barrados/${sufixo}`);
    const nomesB = await nomesDasLinhas();
    if (JSON.stringify(nomesB) !== JSON.stringify(esperado.ordem)) {
      problemas.push(`barrados/${sufixo}: os barrados ocuparam vaga — ${JSON.stringify(nomesB)}`);
    }
    await exigir(`barrados/${sufixo}`, [
      [/Vão ser barrados \(1\)/, "a seção dos barrados"],
      [/a mensagem sairia com \{link\} sem resolver/, "o marcador que falta"],
      [/Demo vence antes da vez \(1\)/, "a seção das demos vencidas"],
      [/demo apagada na varredura de/, "a varredura que apaga"],
      [/Pet Vila Assunção/, "o lead da demo vencida"],
    ]);
    if ((await page.locator("[data-linha-agenda]", { hasText: "Glória" }).count()) > 0) {
      problemas.push(`barrados/${sufixo}: o barrado apareceu na sequência`);
    }
    await capturar("com barrados e demo vencida", "barrados");

    // ── PAUSADA ────────────────────────────────────────────────────────
    await abrir("pausada");
    await conferirPainelFila(page, `pausada/${sufixo}`, viewport.width, problemas);
    await exigir(`pausada/${sufixo}`, [
      [/A fila está pausada: nada sai enquanto ela estiver assim/, "o aviso da pausa"],
      [/já pode sair/, "a agenda calculada mesmo pausada"],
    ]);
    if ((await page.locator("[data-linha-agenda]").count()) !== 9) {
      problemas.push(`pausada/${sufixo}: a agenda pausada não tem as 9 linhas`);
    }
    await capturar("pausada", "pausada");

    // ── VAZIA ──────────────────────────────────────────────────────────
    esperado = await abrir("vazia");
    await conferirPainelFila(page, `vazia/${sufixo}`, viewport.width, problemas);
    await exigir(`vazia/${sufixo}`, [
      [`Nenhum lead sai ${esperado.horizonteVazia}.`, `o estado vazio, até o teto ("${esperado.horizonteVazia}")`],
      [`horário de São Paulo, ${esperado.horizonteVazia}.`, "o teto no subtítulo"],
    ]);
    if ((await page.locator("[data-linha-agenda], [data-barrado-agenda], [data-vencido-agenda]").count()) > 0) {
      problemas.push(`vazia/${sufixo}: sobrou linha com a agenda vazia`);
    }
    const alturaVazia = await altura();
    console.log(`  [agenda] ${sufixo}: bloco ${alturaCheia}px cheio → ${alturaVazia}px vazio`);
    if (alturaVazia >= alturaCheia) problemas.push(`vazia/${sufixo}: o bloco não encolheu sem linhas`);
    await capturar("vazia", "vazia");

    // ── FIM DE SEMANA: nada até depois de amanhã — a agenda vai até lá ──
    esperado = await abrir("fimdesemana");
    await conferirPainelFila(page, `fimdesemana/${sufixo}`, viewport.width, problemas);
    await conferirLinhas(`fimdesemana/${sufixo}`);
    const nomesF = await nomesDasLinhas();
    if (JSON.stringify(nomesF) !== JSON.stringify(esperado.fds.ordem)) {
      problemas.push(`fimdesemana/${sufixo}: ordem ${JSON.stringify(nomesF)} ≠ ${JSON.stringify(esperado.fds.ordem)}`);
    }
    await exigir(`fimdesemana/${sufixo}`, [
      [`abre às ${esperado.fds.hora}`, `a primeira linha, na abertura (${esperado.fds.hora})`],
      [/intervalo de 10 min/, "o intervalo"],
      [/teto de 3 por hora/, "o teto"],
      [`horário de São Paulo, ${esperado.fds.horizonte}.`, `o horizonte no subtítulo ("${esperado.fds.horizonte}")`],
    ]);
    if ((await page.locator("[data-agenda-vazia]").count()) > 0) {
      problemas.push(`fimdesemana/${sufixo}: a agenda disse "nenhum lead" com saídas depois de amanhã`);
    }
    await capturar("fim de semana (tudo depois de amanhã)", "fimdesemana");

    await ctx.close();
  }
  semear();

  const folha = await browser.newPage();
  gerados.push(
    await folhaDeContato(folha, 'Agenda da fila — painel "Fila de envio" (/config)', "agenda", [
      { rotulo: "celular · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· celular")) },
      { rotulo: "desktop · escuro", itens: itens.filter((i) => i.rotulo.endsWith("· desktop")) },
      { rotulo: "celular · claro", itens: itens.filter((i) => i.rotulo.endsWith("celular-claro")) },
      { rotulo: "desktop · claro", itens: itens.filter((i) => i.rotulo.endsWith("desktop-claro")) },
    ]),
  );
  await folha.close();
  gerados.push(...itens.map((i) => i.png));

  if (problemas.length > 0) {
    throw new Error(`[agenda] ${problemas.length} problema(s):\n  ${problemas.join("\n  ")}`);
  }
  console.log("[agenda] ok — cheia, com barrados, pausada e vazia, sem vazamento nem caixa zerada.");
  return gerados;
}

async function main() {
  await fs.mkdir(SAIDA, { recursive: true });
  await exigirPortaLivre();

  const secret = crypto.randomBytes(16).toString("hex");
  semear();

  const env = {
    ...process.env,
    APP_PASSWORD: secret,
    RADAR_FAKE_DB: "1",
    RADAR_FAKE_DB_FILE: BANCO,
    // Patch temporário: o endpoint da IA aponta para o stub local.
    RADAR_FAKE_AI_URL: `http://127.0.0.1:${PORTA_IA}/v1beta`,
    GEMINI_API_KEY: "chave-de-laco",
    PORT: String(PORTA),
    NODE_ENV: "production",
  };

  if (!temFlag("sem-build")) await executar("npx", ["next", "build"], env);

  const stubIa = subirStubIa();

  const servidor = spawn("npx", ["next", "start", "-p", String(PORTA)], {
    cwd: RAIZ,
    env,
    stdio: "inherit",
    detached: true,
  });
  // `next start` deixa um filho que sobrevive ao SIGTERM do wrapper — mata em grupo.
  const encerrar = () => {
    try {
      process.kill(-servidor.pid, "SIGKILL");
    } catch {
      /* já morreu */
    }
    stubIa.close();
  };
  process.on("exit", encerrar);

  const gerados = [];
  try {
    await esperarServidor();
    const browser = await chromium.launch({ executablePath: CHROMIUM });

    if (querido("abas") || !filtro) {
      gerados.push(...(await capturarTemasEAbas(browser, secret, VIEWPORT_DESKTOP, "desktop")));
      gerados.push(...(await capturarTemasEAbas(browser, secret, VIEWPORT_CELULAR, "celular")));
    }
    if (querido("listas")) gerados.push(...(await medirListas(browser, secret)));
    if (querido("pendencias")) gerados.push(...(await medirPendencias(browser, secret)));
    if (querido("fila")) gerados.push(...(await medirFila(browser, secret)));
    if (querido("saude")) gerados.push(...(await medirSaude(browser, secret)));
    if (querido("reconciliacao")) gerados.push(...(await medirReconciliacao(browser, secret)));
    if (querido("eventos")) gerados.push(...(await medirEventos(browser, secret)));
    if (querido("balao")) gerados.push(...(await medirBalao(browser, secret)));
    if (querido("comercial")) gerados.push(...(await medirContextoComercial(browser, secret)));
    if (querido("respostas")) gerados.push(...(await medirRespostas(browser, secret)));
    if (querido("teste")) gerados.push(...(await medirDisparoTeste(browser, secret)));
    if (querido("seletor")) gerados.push(...(await medirSeletorLead(browser, secret)));
    if (querido("vestigio")) gerados.push(...(await medirSemVestigio(browser, secret)));
    if (querido("automacao")) gerados.push(...(await medirAutomacao(browser, secret)));
    if (querido("expiracao")) gerados.push(...(await medirExpiracao(browser, secret)));
    if (querido("agenda")) gerados.push(...(await medirAgenda(browser, secret)));
    if (querido("paineis")) gerados.push(...(await medirPaineisConfig(browser, secret)));
    if (querido("lote")) gerados.push(...(await medirLote(browser, secret)));
    if (querido("usuario")) gerados.push(...(await provarPorUsuario(browser)));
    if (querido("contraste")) gerados.push(...(await medirContraste(browser, secret)));
    if (querido("iris")) gerados.push(...(await medirIris(browser, secret)));
    if (querido("legibilidade")) gerados.push(...(await medirLegibilidade(browser, secret)));
    if (querido("custo")) gerados.push(...(await medirCusto(browser, secret)));
    if (querido("barra")) gerados.push(...(await medirBarra(browser, secret)));
    if (querido("fps")) gerados.push(...(await medirFps(browser, secret)));

    await browser.close();
  } finally {
    encerrar();
  }

  console.log(`\n${gerados.length} arquivos em ${SAIDA}`);
  for (const g of gerados) console.log("  " + path.relative(RAIZ, g));
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
