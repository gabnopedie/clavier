import { Input } from "@/components/ui/input";

export function CampoTexto({ rotulo, ...props }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs text-muted-foreground">{rotulo}</span>
      <Input className="h-11 rounded-xl bg-papel px-3.5" {...props} />
    </label>
  );
}
