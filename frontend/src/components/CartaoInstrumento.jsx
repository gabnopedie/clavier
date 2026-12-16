import { DesenhoInstrumento } from "@/components/DesenhoInstrumento";

export function CartaoInstrumento({ instrumento }) {
  return (
    <div className="superficie flex items-center gap-5 rounded-2xl border border-border bg-papel p-5">
      <div className="flex shrink-0 flex-col items-center gap-1">
        <div className="flutuante flex size-24 items-center justify-center rounded-2xl bg-[#2A2118] p-4 text-[#C9A55C]">
          <DesenhoInstrumento chave={instrumento.chave} className="block h-full w-full" />
        </div>
        <p className="text-[6px] leading-none text-muted-foreground/40">game-icons.net · cc by 3.0</p>
      </div>
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">escrita para</p>
          <span className="rounded-full border border-ouro/60 px-2 py-0.5 text-[10px] font-medium tracking-wider text-ouro uppercase">beta</span>
        </div>
        <p className="font-heading text-3xl leading-tight text-ebano">{instrumento.nome}</p>
        <p className="text-sm text-muted-foreground">
          {instrumento.exemplos ? `pode ser ${instrumento.exemplos}. ` : ""}identificado por: {instrumento.motivo}.
        </p>
        {instrumento.partes?.length > 1 && <p className="text-xs text-muted-foreground">partes: {instrumento.partes.join(", ")}</p>}
      </div>
    </div>
  );
}
