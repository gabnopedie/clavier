export function CartaoCompositor({ compositor }) {
  if (!compositor) return null;
  const resumo = compositor.resumo?.length > 420 ? `${compositor.resumo.slice(0, 420).trim()}…` : compositor.resumo;

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-papel">
      <div className="flex gap-4 p-5">
        {compositor.foto ? (
          <img src={compositor.foto} alt={compositor.nome} className="h-28 w-24 shrink-0 rounded-xl object-cover grayscale-[30%] sepia-[20%]" />
        ) : (
          <div className="flex h-28 w-24 shrink-0 items-center justify-center rounded-xl bg-marfim font-heading text-4xl text-ouro italic">
            {compositor.nome[0]}
          </div>
        )}
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">quem compôs</p>
          <h2 className="font-heading text-3xl leading-tight text-ebano">{compositor.nome.toLowerCase()}</h2>
          {compositor.periodoNome && <p className="text-xs font-medium text-ouro">{compositor.periodoNome}</p>}
        </div>
      </div>
      {resumo && (
        <div className="space-y-2 border-t border-border px-5 py-4">
          <p className="text-sm leading-relaxed text-ebano/90">{resumo}</p>
          {compositor.link && (
            <a href={compositor.link} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-ebano">
              ler mais na wikipédia
            </a>
          )}
        </div>
      )}
    </section>
  );
}
