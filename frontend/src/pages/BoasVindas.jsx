import { Link, Navigate } from "react-router-dom";
import { motion } from "motion/react";
import { Teclado } from "@/components/Teclado";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";

const PERFIS = [
  { perfil: "professor", titulo: "sou professor", texto: "analise partituras, conheça o nível de cada peça e monte o repertório da sua turma." },
  { perfil: "aluno", titulo: "sou aluno", texto: "envie suas partituras, receba as peças do seu professor e descubra como estudá-las." },
];

export function BoasVindas() {
  const { usuario } = useAutenticacao();
  if (usuario) return <Navigate to="/" replace />;

  return (
    <div className="space-y-8">
      <Teclado />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.2 }}>
        <h1 className="font-heading text-7xl leading-none text-ebano italic">
          clavier<span className="text-ouro not-italic">.</span>
        </h1>
        <p className="mt-3 text-muted-foreground">a partitura explicada, para quem ensina e para quem aprende.</p>
      </motion.div>
      <div className="grid gap-3 sm:grid-cols-2">
        {PERFIS.map(({ perfil, titulo, texto }, i) => (
          <motion.div key={perfil} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8 + i * 0.25, duration: 0.8 }}>
            <Link
              to={`/entrar/${perfil}`}
              className="block h-full rounded-2xl border border-border bg-papel p-5 transition hover:-translate-y-0.5 hover:border-ouro hover:shadow-md"
            >
              <p className="font-heading text-3xl text-ebano">{titulo}</p>
              <p className="mt-1 text-sm text-muted-foreground">{texto}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
