"use client";

import dynamic from "next/dynamic";

/**
 * As duas telas só existem no navegador (relógio, fila guardada no aparelho).
 * `ssr: false` só é aceito dentro de um Client Component — daí este arquivo.
 */
export const CamadaSobDemanda = dynamic(() => import("./Camada"), { ssr: false });
export const PainelSobDemanda = dynamic(() => import("./PainelPagina"), { ssr: false });
