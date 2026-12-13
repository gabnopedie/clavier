import { motion } from "motion/react";

const BRANCAS = 14;
const PRETAS = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];

export function Teclado() {
  return (
    <div className="relative flex h-28 overflow-hidden rounded-2xl border border-border bg-tecla-branca sm:h-36 lg:h-44">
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
