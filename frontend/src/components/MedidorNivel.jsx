import { cn } from "@/lib/utils";

const ALTURAS = ["h-2.5", "h-4", "h-5.5"];

export function MedidorNivel({ valor }) {
  return (
    <div className="flex h-6 items-end gap-1" aria-hidden="true">
      {ALTURAS.map((altura, i) => (
        <span
          key={altura}
          className={cn("w-1.5 rounded-sm", altura, i < valor ? "bg-ebano" : "bg-border")}
        />
      ))}
    </div>
  );
}
