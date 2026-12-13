import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";

const FORMATOS = [".pdf", ".musicxml", ".xml", ".mxl"];

export function AvisoNaoPartitura({ detalhe, titulo = "este arquivo não é uma partitura.", onFechar }) {
  const botao = useRef(null);

  useEffect(() => {
    if (!detalhe) return undefined;
    botao.current?.focus();
    const fecharComEsc = (e) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [detalhe, onFechar]);

  return (
    <AnimatePresence>
      {detalhe && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ebano/70 p-5 backdrop-blur-sm"
          onClick={onFechar}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="aviso-titulo"
            aria-describedby="aviso-detalhe"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-6 rounded-3xl border-2 border-destructive bg-papel p-8 text-center shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] sm:p-10"
          >
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive font-heading text-4xl text-white">!</div>
            <div className="space-y-3">
              <p className="rotulo text-destructive">atenção!</p>
              <h2 id="aviso-titulo" className="font-heading text-4xl leading-tight text-ebano sm:text-5xl">
                {titulo}
              </h2>
              <p id="aviso-detalhe" className="text-muted-foreground">
                {detalhe}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-ebano">o clavier aceita apenas:</p>
              <ul className="flex flex-wrap justify-center gap-2">
                {FORMATOS.map((formato) => (
                  <li key={formato} className="rounded-full border border-ouro/60 px-3 py-1 text-sm text-ebano">
                    {formato}
                  </li>
                ))}
              </ul>
            </div>
            <Button ref={botao} onClick={onFechar} className="h-12 w-full rounded-xl text-base">
              escolher outro arquivo
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
