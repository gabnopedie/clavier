import { cn } from "@/lib/utils";
import { ClaveDeSol } from "@/components/ClaveDeSol";

export function Ornamento({ className }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center justify-center gap-4 text-ouro", className)}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-ouro/60" />
      <ClaveDeSol className="h-9 w-auto" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-ouro/60" />
    </div>
  );
}
