import { cssDoFoco } from "@/lib/demos/foto/foco";
import type { DemoData } from "@/lib/demos/types";

/** Os recortes em volta do ponto principal (aba Imagens). Sem ponto marcado, não sai nada. */
export function FocoDasFotos({ data }: { data: Pick<DemoData, "imagens" | "imagensFoco"> }) {
  const css = cssDoFoco(data);
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null;
}
