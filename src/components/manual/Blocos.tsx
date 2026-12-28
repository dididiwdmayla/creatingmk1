import Image from "next/image";

import { EFEITOS_DA_ACAO, type Bloco, type EfeitoDaAcao } from "@/lib/manual/tipos";

/** Gastar e perder são os dois que pedem parar e pensar: ganham cor, além do texto. */
const COR_DA_ETIQUETA: Record<EfeitoDaAcao, string> = {
  cota: "border-warning/50 text-warning",
  semVolta: "border-critical/50 text-critical",
  publica: "border-line text-ink-secondary",
  status: "border-line text-ink-secondary",
  fila: "border-line text-ink-secondary",
};

function Etiqueta({ children, cor }: { children: string; cor: string }) {
  return (
    <span className={`whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px] font-medium ${cor}`}>
      {children}
    </span>
  );
}

function UmBloco({ bloco }: { bloco: Bloco }) {
  switch (bloco.tipo) {
    case "texto":
      return <p className="mt-2 text-ink-secondary">{bloco.texto}</p>;
    case "versao":
      return <p className="mt-2 text-xs tabular-nums text-ink-muted">{bloco.texto}</p>;
    case "titulo":
      return (
        <h3 id={bloco.id} className="mt-7 scroll-mt-[calc(var(--app-meta-h)+1rem)] text-base font-semibold text-foreground">
          {bloco.texto}
          {bloco.nota && (
            <span className="mt-0.5 block text-xs font-normal text-ink-muted">{bloco.nota}</span>
          )}
        </h3>
      );
    case "lista": {
      const Lista = bloco.numerada ? "ol" : "ul";
      return (
        <Lista
          className={`mt-2 flex flex-col gap-1.5 pl-5 text-ink-secondary marker:text-ink-muted ${
            bloco.numerada ? "list-decimal" : "list-disc"
          }`}
        >
          {bloco.itens.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </Lista>
      );
    }
    case "acoes":
      return (
        <dl className="mt-3 flex flex-col gap-3">
          {bloco.itens.map(({ nome, faz, efeitos = [] }) => (
            <div key={nome}>
              <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-foreground">
                {nome}
                {efeitos.map((efeito) => (
                  <Etiqueta key={efeito} cor={COR_DA_ETIQUETA[efeito]}>
                    {EFEITOS_DA_ACAO[efeito]}
                  </Etiqueta>
                ))}
              </dt>
              <dd className="mt-0.5 text-ink-secondary">{faz}</dd>
            </div>
          ))}
        </dl>
      );
    case "personalidades":
      return (
        <ul className="mt-3 flex flex-col gap-3">
          {bloco.itens.map(({ nome, descricao, fundo, miniatura }) => (
            <li key={nome} className="flex gap-3">
              {miniatura && (
                <Image
                  src={miniatura}
                  alt=""
                  width={88}
                  height={66}
                  unoptimized
                  className="aspect-[4/3] w-22 shrink-0 self-start rounded border border-line object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 font-semibold text-foreground">
                  {nome}
                  {fundo && <Etiqueta cor="border-line text-ink-secondary">{`fundo ${fundo}`}</Etiqueta>}
                </p>
                {descricao && <p className="mt-0.5 text-ink-secondary">{descricao}</p>}
              </div>
            </li>
          ))}
        </ul>
      );
    case "mudancas":
      return (
        <ul className="mt-3 flex flex-col gap-4">
          {bloco.itens.map(({ data, titulo, texto, href, capitulo, nova }) => (
            <li key={titulo}>
              <p className="flex items-center gap-2 text-xs tabular-nums text-ink-muted">
                {data}
                {nova && <Etiqueta cor="border-accent/60 text-accent">novo</Etiqueta>}
              </p>
              <p className="font-semibold text-foreground">{titulo}</p>
              <p className="mt-0.5 text-ink-secondary">{texto}</p>
              <a href={href} className="inline-block py-1 text-accent underline">
                Ver {capitulo}
              </a>
            </li>
          ))}
        </ul>
      );
  }
}

export function Blocos({ blocos }: { blocos: readonly Bloco[] }) {
  return blocos.map((bloco, i) => <UmBloco key={i} bloco={bloco} />);
}
