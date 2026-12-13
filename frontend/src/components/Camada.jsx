import { cn } from "@/lib/utils";

export function Camada({ profundidade = 30, className, children }) {
  return (
    <div style={{ transform: `translateZ(${profundidade}px)` }} className={cn("absolute", className)}>
      {children}
    </div>
  );
}
