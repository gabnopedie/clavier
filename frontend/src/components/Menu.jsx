import { Link } from "react-router-dom";

export function Menu() {
  return (
    <nav className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 pt-5 text-sm text-muted-foreground">
      <Link to="/" className="font-heading text-xl italic text-ebano">
        clavier
      </Link>
      <span>j. s. bach · teclado</span>
    </nav>
  );
}
