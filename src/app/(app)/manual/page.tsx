import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { Blocos } from "@/components/manual/Blocos";
import { Combinados } from "@/components/manual/Combinados";
import { CopiarManual } from "@/components/manual/CopiarManual";
import { MarcarLido } from "@/components/manual/MarcarLido";
import { loadConfig } from "@/lib/config";
import { getUsoUsuario } from "@/lib/costs";
import { getDb } from "@/lib/firebase/admin";
import { lerCombinados } from "@/lib/manual/combinados";
import { montarManual } from "@/lib/manual/montar";
import { comCombinados, manualEmTexto } from "@/lib/manual/texto";
import { usuarioDaRequest } from "@/lib/usuarios";

/**
 * O manual: uma página, tudo aberto, montada no servidor. Quem lê por texto
 * recebe tudo no HTML, sem esperar script.
 */
export default async function ManualPage() {
  const cookie = (await cookies())
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
  const db = getDb();
  const usuario = await usuarioDaRequest(
    db,
    new Request("http://localhost/", { headers: { cookie } }),
  );
  if (!usuario) redirect("/login");

  const admin = usuario.papel === "admin";
  const limites = admin ? undefined : usuario.limites;
  const agora = new Date();
  const [config, combinados, buscas, enriquecimentos, geracoesIA] = await Promise.all([
    loadConfig(db),
    lerCombinados(db),
    getUsoUsuario(db, usuario.id, "buscas", limites, agora),
    getUsoUsuario(db, usuario.id, "enriquecimentos", limites, agora),
    getUsoUsuario(db, usuario.id, "geracoesIA", limites, agora),
  ]);

  const capitulos = comCombinados(
    montarManual({
      vistoAte: usuario.manualVistoAte,
      uso: { buscas, enriquecimentos, geracoesIA },
      tetos: config.caps,
    }),
    combinados,
  );

  return (
    <article className="text-sm leading-relaxed">
      <MarcarLido />
      <h1 className="font-display text-xl font-bold text-foreground">Manual do Radar</h1>
      <p className="mb-4 mt-1 text-ink-secondary">
        O que cada tela faz, como montar uma demo e o que mudou. Está tudo nesta página.
      </p>
      <CopiarManual texto={manualEmTexto(capitulos)} />

      <nav aria-label="Índice do manual" className="mt-4 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Índice</h2>
        <ol className="mt-1 list-decimal pl-5 marker:text-ink-muted">
          {capitulos.map(({ id, titulo, blocos }) => {
            const titulos = blocos.filter((bloco) => bloco.tipo === "titulo");
            return (
              <li key={id} className="py-1">
                <a href={`#${id}`} className="inline-block py-1 font-semibold text-accent underline">
                  {titulo}
                </a>
                {titulos.length > 0 && (
                  <p className="flex flex-wrap gap-x-3">
                    {titulos.map((t) => (
                      <a
                        key={t.id}
                        href={`#${t.id}`}
                        className="py-1 text-xs text-ink-secondary underline decoration-line"
                      >
                        {t.texto}
                      </a>
                    ))}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {admin && !combinados && <Combinados texto="" admin />}

      {capitulos.map(({ id, titulo, blocos }, i) => (
        <section key={id} aria-labelledby={id} className="mt-10 border-t border-line pt-5">
          <h2 id={id} className="scroll-mt-[calc(var(--app-meta-h)+1rem)] font-display text-lg font-bold text-foreground">
            {i + 1}. {titulo}
          </h2>
          {id === "combinados" ? (
            <Combinados texto={combinados} admin={admin} />
          ) : (
            <Blocos blocos={blocos} />
          )}
        </section>
      ))}
    </article>
  );
}
