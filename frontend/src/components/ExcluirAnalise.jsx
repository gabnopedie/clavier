import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { excluirAnalise } from "@/services/analiseService";
import { consultas } from "@/lib/consultas";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { cn } from "@/lib/utils";

export function ExcluirAnalise({ analise, depois, className }) {
  const { usuario } = useAutenticacao();
  const [aberto, setAberto] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState("");
  const cancelar = useRef(null);

  useEffect(() => {
    if (!aberto) return undefined;
    cancelar.current?.focus();
    const fecharComEsc = (e) =>
      e.key === "Escape" && !apagando && setAberto(false);
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [aberto, apagando]);

  function abrir(e) {
    e.preventDefault();
    e.stopPropagation();
    setErro("");
    setAberto(true);
  }

  async function apagar() {
    setApagando(true);
    setErro("");
    try {
      await excluirAnalise(analise.id);
      setAberto(false);
      depois?.();
      consultas.removeQueries({ queryKey: ["analise", String(analise.id)] });
      await consultas.invalidateQueries({ queryKey: ["analises"] });
    } catch (falha) {
      setErro(
        falha.response?.data?.error ??
          "não foi possível apagar agora. tente de novo.",
      );
    } finally {
      setApagando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label={`apagar a análise de ${analise.titulo.toLowerCase()}`}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive",
          className,
        )}
      >
        <Trash2 className="size-4" />
      </button>

      {createPortal(
        <AnimatePresence>
          {aberto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-ebano/70 p-5"
              onClick={() => !apagando && setAberto(false)}
            >
              <motion.div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="excluir-titulo"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md space-y-5 rounded-3xl border border-border bg-papel p-7 text-center shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)]"
              >
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <Trash2 className="size-6" />
                </div>
                <div className="space-y-2">
                  <h2
                    id="excluir-titulo"
                    className="font-heading text-3xl leading-tight text-ebano italic"
                  >
                    apagar esta análise?
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    "{analise.titulo.toLowerCase()}" vai sair do seu histórico.
                    não dá para desfazer.
                  </p>
                  {usuario?.perfil === "professor" && (
                    <p className="text-sm text-muted-foreground">
                      se você enviou esta peça para alunos, ela também sai do
                      repertório deles.
                    </p>
                  )}
                </div>
                {erro && <p className="text-sm text-destructive">{erro}</p>}
                <div className="flex gap-3">
                  <Button
                    ref={cancelar}
                    variant="outline"
                    disabled={apagando}
                    onClick={() => setAberto(false)}
                    className="h-11 flex-1 rounded-xl text-base"
                  >
                    cancelar
                  </Button>
                  <button
                    type="button"
                    disabled={apagando}
                    onClick={apagar}
                    className="flutuante h-11 flex-1 rounded-xl bg-destructive text-base font-medium text-white disabled:opacity-60"
                  >
                    {apagando ? "apagando..." : "apagar"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
