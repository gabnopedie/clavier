import { Link } from "react-router-dom";

export function Menu() {
  return (
    <nav className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-sm text-muted-foreground">
      <Link to="/" className="font-heading text-xl italic text-ebano">
        clavier<span className="text-ouro not-italic">.</span>
      </Link>
      <span>análise de partituras</span>
    </nav>
  );
}
