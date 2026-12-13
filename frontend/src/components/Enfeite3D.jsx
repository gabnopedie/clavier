import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { podeUsar3d } from "@/lib/aparelho";

const CenaDoEnfeite = lazy(() => import("@/components/CenaDoEnfeite").then((m) => ({ default: m.CenaDoEnfeite })));

class ProtecaoDoEnfeite extends Component {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    return this.state.falhou ? null : this.props.children;
  }
}

export function Enfeite3D({ forma, className }) {
  const caixa = useRef(null);
  const [ativo, setAtivo] = useState(true);
  const [usar3d] = useState(podeUsar3d);

  useEffect(() => {
    const elemento = caixa.current;
    if (!elemento) return;
    const observador = new IntersectionObserver(([entrada]) => setAtivo(entrada.isIntersecting));
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  if (!usar3d) return null;

  return (
    <div ref={caixa} aria-hidden="true" className={cn("pointer-events-none size-28 shrink-0 sm:size-36", className)}>
      <ProtecaoDoEnfeite>
        <Suspense fallback={null}>
          <CenaDoEnfeite forma={forma} ativo={ativo} />
        </Suspense>
      </ProtecaoDoEnfeite>
    </div>
  );
}
