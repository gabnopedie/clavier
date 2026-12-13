import { cn } from "@/lib/utils";

const ALTURAS = ["h-2", "h-3", "h-4.5", "h-6"];

export function MedidorNivel({ valor, claro = false }) {
  const cheia = claro ? "bg-marfim" : "bg-ebano";
  const vazia = claro ? "bg-marfim/25" : "bg-border";

  return (
    <div className="flex h-6 items-end gap-1" aria-hidden="true">
      {ALTURAS.map((altura, i) => (
        <span key={altura} className={cn("w-1.5 rounded-sm", altura, i < valor ? cheia : vazia)} />
      ))}
    </div>
  );
}
