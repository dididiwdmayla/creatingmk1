import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, appPassword, lerSessaoToken } from "@/lib/auth";

/**
 * Proteção de TODO o app (páginas e API), exceto assets, a página /login,
 * /api/login e as demos públicas em /demo/{leadId}. As rotas gastam
 * dinheiro na API do Google — sem sessão válida, nada passa.
 *
 * Multiusuário: o cookie é um token ASSINADO (HMAC com APP_PASSWORD como
 * segredo — ver lib/auth.ts) carregando id/papel/versão do usuário. O
 * proxy só verifica a assinatura (roda no Edge, sem Firestore); as rotas
 * API ainda conferem o doc do usuário para atribuir ações e escopar
 * respostas. Sem sessão: página redireciona para /login (acesso direto
 * por URL cai no form, não num JSON de erro); rota API responde 401.
 * A página /config é restrita ao admin — membro é mandado de volta ao
 * painel.
 */
/** As rotas do laço da automação — fora da sessão, protegidas por AUTOMACAO_SECRET. */
const ROTAS_AUTOMACAO = new Set([
  "/api/automacao/planejar",
  "/api/automacao/passo",
  "/api/automacao/finalizar",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = new URL(request.url);
  if (pathname === "/api/login" || pathname === "/login") {
    return NextResponse.next();
  }

  const secret = appPassword();
  if (!secret) {
    return NextResponse.json(
      {
        error: {
          code: "config_error",
          message: "APP_PASSWORD não configurada no servidor (ver .env.example).",
        },
      },
      { status: 503 },
    );
  }

  // Forja de Demos: /demo/{leadId} é a ÚNICA rota pública além do login —
  // é o link enviado ao lead. Só renderiza dados do Firestore (nunca chama
  // o Google), então não há custo exposto. Fica DEPOIS do check de
  // APP_PASSWORD: sem config, o app inteiro continua fail-closed.
  if (pathname === "/demo" || pathname.startsWith("/demo/")) {
    return NextResponse.next();
  }

  // Vercel Cron chama /api/cron com Bearer CRON_SECRET, sem cookie — a
  // rota valida o segredo ela mesma. Match EXATO: /api/cron/status (widget
  // do dashboard) continua atrás da sessão. Também depois do check de
  // APP_PASSWORD (fail-closed vale para o cron igual).
  if (pathname === "/api/cron") {
    return NextResponse.next();
  }

  // Automação do estoque (workflow do GitHub Actions): as três rotas do
  // laço chamam com Bearer AUTOMACAO_SECRET, sem cookie — cada rota valida o
  // segredo ela mesma (ver lib/automacao/auth.ts). Match EXATO, no molde do
  // /api/cron: `/api/config/automacao` (e o "rodar agora" dela) continuam
  // atrás da sessão. Depois do check de APP_PASSWORD (fail-closed igual).
  if (ROTAS_AUTOMACAO.has(pathname)) {
    return NextResponse.next();
  }

  // Beacon de visita da demo pública (VisitaTracker, sendBeacon no unload
  // de /demo/{leadId}) — o navegador do lead não tem cookie de sessão.
  // Mesma lógica de exceção do /demo acima: fica depois do APP_PASSWORD.
  if (pathname === "/api/demo-visita") {
    return NextResponse.next();
  }

  // Modo Apresentação: os dois celulares (cliente e painel do dono) falam
  // com esta rota sem cookie — o segundo pode ser o do próprio dono. A rota
  // confere o segredo dela mesma (ver lib/simulacao/servidor/repo.ts). Match
  // EXATO: ABRIR e encerrar uma apresentação é /api/apresentacoes, que
  // continua atrás da sessão.
  if (
    pathname === "/api/demo-apresentacao" ||
    pathname === "/api/demo-apresentacao/arquivo" ||
    pathname === "/api/demo-apresentacao/uso" ||
    pathname === "/api/demo-apresentacao/pagamento"
  ) {
    return NextResponse.next();
  }

  // Fila de envio (MacroDroid no celular): /api/fila/* chama com Bearer
  // RADAR_DEVICE_KEY, sem cookie — cada rota valida o segredo ela mesma
  // (ver lib/fila/auth.ts). Segredo PRÓPRIO, nunca o CRON_SECRET (raios de
  // explosão diferentes: o cron dispara buscas pagas, o celular dispara
  // mensagens para negócios reais). Prefixo (não match exato como o cron)
  // porque a fila tem várias rotas abaixo de /api/fila. Também depois do
  // check de APP_PASSWORD (fail-closed vale igual).
  if (pathname.startsWith("/api/fila/")) {
    return NextResponse.next();
  }

  const sessao = await lerSessaoToken(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (sessao) {
    if (pathname === "/config" && sessao.papel !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      {
        error: {
          code: "unauthorized",
          message:
            "Sessão ausente ou inválida. Faça login em POST /api/login com { nome, senha }.",
        },
      },
      { status: 401 },
    );
  }

  // Página sem sessão (acesso direto por URL, cookie expirado…) → form de
  // login, nunca um JSON de erro.
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Tudo passa pela sessão, menos assets estáticos do Next e arquivos públicos.
  // manifest.webmanifest precisa ficar de fora igual favicon.ico: é lido pelo
  // navegador pra decidir se oferece "instalar" ANTES do login (extensão
  // .webmanifest não cai no padrão de arquivos abaixo).
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2|ico|css|js|map|txt|xml)$).*)",
  ],
};
