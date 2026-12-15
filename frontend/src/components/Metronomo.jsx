import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { destravarAudio, relogioDoAudio, tocarEstalo } from "@/lib/som";
import { acentosDoCompasso, opcoesDeCompasso } from "@/lib/compassos";
import { nomeDoAndamento } from "@/lib/andamentos";

const TAMANHOS = { forte: "size-3", medio: "size-2.5", fraco: "size-2" };

export function Metronomo({ bpmInicial = 80, compassoInicial = "4/4" }) {
  const [bpm, setBpm] = useState(bpmInicial);
  const [compasso, setCompasso] = useState(compassoInicial);
  const [tocando, setTocando] = useState(false);
  const [batida, setBatida] = useState(-1);
  const acentos = acentosDoCompasso(compasso);
  const andamento = nomeDoAndamento(bpm);

  useEffect(() => {
    if (!tocando) return;
    const marcas = acentosDoCompasso(compasso);
    const intervaloDaBatida = 60 / bpm;
    const esperas = new Set();
    let proxima = relogioDoAudio() + 0.06;
    let contagem = 0;

    const relogio = setInterval(() => {
      const agora = relogioDoAudio();
      while (proxima < agora + 0.12) {
        const posicao = contagem % marcas.length;
        tocarEstalo(proxima, marcas[posicao], contagem % 2 === 0);
        const espera = setTimeout(
          () => {
            esperas.delete(espera);
            setBatida(posicao);
          },
          Math.max(0, (proxima - agora) * 1000),
        );
        esperas.add(espera);
        proxima += intervaloDaBatida;
        contagem += 1;
      }
    }, 25);

    return () => {
      clearInterval(relogio);
      esperas.forEach(clearTimeout);
      setBatida(-1);
    };
  }, [tocando, bpm, compasso]);

  return (
    <div className="space-y-4 superficie moldura rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-3xl text-ebano">metrônomo</h2>
        <div className="flex items-center gap-1.5">
          {acentos.map((acento, i) => (
            <motion.span
              key={`${compasso}-${i}`}
              animate={{ scale: batida === i ? 1.6 : 1 }}
              transition={{ duration: 0.08 }}
              className={cn("rounded-full", TAMANHOS[acento], i > 0 && i % 3 === 0 && compasso.endsWith("/8") && "ml-2", batida === i ? (acento === "forte" ? "bg-ouro" : "bg-ebano") : "bg-border")}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="compasso">
        {opcoesDeCompasso(compassoInicial).map((formula) => (
          <button
            key={formula}
            type="button"
            role="radio"
            aria-checked={compasso === formula}
            onClick={() => setCompasso(formula)}
            className={cn(
              "min-w-12 flex-1 rounded-lg border px-2 py-1.5 font-heading text-xl italic transition",
              compasso === formula ? "tecla border-ebano bg-ebano text-marfim" : "tecla-clara border-border bg-papel text-ebano",
            )}
          >
            {formula}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setBpm((b) => Math.max(30, b - 5))} className="tecla-clara size-10 rounded-full border border-border bg-papel text-lg text-ebano">
          −
        </button>
        <div className="flex-1 text-center">
          <span className="font-heading text-5xl text-ebano">{bpm}</span>
          <span className="ml-1 text-xs text-muted-foreground">bpm</span>
          <div className="relative h-12 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={andamento.nome}
                initial={{ opacity: 0, y: 14, rotateX: -60 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -14, rotateX: 60 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 400 }}
              >
                <p className="font-heading text-2xl leading-tight text-ouro italic">{andamento.nome}</p>
                <p className="text-[11px] text-muted-foreground">{andamento.sentido}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <button type="button" onClick={() => setBpm((b) => Math.min(220, b + 5))} className="tecla-clara size-10 rounded-full border border-border bg-papel text-lg text-ebano">
          +
        </button>
      </div>
      <input type="range" min="30" max="220" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full accent-ouro" aria-label="andamento do metrônomo" />
      <button
        type="button"
        onClick={() => {
          destravarAudio();
          setTocando((t) => !t);
        }}
        className={cn("h-11 w-full rounded-xl text-sm font-medium transition", tocando ? "tecla bg-ouro text-ebano" : "tecla bg-ebano text-marfim")}
      >
        {tocando ? "parar" : "tocar"}
      </button>
    </div>
  );
}
