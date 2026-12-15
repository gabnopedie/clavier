import { useState } from "react";
import { DesenhoSinal } from "@/components/DesenhoMusical";

function Termo({ item }) {
  return (
    <li className="superficie flex items-center gap-4 rounded-xl px-3 py-3 text-sm">
      {item.chave && (
        <div className="w-24 shrink-0 rounded-lg bg-ebano p-1.5 text-marfim">
          <DesenhoSinal item={item} className="h-auto w-full" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-heading text-lg text-ebano">{item.termo}</span>
          {item.vezes && <span className="shrink-0 text-xs text-muted-foreground">{item.vezes}×</span>}
        </p>
        <p className="text-ebano/80">{item.significado}</p>
      </div>
    </li>
  );
}

export function Glossario({ itens }) {
  const [tudo, setTudo] = useState(false);
  const simbolos = itens.filter((item) => item.tipo === "símbolo" || (item.tipo === "dinâmica" && item.vezes));
  const termos = itens.filter((item) => !simbolos.includes(item));
  const visiveis = tudo ? simbolos : simbolos.slice(0, 6);

  return (
    <div className="space-y-5">
      {simbolos.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">sinais encontrados na partitura</p>
          <ul className="space-y-2">
            {visiveis.map((item) => (
              <Termo key={item.termo} item={item} />
            ))}
          </ul>
          {simbolos.length > 6 && (
            <button type="button" onClick={() => setTudo(!tudo)} className="text-xs text-muted-foreground underline underline-offset-4 hover:text-ouro">
              {tudo ? "mostrar menos" : `ver os ${simbolos.length} sinais`}
            </button>
          )}
        </div>
      )}
      {termos.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">palavras escritas na partitura</p>
          <ul className="space-y-2">
            {termos.map((item) => (
              <Termo key={item.termo} item={item} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
