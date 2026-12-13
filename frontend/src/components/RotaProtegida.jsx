import { Navigate } from "react-router-dom";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";

export function RotaProtegida({ perfil, children }) {
  const { usuario, carregando } = useAutenticacao();

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;
  if (!usuario) return <Navigate to="/boas-vindas" replace />;
  if (perfil && usuario.perfil !== perfil) return <Navigate to="/" replace />;
  return children;
}
