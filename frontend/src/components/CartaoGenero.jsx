export function CartaoGenero({ genero }) {
  return (
    <div className="superficie space-y-2 rounded-2xl border border-border bg-papel p-5">
      <p className="text-xs text-muted-foreground">gênero</p>
      <p className="font-heading text-3xl leading-tight text-ebano">{genero.nome}</p>
      <p className="text-sm leading-relaxed text-ebano/90">{genero.historia}</p>
      <a href={genero.link} target="_blank" rel="noreferrer" className="inline-block text-xs text-muted-foreground underline underline-offset-4 hover:text-ouro">
        ler mais sobre o gênero na wikipédia
      </a>
    </div>
  );
}
