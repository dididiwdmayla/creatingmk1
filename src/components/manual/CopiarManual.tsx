"use client";

import { useState } from "react";

import { Button } from "@/components/Button";

export function CopiarManual({ texto }: { texto: string }) {
  const [estado, setEstado] = useState<"parado" | "copiado" | "falhou">("parado");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiado");
    } catch {
      setEstado("falhou");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" className="min-h-11" onClick={copiar}>
        Copiar manual inteiro
      </Button>
      <p role="status" className={estado === "falhou" ? "text-sm text-critical" : "text-sm text-good"}>
        {estado === "copiado" && "Copiado."}
        {estado === "falhou" && "O navegador não deixou copiar. Selecione o texto da página."}
      </p>
    </div>
  );
}
