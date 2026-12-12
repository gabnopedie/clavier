import { motion } from "motion/react";

const BRANCAS = 14;
// numa oitava há tecla preta depois de dó, ré, fá, sol e lá (brancas 0, 1, 3, 4 e 5)
const PRETAS = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12];

export function Teclado() {
  return (
    <div className="relative flex h-14 overflow-hidden rounded-xl border border-border bg-papel">
      {Array.from({ length: BRANCAS }).map((_, i) => (
        <div key={i} className="flex-1 border-r border-border last:border-r-0" />
      ))}
      {PRETAS.map((i, ordem) => (
        <motion.div
          key={`preta-${i}`}
          className="absolute top-0 h-[60%] w-[4.4%] rounded-b-sm bg-ebano"
          style={{ left: `${((i + 1) * 100) / BRANCAS - 2.2}%` }}
          initial={{ y: "-100%" }}
          animate={{ y: 0 }}
          transition={{ delay: 0.15 + ordem * 0.05, duration: 0.4, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
