import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { podeUsar3d } from "@/lib/aparelho";
import pavaneClara from "@/assets/pavane-clara.webp";
import pavaneEscura from "@/assets/pavane-escura.webp";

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
    <div role="img" aria-label="início da pavane pour une infante défunte, de maurice ravel, na edição de 1900" className="h-full w-full overflow-hidden">
      <div className="animate-[descer_120s_linear_infinite] motion-reduce:animate-none">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcSet={pavaneEscura} />
          <img src={pavaneClara} alt="" className="block w-full min-w-[640px]" />
        </picture>
        <picture>
          <source media="(prefers-color-scheme: dark)" srcSet={pavaneEscura} />
          <img src={pavaneClara} alt="" className="block w-full min-w-[640px]" />
        </picture>
      </div>
    </div>
  );

  return (
    <div ref={caixa} className={cn("relative", className)}>
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)]">
        <div className="absolute inset-0">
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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_35%_at_22%_82%,rgb(42_33_24/0.3),transparent)] dark:bg-[radial-gradient(ellipse_45%_35%_at_22%_82%,rgb(0_0_0/0.45),transparent)]" />
      </div>
    </div>
  );
}
