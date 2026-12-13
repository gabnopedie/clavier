import { Link } from "react-router-dom";

export function NaoEncontrada() {
  return (
    <div className="space-y-4 pt-10 text-center">
      <p className="font-heading text-4xl text-ebano italic">página não encontrada</p>
      <Link to="/" className="text-sm text-muted-foreground hover:text-ebano">
        voltar ao início
      </Link>
    </div>
  );
}
