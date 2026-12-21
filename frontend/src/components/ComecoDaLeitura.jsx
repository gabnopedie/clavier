const LINHAS = [
  ["peça", "titulo"],
  ["compositor", "compositor"],
  ["armadura", "armadura"],
  ["compasso", "compasso"],
];

export function ComecoDaLeitura({ progresso, podeSair }) {
  if (!progresso?.paginas || progresso.paginas <= 3) return null;
  const { comeco, pagina, paginas } = progresso;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-papel p-4">
      <div className="h-1 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-ouro transition-all duration-1000" style={{ width: `${Math.max(4, (pagina / paginas) * 100)}%` }} />
      </div>
      {comeco && (
        <dl>
          {LINHAS.filter(([, campo]) => comeco[campo]).map(([nome, campo]) => (
            <div key={campo} className="flex items-baseline justify-between gap-4 py-1">
              <dt className="text-xs text-muted-foreground">{nome}</dt>
              <dd className="text-right font-heading text-lg text-ebano">{comeco[campo]}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-center text-xs text-muted-foreground">
        {podeSair
          ? "é uma obra longa. pode usar o resto do app: quando terminar, ela aparece nas análises recentes."
          : "é uma obra longa e pode levar alguns minutos. deixe esta página aberta."}
      </p>
    </div>
  );
}
