import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function CampoTexto({ rotulo, type, ...props }) {
  const [visivel, setVisivel] = useState(false);
  const ehSenha = type === "password";
  const Olho = visivel ? EyeOff : Eye;

  return (
    <div className="relative">
      <label className="block space-y-1.5">
        <span className="text-xs text-muted-foreground">{rotulo}</span>
        <Input type={ehSenha && visivel ? "text" : type} className={cn("h-11 rounded-xl bg-papel px-3.5", ehSenha && "pr-12")} {...props} />
      </label>
      {ehSenha && (
        <button
          type="button"
          onClick={() => setVisivel(!visivel)}
          aria-label={visivel ? "esconder senha" : "mostrar senha"}
          className="absolute right-0 bottom-0 flex size-11 items-center justify-center text-muted-foreground hover:text-ebano"
        >
          <Olho className="size-4" />
        </button>
      )}
    </div>
  );
}
