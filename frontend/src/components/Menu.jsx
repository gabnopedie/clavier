import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { Avatar } from "@/components/Avatar";
import { Marca } from "@/components/Marca";

const estilo = ({ isActive }) => cn("transition hover:text-ebano", isActive && "text-ebano");

export function Menu() {
  const { usuario } = useAutenticacao();
  const { pathname } = useLocation();
  const marcaNaTela = pathname === "/boas-vindas" || (pathname === "/" && usuario);

  if (pathname === "/boas-vindas" && !usuario) return null;

  return (
    <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:px-12 pt-[max(1.25rem,calc(env(safe-area-inset-top)+0.75rem))] text-sm text-muted-foreground">
      <Link to="/" className={cn("font-heading text-xl italic text-ebano", marcaNaTela && "invisible")} aria-hidden={marcaNaTela}>
        <Marca />
      </Link>
      {usuario ? (
        <div className="flex items-center gap-4 sm:gap-6">
          <NavLink to="/" end className={estilo}>
            analisar
          </NavLink>
          {usuario.perfil === "professor" ? (
            <NavLink to="/turma" className={estilo}>
              turma
            </NavLink>
          ) : (
            <NavLink to="/repertorio" className={estilo}>
              repertório
            </NavLink>
          )}
          <Link to="/perfil" aria-label="meu perfil">
            <Avatar nome={usuario.nome} foto={usuario.foto} className="size-8 text-sm" />
          </Link>
        </div>
      ) : null}
    </nav>
  );
}
