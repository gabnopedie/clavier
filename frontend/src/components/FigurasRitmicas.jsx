import { DesenhoFigura } from "@/components/DesenhoMusical";

const FIGURAS = [
  ["whole", "semibreve", "vale 4 semínimas"],
  ["half", "mínima", "vale 2 semínimas"],
  ["quarter", "semínima", "a referência"],
  ["eighth", "colcheia", "metade da semínima"],
  ["16th", "semicolcheia", "1/4 da semínima"],
  ["32nd", "fusa", "1/8 da semínima"],
  ["64th", "semifusa", "1/16 da semínima"],
];

export function FigurasRitmicas({ figuras, pausas }) {
  const linhas = FIGURAS.filter(([chave]) => figuras[chave]);
  const maior = Math.max(...linhas.map(([chave]) => figuras[chave]));
  const total = linhas.reduce((soma, [chave]) => soma + figuras[chave], 0);
  const principal = linhas.find(([chave]) => figuras[chave] === maior);

  return (
    <div className="superficie space-y-3 rounded-2xl border border-border bg-papel p-5">
      <p className="text-sm text-ebano">
        a figura que mais aparece é a <strong>{principal[1]}</strong>: ela dá o passo da peça. conte bem esse valor antes de acelerar.
      </p>
      <ul className="space-y-2">
        {linhas.map(([chave, nome, valor]) => (
          <li key={chave} className="grid grid-cols-[3.5rem_7rem_1fr_2.5rem] items-center gap-3 text-sm">
            <span className="rounded-lg bg-ebano p-1 text-marfim">
              <DesenhoFigura figura={chave} className="h-auto w-full" />
            </span>
            <span className="text-ebano">
              {nome} <span className="block text-[11px] text-muted-foreground">{valor}</span>
            </span>
            <span className="h-2 rounded-full bg-border">
              <span className="block h-2 rounded-full bg-ouro" style={{ width: `${(figuras[chave] / maior) * 100}%` }} />
            </span>
            <span className="text-right text-ebano tabular-nums">{figuras[chave]}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {total} figuras de som{pausas ? ` e ${pausas} pausas` : ""}. notas tocadas juntas num acorde contam como uma figura só.
      </p>
    </div>
  );
}
