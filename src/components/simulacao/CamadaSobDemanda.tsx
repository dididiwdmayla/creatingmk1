"use client";

import dynamic from "next/dynamic";

/** `ssr: false` só existe dentro de um Client Component — daí este arquivo. */
export const CamadaSobDemanda = dynamic(() => import("./Camada"), { ssr: false });
