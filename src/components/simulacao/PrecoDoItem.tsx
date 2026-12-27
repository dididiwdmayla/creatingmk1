import { falasDe } from "@/lib/simulacao/falas";
import type { ItemAgenda } from "@/lib/simulacao/modulos/agendamento";

/** À direita do nome, nas listas: por que não dá para escolher, ou quanto custa. */
export function PrecoDoItem({ item, idioma }: { item: ItemAgenda; idioma: string }) {
  const { vendido, marca, preco, precoAntes } = item;
  if (vendido) return <span>{falasDe(idioma).gestor.marcas[marca ?? "vendido"]}</span>;
  if (!preco) return null;
  return (
    <span>
      {precoAntes && <s>{precoAntes}</s>} {preco}
    </span>
  );
}
