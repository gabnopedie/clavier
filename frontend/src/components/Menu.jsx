import { Link, NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";

const estilo = ({ isActive }) => cn("transition hover:text-ebano", isActive && "text-ebano");

export function Menu() {
  const { usuario, sair } = useAutenticacao();

  return (
    <nav className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-sm text-muted-foreground">
      <Link to="/" className="font-heading text-xl italic text-ebano">
        clavier<span className="text-ouro not-italic">.</span>
      </Link>
      {usuario ? (
        <div className="flex items-center gap-4">
          <NavLink to="/" end className={estilo}>analisar</NavLink>
          {usuario.perfil === "professor" ? (
            <NavLink to="/turma" className={estilo}>turma</NavLink>
          ) : (
            <NavLink to="/repertorio" className={estilo}>repertório</NavLink>
          )}
          <button type="button" onClick={sair} className="transition hover:text-ebano">sair</button>
        </div>
      ) : (
        <span>análise de partituras</span>
      )}
    </nav>
  );
}
