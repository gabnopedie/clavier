import { useLocation } from "react-router-dom";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";

export function FundoPartitura() {
  const { pathname } = useLocation();
  const { usuario } = useAutenticacao();
  if (pathname === "/" && !usuario) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden [container-type:size]">
      <div className="fundo-pavane">
        <div className="fundo-claro dark:opacity-0" />
        <div className="fundo-escuro opacity-0 dark:opacity-100" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_45%,color-mix(in_oklch,var(--marfim)_55%,transparent)_30%,transparent_100%)]" />
    </div>
  );
}
