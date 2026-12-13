import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { montarEscala } from "@/lib/escala";

const BRANCAS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
const PRETAS = [[1, 0], [3, 1], [6, 3], [8, 4], [10, 5], [13, 7], [15, 8], [18, 10], [20, 11], [22, 12]];

function tocarNota(contexto, semitom, inicio) {
  const frequencia = 261.63 * 2 ** (semitom / 12);
  const volume = contexto.createGain();
  volume.gain.setValueAtTime(0.0001, inicio);
  volume.gain.exponentialRampToValueAtTime(0.35, inicio + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.9);
  volume.connect(contexto.destination);
  for (const [tipo, multiplo] of [["triangle", 1], ["sine", 2]]) {
    const oscilador = contexto.createOscillator();
    oscilador.type = tipo;
    oscilador.frequency.value = frequencia * multiplo;
    oscilador.connect(volume);
    oscilador.start(inicio);
    oscilador.stop(inicio + 1);
  }
}

export function EscalaTonalidade({ tonalidade }) {
  const { notas, tipo } = montarEscala(tonalidade);
  const [tocando, setTocando] = useState(null);
  const audio = useRef(null);
  const temporizadores = useRef([]);

  useEffect(() => () => temporizadores.current.forEach(clearTimeout), []);

  function ouvir() {
    audio.current ??= new AudioContext();
    temporizadores.current.forEach(clearTimeout);
    const sequencia = [...notas, ...notas.slice(0, -1).reverse()];
    const passo = 0.32;
    sequencia.forEach((nota, i) => {
      tocarNota(audio.current, nota.semitom, audio.current.currentTime + i * passo);
      temporizadores.current.push(setTimeout(() => setTocando(nota.semitom), i * passo * 1000));
    });
    temporizadores.current.push(setTimeout(() => setTocando(null), sequencia.length * passo * 1000 + 200));
  }

  const naEscala = new Map(notas.map((n) => [n.semitom, n.nome]));

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-papel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-heading text-3xl text-ebano">a escala da peça</h2>
          <p className="text-xs text-muted-foreground">{tipo} de {tonalidade.nome.replace(/ (maior|menor)$/, "")}</p>
        </div>
        <button type="button" onClick={ouvir} className="shrink-0 rounded-full bg-ebano px-4 py-2 text-xs text-marfim">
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
            {naEscala.has(semitom) && <span className="text-[8px] text-tecla-branca sm:text-[10px]">{naEscala.get(semitom)}</span>}
          </motion.div>
        ))}
      </div>

      <p className="text-center text-sm tracking-wide text-ebano">{notas.map((n) => n.nome).join(" · ")}</p>
    </div>
  );
}
