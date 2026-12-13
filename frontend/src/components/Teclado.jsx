import { Component, Suspense, lazy } from "react";
import { motion } from "motion/react";

const Teclado3D = lazy(() => import("@/components/Teclado3D"));

const BRANCAS = 14;
const PRETAS = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];

function suportaWebgl() {
  try {
    const tela = document.createElement("canvas");
    return Boolean(tela.getContext("webgl2") || tela.getContext("webgl"));
  } catch {
    return false;
  }
}

function TecladoPlano() {
  return (
    <div className="relative flex h-full overflow-hidden rounded-2xl border border-border bg-tecla-branca">
      {Array.from({ length: BRANCAS }).map((_, i) => (
        <div key={i} className="flex-1 border-r border-black/10 last:border-r-0" />
      ))}
      {PRETAS.map((i, ordem) => (
        <motion.div
          key={`preta-${i}`}
          className="absolute top-0 h-[60%] w-[4.4%] rounded-b-md bg-tecla-preta"
          style={{ left: `${((i + 1) * 100) / BRANCAS - 2.2}%` }}
          initial={{ y: "-100%" }}
          animate={{ y: 0 }}
          transition={{ delay: 0.4 + ordem * 0.22, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </div>
  );
}

class ProtecaoDoTeclado extends Component {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    return this.state.falhou ? <TecladoPlano /> : this.props.children;
  }
}

export function Teclado() {
  const usar3d = typeof window !== "undefined" && suportaWebgl();

  return (
    <div className="h-36 sm:h-48 lg:h-56">
      {usar3d ? (
        <ProtecaoDoTeclado>
          <Suspense fallback={<TecladoPlano />}>
            <Teclado3D />
          </Suspense>
        </ProtecaoDoTeclado>
      ) : (
        <TecladoPlano />
      )}
    </div>
  );
}
