import { cn } from "@/lib/utils";

const CORES = {
  tranquila: "bg-emerald-100 text-emerald-900",
  adequada: "bg-ouro/15 text-ebano",
  desafiadora: "bg-orange-100 text-orange-900",
  acima: "bg-rose-100 text-rose-900",
};

export function SeloRelacao({ relacao, className }) {
  if (!relacao) return null;
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium", CORES[relacao.chave], className)}>
      {relacao.rotulo}
    </span>
  );
}
