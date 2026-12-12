import { useState } from "react";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { Teclado } from "@/components/Teclado";
import { FiltroNivel } from "@/components/FiltroNivel";
import { CartaoPartitura } from "@/components/CartaoPartitura";
import { usePartituras } from "@/dados/usePartituras";

export function BuscarPartituras() {
  const [busca, setBusca] = useState("");
  const [nivel, setNivel] = useState("");
  const { partituras, carregando, erro } = usePartituras(busca, nivel);

  return (
    <div className="space-y-5">
      <Teclado />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <h1 className="font-heading text-7xl leading-none text-ebano italic">clavier</h1>
        <p className="mt-2 text-muted-foreground">partituras para piano, organizadas por nível</p>
      </motion.div>

      <Input
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="buscar por título, bwv, tonalidade…"
        className="h-12 rounded-xl bg-papel px-4 text-base"
        autoCapitalize="none"
        autoCorrect="off"
      />

      <FiltroNivel selecionado={nivel} onSelecionar={setNivel} />

      {carregando && <p className="text-sm text-muted-foreground">carregando…</p>}
      {erro && <p className="text-sm text-destructive">{erro}</p>}

      {!carregando && !erro && (
        <>
          <p className="text-xs font-medium tracking-wide text-muted-foreground">
            {partituras.length} {partituras.length === 1 ? "peça" : "peças"}
          </p>
          {partituras.length === 0 ? (
            <p className="pt-6 text-center font-heading text-2xl text-muted-foreground italic">
              nenhuma partitura encontrada
            </p>
          ) : (
            <div className="space-y-3">
              {partituras.map((p, i) => (
                <CartaoPartitura key={p.id} partitura={p} ordem={i} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
