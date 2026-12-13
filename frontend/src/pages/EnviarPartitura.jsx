import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Teclado } from "@/components/Teclado";
import { AreaEnvio } from "@/components/AreaEnvio";
import { ItemAnalise } from "@/components/ItemAnalise";
import { useAnalises } from "@/dados/useAnalises";
import { enviarPartitura } from "@/services/analiseService";

export function EnviarPartitura() {
  const navigate = useNavigate();
  const [arquivo, setArquivo] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const { analises } = useAnalises();

  async function analisar(e) {
    e.preventDefault();
    if (!arquivo) return;
    setEnviando(true);
    setErro("");
    try {
      const analise = await enviarPartitura(arquivo);
      navigate(`/analises/${analise.id}`);
    } catch (falha) {
      setErro(falha.response?.data?.error ?? "não foi possível analisar a partitura");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="space-y-6">
        <Teclado />

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.2 }}>
          <h1 className="font-heading text-7xl leading-none text-ebano italic sm:text-8xl lg:text-9xl">
            clavier<span className="text-ouro not-italic">.</span>
          </h1>
          <p className="mt-2 text-muted-foreground">envie uma partitura e descubra a tonalidade, o compasso, o andamento e o nível de dificuldade</p>
        </motion.div>

        <form onSubmit={analisar} className="space-y-3">
          <AreaEnvio
            arquivo={arquivo}
            onSelecionar={(novo) => {
              setArquivo(novo);
              setErro("");
            }}
          />
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" disabled={!arquivo || enviando} className="h-12 w-full rounded-xl text-base">
            {enviando ? (/\.pdf$/i.test(arquivo.name) ? "lendo o pdf, pode levar um minuto…" : "analisando…") : "analisar partitura"}
          </Button>
        </form>
      </div>

      {analises.length > 0 && (
        <section className="space-y-3 lg:pt-2">
          <h2 className="text-xs font-medium tracking-wide text-muted-foreground">análises recentes</h2>
          {analises.map((analise) => (
            <ItemAnalise key={analise.id} analise={analise} />
          ))}
        </section>
      )}
    </div>
  );
}
