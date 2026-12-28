import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { GET, POST } from "../demos-avulsas/importar-maps/route";

let db: FakeFirestore;
let cookie: string;
const fetchMock = vi.fn();

/**
 * A cota individual é um doc POR DIA (`usage_users/{id}/dias/{YYYY-MM-DD}`,
 * fechado em America/Sao_Paulo — ver `costs/periodoUsuario.ts`), e este
 * arquivo endereça esse doc pela chave literal. Sem congelar o relógio a
 * chave só bate no dia em que o teste foi escrito: a suíte passava na
 * escrita e quebrava sozinha no dia seguinte, sem ninguém mexer em código.
 * 12h UTC = 9h em São Paulo, mesmo dia do calendário nos dois fusos.
 */
const DIA_DA_COTA = "2026-08-29";
const AGORA = new Date(`${DIA_DA_COTA}T12:00:00Z`);
const URL_PLACES = "https://places.googleapis.com/v1/places:searchText";

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const CAFE = {
  id: "ChIJCafe",
  displayName: { text: "Café Central" },
  formattedAddress: "Av. Brasil, 10, Maringá - PR, Brasil",
  addressComponents: [
    { longText: "Maringá", types: ["locality"] },
    { longText: "Brasil", types: ["country"] },
  ],
  location: { latitude: -23.4, longitude: -51.9 },
  nationalPhoneNumber: "(44) 3000-1000",
  internationalPhoneNumber: "+55 44 3000-1000",
  websiteUri: "https://www.instagram.com/cafecentral/",
  regularOpeningHours: { weekdayDescriptions: ["segunda-feira: 09:00–18:00"] },
};

/** O que cada endereço responde. Endereço fora do mapa derruba o teste. */
let redirecionamentos: Record<string, string>;
let respostaPlaces: () => Response;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(AGORA);
  vi.spyOn(console, "error").mockImplementation(() => {});
  db = new FakeFirestore();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  vi.stubEnv("GOOGLE_PLACES_API_KEY", "chave-teste");
  cookie = await cookieDeSessao(db, { id: "membro-1", papel: "membro" });
  db.seed("usuarios/membro-1", {
    ...db.getDoc("usuarios/membro-1"),
    limites: { enriquecimentosDia: 2 },
  });
  redirecionamentos = {
    "https://maps.app.goo.gl/abc":
      "https://www.google.com/maps/place/Caf%C3%A9+Central/@-23.4,-51.9,17z",
  };
  respostaPlaces = () => Response.json({ places: [CAFE] });
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (entrada: URL | string) => {
    const url = String(entrada);
    if (url === URL_PLACES) return respostaPlaces();
    const destino = redirecionamentos[url];
    if (!destino) throw new Error(`fetch inesperado: ${url}`);
    return new Response(null, { status: 302, headers: { location: destino } });
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function importar(link = "https://maps.app.goo.gl/abc", extra: Record<string, unknown> = {}) {
  return POST(
    new Request("http://localhost/api/demos-avulsas/importar-maps", {
      method: "POST",
      headers: { cookie },
      body: JSON.stringify({ link, ...extra }),
    }),
  );
}

/** Os corpos que de fato saíram para o Google, na ordem. */
function corposEnviados(): unknown[] {
  return fetchMock.mock.calls
    .filter(([url]) => String(url) === URL_PLACES)
    .map(([, init]) => JSON.parse(init.body));
}

const usoGlobal = () =>
  db.getDoc(`usage/${AGORA.toISOString().slice(0, 7)}`)?.textSearchEnterprise ?? 0;
const usoDoMembro = () =>
  db.getDoc(`usage_users/membro-1/dias/${DIA_DA_COTA}`)?.enriquecimentos ?? 0;

/** O corpo exato, sem folga: foi a chave no lugar errado que derrubou tudo. */
function corpo(textQuery: string, posicao?: [number, number, number]) {
  return {
    textQuery,
    languageCode: "pt-BR",
    pageSize: 1,
    ...(posicao && {
      locationBias: {
        circle: { center: { latitude: posicao[0], longitude: posicao[1] }, radius: posicao[2] },
      },
    }),
  };
}

const RAIO_EXATO = 500;
const RAIO_CENTRO = 5000;

describe("/api/demos-avulsas/importar-maps", () => {
  it("informa 1 chamada Enterprise e o custo antes de qualquer request externo", async () => {
    const res = await GET(
      new Request("http://localhost/api/demos-avulsas/importar-maps", { headers: { cookie } }),
    );
    expect(await res.json()).toMatchObject({ chamadas: 1, sku: "textSearchEnterprise" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("expande o link grátis, reserva antes do Places e devolve identidade revisável", async () => {
    const res = await importar();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      origem: "google",
      identidade: {
        placeId: "ChIJCafe",
        nome: "Café Central",
        endereco: "Av. Brasil, 10, Maringá - PR, Brasil",
        cidade: "Maringá",
        pais: "Brasil",
        telefone: "(44) 3000-1000",
        whatsapp: "+55 44 3000-1000",
        horarios: "segunda-feira: 09:00–18:00",
        instagram: "@cafecentral",
      },
      conferir: false,
      leadExistente: null,
      avulsasExistentes: [],
    });
    expect(corposEnviados()).toEqual([corpo("Café Central", [-23.4, -51.9, RAIO_CENTRO])]);
    const chamada = fetchMock.mock.calls.find(([url]) => String(url) === URL_PLACES)!;
    expect(chamada[1].headers["X-Goog-FieldMask"]).not.toContain("photos");
    expect(usoGlobal()).toBe(1);
    expect(usoDoMembro()).toBe(1);
  });

  describe("cada formato de link", () => {
    const CASOS: Array<[string, string, unknown, Record<string, string>?]> = [
      [
        "/maps/place com a posição do comércio (!3d!4d vence o @)",
        "https://www.google.com/maps/place/Caf%C3%A9+Central/@-23.41,-51.95,15z/data=!3m1!4b1!4m6!3m5!1s0x94ec:0x1!8m2!3d-23.4001!4d-51.9002!16s",
        corpo("Café Central", [-23.4001, -51.9002, RAIO_EXATO]),
      ],
      [
        "/maps/place sem posição nenhuma",
        "https://www.google.com/maps/place/Caf%C3%A9+Central/",
        corpo("Café Central"),
      ],
      [
        "/maps/search/<nome>",
        "https://www.google.com/maps/search/Caf%C3%A9+Central/@-23.4,-51.9,17z",
        corpo("Café Central", [-23.4, -51.9, RAIO_CENTRO]),
      ],
      [
        "?q=",
        "https://maps.google.com/maps?q=Caf%C3%A9+Central,+Maring%C3%A1&ftid=0x1:0x2",
        corpo("Café Central, Maringá"),
      ],
      [
        "?query= da API de links",
        "https://www.google.com/maps/search/?api=1&query=Caf%C3%A9+Central",
        corpo("Café Central"),
      ],
      [
        "google.com.br",
        "https://www.google.com.br/maps/place/Caf%C3%A9+Central/@-23.4,-51.9,17z",
        corpo("Café Central", [-23.4, -51.9, RAIO_CENTRO]),
      ],
      [
        "outro país, com maps. na frente",
        "https://maps.google.pt/maps?q=Caf%C3%A9+Central",
        corpo("Café Central"),
      ],
      [
        "google.com sem www",
        "https://google.com/maps/place/Caf%C3%A9+Central/@-23.4,-51.9,17z",
        corpo("Café Central", [-23.4, -51.9, RAIO_CENTRO]),
      ],
      [
        "maps.app.goo.gl",
        "https://maps.app.goo.gl/abc",
        corpo("Café Central", [-23.4, -51.9, RAIO_CENTRO]),
      ],
      [
        "share.google, com o degrau /share.google?q=<código>",
        "https://share.google/XyZ123",
        corpo("Café Central"),
        {
          "https://share.google/XyZ123": "https://www.google.com/share.google?q=XyZ123",
          "https://www.google.com/share.google?q=XyZ123":
            "https://www.google.com/search?kgmid=/g/11abc&q=Caf%C3%A9+Central",
        },
      ],
      [
        "g.co",
        "https://g.co/kgs/abc123",
        corpo("Café Central"),
        {
          "https://g.co/kgs/abc123":
            "https://www.google.com/search?q=Caf%C3%A9+Central&kgmid=/g/11abc",
        },
      ],
      [
        "link curto que passa pela página de consentimento",
        "https://maps.app.goo.gl/eu",
        corpo("Café Central"),
        {
          "https://maps.app.goo.gl/eu":
            "https://consent.google.com/m?continue=https%3A%2F%2Fwww.google.com%2Fmaps%2Fplace%2FCaf%25C3%25A9%2BCentral%2F",
        },
      ],
    ];

    it.each(CASOS)("%s", async (_nome, link, esperado, saltos) => {
      redirecionamentos = { ...redirecionamentos, ...saltos };
      const res = await importar(link);
      expect(res.status).toBe(200);
      expect((await res.json()).identidade.nome).toBe("Café Central");
      expect(corposEnviados()).toEqual([esperado]);
      expect(usoGlobal()).toBe(1);
      expect(usoDoMembro()).toBe(1);
    });

    it("nome e cidade digitados viram busca", async () => {
      const res = await importar("  Café Central,  Maringá ");
      expect(res.status).toBe(200);
      expect(corposEnviados()).toEqual([corpo("Café Central, Maringá")]);
      expect(usoGlobal()).toBe(1);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  describe("link que não serve: 400 claro, sem chamada paga nem cota", () => {
    const SEM_NOME = /abra o comércio no Google Maps.*nome e a cidade/i;
    const CASOS: Array<[string, string, RegExp, Record<string, string>?]> = [
      ["outro site", "https://example.com/negocio", /Google Maps/],
      ["http", "http://www.google.com/maps/place/Caf%C3%A9", /https/],
      ["domínio que imita", "https://www.google.com.evil.com/maps/place/Caf%C3%A9", /Google Maps/],
      ["subdomínio do Google fora da lista", "https://sites.google.com/maps/place/Caf%C3%A9", /Google Maps/],
      ["porta", "https://www.google.com:8443/maps/place/Caf%C3%A9", /Google Maps/],
      ["usuário no endereço", "https://x@www.google.com/maps/place/Caf%C3%A9", /Google Maps/],
      ["/maps/place//data=", "https://www.google.com/maps/place//data=!4m2!3m1!1s0x1:0x2", SEM_NOME],
      ["?cid=", "https://maps.google.com/?cid=1234567890", SEM_NOME],
      ["q que é coordenada", "https://www.google.com/maps?q=-23.4,-51.9", SEM_NOME],
      ["escape quebrado", "https://www.google.com/maps/place/%E0%A4%A/", SEM_NOME],
      [
        "link curto que sai do Google",
        "https://maps.app.goo.gl/fora",
        /Google Maps/,
        { "https://maps.app.goo.gl/fora": "https://example.com/x" },
      ],
      [
        "link curto que cai para http",
        "https://maps.app.goo.gl/http",
        /https/,
        { "https://maps.app.goo.gl/http": "http://www.google.com/maps/place/X" },
      ],
      [
        "redirecionamento sem fim",
        "https://maps.app.goo.gl/laco",
        /link curto/,
        { "https://maps.app.goo.gl/laco": "https://maps.app.goo.gl/laco" },
      ],
      ["vazio", "   ", /link|nome/i],
    ];

    it.each(CASOS)("%s", async (_nome, link, mensagem, saltos) => {
      redirecionamentos = { ...redirecionamentos, ...saltos };
      const res = await importar(link);
      expect(res.status).toBe(400);
      expect((await res.json()).error.message).toMatch(mensagem);
      expect(corposEnviados()).toEqual([]);
      expect(usoGlobal()).toBe(0);
      expect(usoDoMembro()).toBe(0);
    });

    it("link curto que não abre também é 400, com o que fazer", async () => {
      const res = await importar("https://maps.app.goo.gl/caiu");
      expect(res.status).toBe(400);
      expect((await res.json()).error.message).toMatch(/link curto/);
    });
  });

  describe("resposta do Google", () => {
    it("erro do Google nunca devolve o texto cru", async () => {
      respostaPlaces = () =>
        new Response('{"error":{"message":"Invalid JSON payload: Unknown name circle"}}', {
          status: 400,
        });
      const res = await importar();
      expect(res.status).toBe(502);
      const texto = await res.text();
      expect(texto).not.toContain("Invalid JSON");
      expect(JSON.parse(texto).error.message).toMatch(/Google/);
    });

    it("nada encontrado é 404 com o que fazer", async () => {
      respostaPlaces = () => Response.json({});
      const res = await importar();
      expect(res.status).toBe(404);
      expect((await res.json()).error.message).toMatch(/nome e a cidade/);
    });

    it("sem a chave configurada, a cota não é gasta", async () => {
      vi.stubEnv("GOOGLE_PLACES_API_KEY", "");
      const res = await importar();
      expect(res.status).toBe(500);
      expect(usoGlobal()).toBe(0);
    });

    it("longe da posição do comércio: preenche e pede para conferir", async () => {
      respostaPlaces = () =>
        Response.json({ places: [{ ...CAFE, location: { latitude: -23.3, longitude: -51.9 } }] });
      const res = await importar(
        "https://www.google.com/maps/place/Caf%C3%A9+Central/@-23.4,-51.9,17z/data=!3d-23.4!4d-51.9",
      );
      expect(await res.json()).toMatchObject({
        conferir: true,
        identidade: { nome: "Café Central" },
      });
    });

    it("nome bem diferente: preenche e pede para conferir", async () => {
      respostaPlaces = () =>
        Response.json({ places: [{ ...CAFE, displayName: { text: "Padaria Estrela" } }] });
      expect(await (await importar()).json()).toMatchObject({
        conferir: true,
        identidade: { nome: "Padaria Estrela" },
      });
    });
  });

  it("cota individual estourada impede o request pago, mas não o modo manual", async () => {
    db.seed(`usage_users/membro-1/dias/${DIA_DA_COTA}`, { enriquecimentos: 2 });
    const res = await importar();
    expect(res.status).toBe(429);
    expect((await res.json()).error.code).toBe("user_quota_exceeded");
    expect(fetchMock).toHaveBeenCalledTimes(1); // apenas o redirect HTTP gratuito
  });

  describe("já é lead", () => {
    const lead = (extra: Record<string, unknown> = {}) => ({
      placeId: "ChIJCafe",
      nome: "CAFE Central",
      endereco: "Av. Brasil, 10 - Zona 1, Maringá - PR, 87013-000, Brasil",
      location: { lat: -23.4, lng: -51.9 },
      status: "contactado",
      telefone: "(44) 3000-1000",
      telefoneIntl: "+55 44 3000-1000",
      siteUrl: "https://www.instagram.com/cafecentral/",
      enriquecido: false,
      seloContato: { userId: "socio", em: "2026-08-12T15:00:00.000Z" },
      criadoEm: "2026-08-01T00:00:00.000Z",
      atualizadoEm: "2026-08-01T00:00:00.000Z",
      ...extra,
    });
    const AVISO = {
      id: "ChIJCafe",
      nome: "CAFE Central",
      status: "contactado",
      descartado: false,
      contato: { nome: "Beto", em: "2026-08-12T15:00:00.000Z" },
      outros: 0,
    };

    beforeEach(async () => {
      await cookieDeSessao(db, { id: "socio", nome: "Beto" });
      db.seed("leads/ChIJCafe", lead());
    });

    it("reconhece pelo nome e pela posição, sem nenhuma chamada paga", async () => {
      const res = await importar();
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({
        origem: "lead",
        conferir: false,
        leadExistente: AVISO,
        identidade: {
          placeId: "ChIJCafe",
          nome: "CAFE Central",
          cidade: "Maringá - PR",
          pais: "Brasil",
          telefone: "(44) 3000-1000",
          whatsapp: "+55 44 3000-1000",
          instagram: "@cafecentral",
        },
      });
      expect(corposEnviados()).toEqual([]);
      expect(usoGlobal()).toBe(0);
      expect(usoDoMembro()).toBe(0);
    });

    it.each(["café central", "Café Central, Maringá", "Cafe Central Maringá", "café central - maringa/pr"])(
      "reconhece digitado: %s",
      async (texto) => {
        expect(await (await importar(texto)).json()).toMatchObject({
          origem: "lead",
          leadExistente: { id: "ChIJCafe" },
        });
        expect(fetchMock).not.toHaveBeenCalled();
      },
    );

    it("vale até com a cota do dia estourada", async () => {
      db.seed(`usage_users/membro-1/dias/${DIA_DA_COTA}`, { enriquecimentos: 2 });
      expect((await importar()).status).toBe(200);
    });

    it("mesmo nome em outra cidade não é o mesmo comércio", async () => {
      const res = await importar("Café Central, Curitiba");
      expect((await res.json()).origem).toBe("google");
      expect(corposEnviados()).toHaveLength(1);
    });

    it("mesmo nome longe da posição do link não é o mesmo comércio", async () => {
      const res = await importar(
        "https://www.google.com/maps/place/Caf%C3%A9+Central/data=!3d-25.4!4d-49.2",
      );
      expect((await res.json()).origem).toBe("google");
    });

    it("dois leads com o nome e nada para separar: preenche e pede para conferir", async () => {
      db.seed("leads/ChIJOutro", lead({ placeId: "ChIJOutro", status: "novo", seloContato: undefined }));
      expect(await (await importar("Café Central")).json()).toMatchObject({
        origem: "lead",
        conferir: true,
        leadExistente: { id: "ChIJCafe", outros: 1 },
      });
    });

    it('"Buscar no Google mesmo assim" chama, e o aviso volta pelo Place ID', async () => {
      const res = await importar(undefined, { forcar: true });
      expect(await res.json()).toMatchObject({
        origem: "google",
        identidade: { nome: "Café Central" },
        leadExistente: AVISO,
      });
      expect(corposEnviados()).toHaveLength(1);
      expect(usoGlobal()).toBe(1);
    });

    it("reconhecido só depois da chamada, pelo Place ID, o aviso é o mesmo", async () => {
      db.seed("leads/ChIJCafe", lead({ nome: "Cafeteria do Centro" }));
      expect(await (await importar()).json()).toMatchObject({
        origem: "google",
        leadExistente: { ...AVISO, nome: "Cafeteria do Centro" },
      });
    });

    it("o lead fixo de teste não conta", async () => {
      db.seed("leads/ChIJCafe", lead({ leadDeTeste: true }));
      expect(await (await importar()).json()).toMatchObject({ origem: "google", leadExistente: null });
    });
  });

  it("avisa que já existe demo avulsa com o nome, com quem criou e quando", async () => {
    await cookieDeSessao(db, { id: "socio", nome: "Beto" });
    db.seed("demosAvulsas/uuid-1", {
      id: "uuid-1",
      demo: { skinId: "barbearia-editorial", themeId: "cadeira", dados: { nome: "cafe  central" } },
      criadoEm: "2026-08-20T10:00:00.000Z",
      criadoPor: "socio",
      atualizadoEm: "2026-08-20T10:00:00.000Z",
    });
    expect((await (await importar()).json()).avulsasExistentes).toEqual([
      { id: "uuid-1", nome: "cafe  central", criadoPor: "Beto", criadoEm: "2026-08-20T10:00:00.000Z" },
    ]);
  });
});
