import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Teclado } from "@/components/Teclado";
import { podeUsar3d } from "@/lib/aparelho";

const PalcoPiano = lazy(() => import("@/components/PalcoPiano").then((m) => ({ default: m.PalcoPiano })));

class ProtecaoDoPalco extends Component {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    return this.state.falhou ? this.props.reserva : this.props.children;
  }
}

export function Palco({ className }) {
  const caixa = useRef(null);
  const rolagem = useRef(0);
  const [usar3d, setUsar3d] = useState(podeUsar3d);
  const [ativo, setAtivo] = useState(true);
  const [dpr, setDpr] = useState([1, 1.5]);

  useEffect(() => {
    const elemento = caixa.current;
    if (!elemento) return;
    const observador = new IntersectionObserver(([entrada]) => setAtivo(entrada.isIntersecting));
    observador.observe(elemento);
    function rolar() {
      rolagem.current = Math.min(window.scrollY / (elemento.offsetHeight || 1), 1);
    }
    window.addEventListener("scroll", rolar, { passive: true });
    return () => {
      observador.disconnect();
      window.removeEventListener("scroll", rolar);
    };
  }, []);

  const reserva = (
    <div className="mx-auto flex h-full max-w-6xl items-center px-5 sm:px-8 lg:px-12">
      <div className="w-full">
        <Teclado />
      </div>
    </div>
  );

  return (
    <div ref={caixa} className={cn("relative", className)}>
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)]">
        {usar3d ? (
          <ProtecaoDoPalco reserva={reserva}>
            <Suspense fallback={null}>
              <PalcoPiano rolagem={rolagem} ativo={ativo} dpr={dpr} onLento={() => setDpr(1)} onPesado={() => setUsar3d(false)} />
            </Suspense>
          </ProtecaoDoPalco>
        ) : (
          reserva
        )}
      </div>
    </div>
  );
}
