import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { MedidorNivel } from "@/components/MedidorNivel";
import { usePartitura } from "@/dados/usePartitura";
import { encontrarNivel } from "@/lib/niveis";

export function VisualizarPartitura() {
  const { id } = useParams();
  const { partitura, carregando, erro } = usePartitura(id);

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;
  if (erro) return <p className="text-sm text-destructive">{erro}</p>;

  const nivel = encontrarNivel(partitura.nivel);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <Link to="/" className="inline-block text-sm text-muted-foreground hover:text-ebano">
        ← voltar à busca
      </Link>

      <header className="space-y-2">
        <p className="text-xs font-medium tracking-wide text-ouro">{partitura.catalogo}</p>
        <h1 className="font-heading text-5xl leading-tight text-ebano">{partitura.titulo}</h1>
        <p className="text-muted-foreground">{partitura.colecao}</p>
      </header>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-papel p-4">
          <dt className="text-xs text-muted-foreground">tonalidade</dt>
          <dd className="mt-1 font-heading text-2xl text-ebano">{partitura.tonalidade}</dd>
        </div>
        <div className="rounded-2xl border border-border bg-papel p-4">
          <dt className="text-xs text-muted-foreground">nível</dt>
          <dd className="mt-2 flex items-center gap-3">
            <MedidorNivel valor={nivel?.valor ?? 0} />
            <span className="font-heading text-2xl text-ebano">{nivel?.rotulo}</span>
          </dd>
        </div>
      </dl>

      <Badge variant="outline" className="bg-papel">
        nível provisório · a padronização ainda vai calcular
      </Badge>
    </motion.article>
  );
}
