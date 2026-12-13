import { useLocation } from "react-router-dom";
import pavane from "@/assets/pavane.webp";

export function FundoPartitura() {
  const { pathname } = useLocation();
  if (pathname === "/boas-vindas") return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="papel-envelhecido animate-[descer_90s_linear_infinite] opacity-[0.32] mix-blend-multiply motion-reduce:animate-none dark:opacity-[0.36] dark:mix-blend-screen">
        <img src={pavane} alt="" className="block w-full min-w-[720px]" />
        <img src={pavane} alt="" className="block w-full min-w-[720px]" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_45%,color-mix(in_oklch,var(--marfim)_55%,transparent)_30%,transparent_100%)]" />
    </div>
  );
}
