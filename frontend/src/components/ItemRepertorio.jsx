import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SeloRelacao } from "@/components/SeloRelacao";
import { STATUS, relacaoParaProfessor, rotuloNivel } from "@/lib/niveis";

export function ItemRepertorio({ item, visao, onStatus }) {
  const ehAluno = visao === "aluno";

  return (
    <article className="space-y-3 rounded-2xl border border-border bg-papel p-4">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/analises/${item.analise.id}`} className="group">
          <p className="font-heading text-2xl leading-tight text-ebano group-hover:underline">{item.analise.titulo.toLowerCase()}</p>
          <p className="text-xs text-muted-foreground">
            {item.analise.compositor ? `${item.analise.compositor.toLowerCase()} · ` : ""}
            {ehAluno ? `enviada por ${item.professor.nome}` : `para ${item.aluno.nome} (${rotuloNivel(item.aluno.nivel)})`}
          </p>
        </Link>
        <SeloRelacao relacao={ehAluno ? item.paraOAluno : relacaoParaProfessor(item.paraOAluno)} className="shrink-0" />
      </div>

      {item.mensagem && (
        <p className="rounded-xl bg-marfim px-3 py-2 text-sm text-ebano italic">“{item.mensagem}”</p>
      )}

      {ehAluno ? (
        <div className="grid grid-cols-3 gap-1.5">
          {Object.entries(STATUS).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              onClick={() => onStatus(item.id, valor)}
              className={cn(
                "rounded-lg border py-1.5 text-xs transition",
                item.status === valor ? "border-ebano bg-ebano text-marfim" : "border-border text-muted-foreground hover:border-ouro"
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          situação: <span className="font-medium text-ebano">{STATUS[item.status]}</span>
        </p>
      )}
    </article>
  );
}
