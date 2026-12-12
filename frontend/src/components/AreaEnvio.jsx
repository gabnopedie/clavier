import { useState } from "react";
import { cn } from "@/lib/utils";

export function AreaEnvio({ arquivo, onSelecionar }) {
  const [arrastando, setArrastando] = useState(false);

  function soltar(e) {
    e.preventDefault();
    setArrastando(false);
    const solto = e.dataTransfer.files?.[0];
    if (solto) onSelecionar(solto);
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setArrastando(true);
      }}
      onDragLeave={() => setArrastando(false)}
      onDrop={soltar}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-papel px-6 py-10 text-center transition",
        arrastando && "border-ouro bg-marfim"
      )}
    >
      <input
        type="file"
        accept=".musicxml,.xml,.mxl"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && onSelecionar(e.target.files[0])}
      />
      {arquivo ? (
        <>
          <span className="font-heading text-2xl text-ebano">{arquivo.name}</span>
          <span className="text-xs text-muted-foreground">toque para trocar o arquivo</span>
        </>
      ) : (
        <>
          <span className="font-heading text-2xl text-ebano">escolha uma partitura</span>
          <span className="text-sm text-muted-foreground">arquivos .musicxml, .xml ou .mxl, até 5 mb</span>
        </>
      )}
    </label>
  );
}
