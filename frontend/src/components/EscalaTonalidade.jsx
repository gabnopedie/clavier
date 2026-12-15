import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { montarEscala } from "@/lib/escala";
import { destravarAudio, tocarNota } from "@/lib/som";

const BRANCAS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
const PRETAS = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5], [13, 7], [15, 8], [18, 10], [20, 11], [22, 12]];

export function EscalaTonalidade({ tonalidade }) {
  const { notas, tipo } = montarEscala(tonalidade);
  const [tocando, setTocando] = useState(null);
  const temporizadores = useRef([]);

  useEffect(() => () => temporizadores.current.forEach(clearTimeout), []);

  function ouvir() {
    destravarAudio();
    temporizadores.current.forEach(clearTimeout);
    const sequencia = [...notas, ...notas.slice(0, -1).reverse()];
    const passo = 0.32;
    sequencia.forEach((nota, i) => {
      tocarNota(nota.semitom, i * passo);
      temporizadores.current.push(setTimeout(() => setTocando(nota.semitom), i * passo * 1000));
    });
    temporizadores.current.push(setTimeout(() => setTocando(null), sequencia.length * passo * 1000 + 200));
  }

  const naEscala = new Map(notas.map((n) => [n.semitom, n.nome]));

  return (
    <div className="space-y-4 superficie moldura rounded-2xl p-5">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-heading text-3xl text-ebano">a escala da peça</h2>
          <p className="text-xs text-muted-foreground">{tipo} de {tonalidade.nome.replace(/ (maior|menor)$/, "")}</p>
        </div>
        <button type="button" onClick={ouvir} className="flutuante shrink-0 rounded-full bg-ebano px-4 py-2 text-xs text-marfim">
          ouvir
        </button>
      </div>

      <div className="relative flex h-28 overflow-hidden rounded-xl sm:h-36 border border-border">
        {BRANCAS.map((semitom) => (
          <div
            key={semitom}
            className={cn(
              "flex flex-1 items-end justify-center border-r border-black/10 pb-1.5 transition-colors duration-150 last:border-r-0",
              tocando === semitom ? "bg-ouro" : naEscala.has(semitom) ? "bg-[#EBDDB8]" : "bg-tecla-branca"
            )}
          >
            {naEscala.has(semitom) && <span className="text-[9px] font-medium text-tecla-preta sm:text-[11px]">{naEscala.get(semitom)}</span>}
          </div>
        ))}
        {PRETAS.map(([semitom, depoisDe]) => (
          <motion.div
            key={semitom}
            animate={{ y: tocando === semitom ? 2 : 0 }}
            className={cn(
              "absolute top-0 flex h-[58%] w-[4.6%] items-end justify-center rounded-b-sm pb-1",
              tocando === semitom ? "bg-ouro" : naEscala.has(semitom) ? "bg-[#6b5426]" : "bg-tecla-preta"
            )}
            style={{ left: `${((depoisDe + 1) * 100) / BRANCAS.length - 2.3}%` }}
          >
            {naEscala.has(semitom) && <span className="text-[8px] text-tecla-branca sm:text-[11px]">{naEscala.get(semitom)}</span>}
          </motion.div>
        ))}
      </div>

      <p className="text-center text-sm tracking-wide text-ebano">{notas.map((n) => n.nome).join(" · ")}</p>
    </div>
  );
}
