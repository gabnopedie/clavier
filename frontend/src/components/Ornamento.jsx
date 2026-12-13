import { cn } from "@/lib/utils";

export function Ornamento({ className }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center justify-center gap-4 text-ouro", className)}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-ouro/60" />
      <span className="font-heading text-2xl leading-none">❦</span>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-ouro/60" />
    </div>
  );
}
