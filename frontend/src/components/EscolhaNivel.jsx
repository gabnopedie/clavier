import { cn } from "@/lib/utils";
import { NIVEIS } from "@/lib/niveis";
import { MedidorNivel } from "@/components/MedidorNivel";

export function EscolhaNivel({ valor, onEscolher, compacto = false }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {NIVEIS.map((nivel, i) => (
        <button
          key={nivel.valor}
          type="button"
          onClick={() => onEscolher(nivel.valor)}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-xl border px-2 transition",
            compacto ? "py-2" : "py-3",
            valor === nivel.valor ? "border-ebano bg-ebano text-marfim" : "border-border bg-papel text-ebano hover:border-ouro"
          )}
        >
          {!compacto && <MedidorNivel valor={i + 1} claro={valor === nivel.valor} />}
          <span className="text-xs">{nivel.rotulo}</span>
        </button>
      ))}
    </div>
  );
}
