export function CartaoCompositor({ compositor }) {
  if (!compositor) return null;
  const resumo = compositor.resumo?.length > 420 ? `${compositor.resumo.slice(0, 420).trim()}…` : compositor.resumo;

  return (
    <section className="overflow-hidden superficie moldura rounded-2xl">
      <div className="space-y-1 p-5">
        <p className="text-xs text-muted-foreground">quem compôs</p>
        <h2 className="font-heading text-3xl leading-tight text-ebano">{compositor.nome.toLowerCase()}</h2>
        {compositor.periodoNome && <p className="text-xs font-medium text-ouro">{compositor.periodoNome}</p>}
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
