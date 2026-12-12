import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { MedidorNivel } from "@/components/MedidorNivel";
import { encontrarNivel } from "@/lib/niveis";

export function CartaoPartitura({ partitura, ordem = 0 }) {
  const nivel = encontrarNivel(partitura.nivel);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: ordem * 0.04, duration: 0.35, ease: "easeOut" }}
    >
      <Link to={`/partituras/${partitura.id}`} className="block rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <Card className="flex-row items-center gap-4 rounded-2xl bg-papel px-5 py-5 ring-border transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex-1 space-y-1">
            <h2 className="font-heading text-2xl leading-tight text-ebano">{partitura.titulo}</h2>
            <p className="text-xs font-medium tracking-wide text-ouro">
              {partitura.catalogo} · {partitura.tonalidade}
            </p>
            <p className="text-sm text-muted-foreground">{partitura.colecao}</p>
          </div>
          <div className="flex min-w-20 flex-col items-center gap-1.5">
            <MedidorNivel valor={nivel?.valor ?? 0} />
            <span className="text-[11px] text-muted-foreground">{nivel?.rotulo}</span>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
