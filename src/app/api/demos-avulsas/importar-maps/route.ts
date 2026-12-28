import { NextResponse } from "next/server";

import { loadConfig } from "@/lib/config";
import { getUsage } from "@/lib/costs";
import { cotacaoImportacaoMaps, importarDoGoogleMaps } from "@/lib/demos/avulsas/googleMaps";
import { UnauthorizedError, ValidationError } from "@/lib/errors";
import { getDb } from "@/lib/firebase/admin";
import { handleRouteError, readJsonBody } from "@/lib/http";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * "Buscar detalhes" da demo avulsa.
 *
 * GET  → quanto custa, antes de gastar.
 * POST → { link, forcar? }: link do Google Maps ou nome e cidade. Comércio que
 *        já é lead volta com os dados do lead, sem chamada paga nem cota;
 *        `forcar` busca no Google mesmo assim.
 */
export async function GET(req: Request) {
  try {
    const db = getDb();
    if (!(await usuarioDaRequest(db, req))) throw new UnauthorizedError();
    const [config, { usage }] = await Promise.all([loadConfig(db), getUsage(db)]);
    return NextResponse.json(cotacaoImportacaoMaps(config, usage));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(req: Request) {
  try {
    const db = getDb();
    const usuario = await usuarioDaRequest(db, req);
    if (!usuario) throw new UnauthorizedError();
    const body = await readJsonBody(req);
    const problemas = Object.keys(body)
      .filter((chave) => chave !== "link" && chave !== "forcar")
      .map((chave) => `chave desconhecida: ${chave}`);
    if (typeof body.link !== "string") problemas.push("link é obrigatório");
    if (body.forcar !== undefined && typeof body.forcar !== "boolean") {
      problemas.push("forcar deve ser booleano");
    }
    if (problemas.length > 0) throw new ValidationError(problemas);
    const config = await loadConfig(db);
    const resultado = await importarDoGoogleMaps(
      db,
      body.link as string,
      config.caps,
      { id: usuario.id, isAdmin: usuario.papel === "admin", limites: usuario.limites },
      { forcar: body.forcar === true },
    );
    return NextResponse.json(resultado);
  } catch (error) {
    return handleRouteError(error);
  }
}
