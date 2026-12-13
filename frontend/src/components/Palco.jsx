import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { podeUsar3d } from "@/lib/aparelho";
import pavane from "@/assets/pavane.webp";

const FolhaDaPavane = lazy(() => import("@/components/FolhaDaPavane").then((m) => ({ default: m.FolhaDaPavane })));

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
    <div
      role="img"
      aria-label="início da pavane pour une infante défunte, de maurice ravel, na edição de 1900"
      className="h-full w-full bg-cover bg-top"
      style={{ backgroundImage: `url(${pavane})` }}
    />
  );

  return (
    <div ref={caixa} className={cn("relative", className)}>
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent_100%)]">
        {usar3d ? (
          <ProtecaoDoPalco reserva={reserva}>
            <Suspense fallback={null}>
              <FolhaDaPavane rolagem={rolagem} ativo={ativo} onPesado={() => setUsar3d(false)} />
            </Suspense>
          </ProtecaoDoPalco>
        ) : (
          reserva
        )}
      </div>
    </div>
  );
}
