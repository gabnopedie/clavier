import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { MedidorNivel } from "@/components/MedidorNivel";
import { CartaoInfo } from "@/components/CartaoInfo";
import { useAnalise } from "@/dados/useAnalise";

export function ResultadoAnalise() {
  const { id } = useParams();
  const { analise, carregando, erro } = useAnalise(id);

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;
  if (erro) return <p className="text-sm text-destructive">{erro}</p>;

  const { tonalidade, compasso, andamento, dificuldade, metricas, dicas } = analise;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <Link to="/" className="inline-block text-sm text-muted-foreground hover:text-ebano">
        ← analisar outra partitura
      </Link>

      <header className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-ouro">{analise.arquivo.toLowerCase()}</p>
        <h1 className="font-heading text-5xl leading-tight text-ebano">{analise.titulo.toLowerCase()}</h1>
        {analise.compositor && <p className="text-muted-foreground">{analise.compositor.toLowerCase()}</p>}
      </header>

      <section className="flex items-center gap-5 rounded-2xl bg-ebano p-5 text-marfim">
        <MedidorNivel valor={dificuldade.valor} claro />
        <div className="flex-1">
          <p className="text-xs text-marfim/70">nível de dificuldade</p>
          <p className="font-heading text-4xl leading-tight">{dificuldade.rotulo}</p>
        </div>
        <p className="text-right text-xs text-marfim/70">
          <span className="block font-heading text-3xl text-marfim">{dificuldade.pontuacao}</span>
          de 100
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <CartaoInfo
            titulo="tonalidade"
            valor={tonalidade.nome}
            detalhe={`armadura: ${tonalidade.armadura}${tonalidade.modoDeduzido ? ", modo deduzido pela nota final do baixo" : ""}`}
          />
        </div>
        <CartaoInfo titulo="compasso" valor={compasso.formula} detalhe={compasso.tipo} />
        <CartaoInfo
          titulo="andamento"
          valor={andamento.bpm ? `${andamento.bpm} bpm` : "livre"}
          detalhe={[andamento.indicacao, andamento.descricao].filter(Boolean).join(" · ")}
        />
      </dl>

      <section className="space-y-3">
        <h2 className="font-heading text-3xl text-ebano">como estudar</h2>
        <ul className="space-y-2">
          {dicas.map((dica) => (
            <li key={dica} className="rounded-xl border border-border bg-papel px-4 py-3 text-sm text-ebano">
              {dica}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-medium tracking-wide text-muted-foreground">o que a análise mediu</h2>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <CartaoInfo titulo="notas" valor={metricas.totalNotas} />
          <CartaoInfo titulo="compassos" valor={metricas.compassos} />
          <CartaoInfo titulo="notas/seg" valor={metricas.notasPorSegundo} />
          <CartaoInfo titulo="extensão" valor={`${metricas.extensao} st`} />
          <CartaoInfo titulo="maior salto" valor={`${metricas.maiorSalto} st`} />
          <CartaoInfo titulo="acordes" valor={`${Math.round(metricas.acordes * 100)}%`} />
        </dl>
      </section>
    </motion.article>
  );
}
