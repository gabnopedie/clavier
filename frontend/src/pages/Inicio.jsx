import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { BoasVindas } from "@/pages/BoasVindas";
import { EnviarPartitura } from "@/pages/EnviarPartitura";

export function Inicio() {
  const { usuario, carregando } = useAutenticacao();

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;
  return usuario ? <EnviarPartitura /> : <BoasVindas />;
}
