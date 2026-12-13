import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function Metronomo({ bpmInicial = 80, tempos = 4 }) {
  const [bpm, setBpm] = useState(bpmInicial);
  const [tocando, setTocando] = useState(false);
  const [batida, setBatida] = useState(-1);
  const audio = useRef(null);

  useEffect(() => {
    if (!tocando) return;
    audio.current ??= new AudioContext();
    const contexto = audio.current;
    let contagem = 0;

    function clique() {
      const forte = contagem % tempos === 0;
      const oscilador = contexto.createOscillator();
      const volume = contexto.createGain();
      oscilador.frequency.value = forte ? 1320 : 880;
      volume.gain.setValueAtTime(forte ? 0.5 : 0.3, contexto.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, contexto.currentTime + 0.08);
      oscilador.connect(volume).connect(contexto.destination);
      oscilador.start();
      oscilador.stop(contexto.currentTime + 0.09);
      setBatida(contagem % tempos);
      contagem += 1;
    }

    clique();
    const intervalo = setInterval(clique, 60000 / bpm);
    return () => {
      clearInterval(intervalo);
      setBatida(-1);
    };
  }, [tocando, bpm, tempos]);

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-papel p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-3xl text-ebano">metrônomo</h2>
        <div className="flex gap-1.5">
          {Array.from({ length: tempos }).map((_, i) => (
            <motion.span
              key={i}
              animate={{ scale: batida === i ? 1.5 : 1 }}
              transition={{ duration: 0.08 }}
              className={cn("size-2.5 rounded-full", batida === i ? (i === 0 ? "bg-ouro" : "bg-ebano") : "bg-border")}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setBpm((b) => Math.max(30, b - 5))} className="size-10 rounded-full border border-border text-lg text-ebano">−</button>
        <div className="flex-1 text-center">
          <span className="font-heading text-5xl text-ebano">{bpm}</span>
          <span className="ml-1 text-xs text-muted-foreground">bpm</span>
        </div>
        <button type="button" onClick={() => setBpm((b) => Math.min(220, b + 5))} className="size-10 rounded-full border border-border text-lg text-ebano">+</button>
      </div>
      <input
        type="range"
        min="30"
        max="220"
        value={bpm}
        onChange={(e) => setBpm(Number(e.target.value))}
        className="w-full accent-ouro"
        aria-label="andamento do metrônomo"
      />
      <button
        type="button"
        onClick={() => setTocando((t) => !t)}
        className={cn("h-11 w-full rounded-xl text-sm font-medium transition", tocando ? "bg-ouro text-ebano" : "bg-ebano text-marfim")}
      >
        {tocando ? "parar" : "tocar"}
      </button>
    </div>
  );
}
