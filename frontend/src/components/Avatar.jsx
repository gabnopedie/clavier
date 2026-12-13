import { cn } from "@/lib/utils";

export function Avatar({ nome = "", foto, className }) {
  return foto ? (
    <img src={foto} alt={nome} className={cn("size-10 shrink-0 rounded-full object-cover", className)} />
  ) : (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full bg-ebano font-heading text-lg text-marfim italic", className)}>
      {nome.trim()[0]?.toLowerCase() ?? "?"}
    </span>
  );
}
