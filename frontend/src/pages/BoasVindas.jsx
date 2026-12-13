import { Link, Navigate } from "react-router-dom";
import { motion } from "motion/react";
import { Palco } from "@/components/Palco";
import { Capitulo } from "@/components/Capitulo";
import { Ornamento } from "@/components/Ornamento";
import { Cartao3D } from "@/components/Cartao3D";
import { FolhaPartitura } from "@/components/FolhaPartitura";
import { MiniAnalise } from "@/components/MiniAnalise";
import { MiniRepertorio } from "@/components/MiniRepertorio";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";

const PERFIS = [
  { perfil: "professor", titulo: "sou professor", texto: "analise partituras, conheça o nível de cada peça e monte o repertório da sua turma." },
  { perfil: "aluno", titulo: "sou aluno", texto: "envie suas partituras, receba as peças do seu professor e descubra como estudá-las." },
];

const SUAVE = [0.22, 1, 0.36, 1];

export function BoasVindas() {
  const { usuario } = useAutenticacao();
  if (usuario) return <Navigate to="/" replace />;

  return (
    <>
      <section className="relative left-1/2 -mt-6 w-screen -translate-x-1/2 lg:-mt-10">
        <Palco className="h-[50vh] min-h-[320px]" />
        <div className="relative mx-auto -mt-24 max-w-6xl px-5 sm:-mt-32 sm:px-8 lg:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -top-16 -bottom-6 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_30%_45%,var(--marfim)_35%,transparent_75%)] blur-xl"
          />
          <motion.h1
            initial={{ opacity: 0, y: 30, rotateX: 50 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 1.6, duration: 1.4, ease: SUAVE }}
            style={{ transformPerspective: 900 }}
            className="font-heading text-7xl leading-none halo text-ebano italic sm:text-8xl lg:text-[10rem]"
          >
            clavier<span className="text-ouro not-italic">.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2, duration: 1 }} className="halo mt-3 max-w-xl text-ebano/80 sm:text-lg">
            a partitura explicada, para quem ensina e para quem aprende.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: 1 }} className="mt-8 flex flex-wrap gap-4">
            <Link to="/entrar/professor" className="tecla rounded-xl bg-ebano px-6 py-3 font-heading text-xl text-marfim italic">
              sou professor
            </Link>
            <Link to="/entrar/aluno" className="tecla-clara rounded-xl border border-border bg-papel px-6 py-3 font-heading text-xl text-ebano italic">
              sou aluno
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="mt-10 lg:mt-16">
        <Capitulo numero="i." titulo="envie a partitura" texto="musicxml ou pdf, até escaneado: o clavier lê a partitura nota por nota, compasso por compasso.">
          <FolhaPartitura />
        </Capitulo>
        <Ornamento />
        <Capitulo
          invertido
          numero="ii."
          titulo="entenda a peça"
          texto="tonalidade, compasso, andamento e um dos quatro níveis de dificuldade, do preparatório ao avançado, com a escala para ouvir e o metrônomo."
        >
          <MiniAnalise />
        </Capitulo>
        <Ornamento />
        <Capitulo numero="iii." titulo="monte o repertório" texto="o professor envia a peça certa para cada aluno, e o aluno estuda com as dicas de expressão do período da obra.">
          <MiniRepertorio />
        </Capitulo>
      </div>

      <section className="py-14 lg:py-20">
        <Ornamento className="mb-10" />
        <h2 className="text-center font-heading text-4xl text-ebano italic lg:text-5xl">por onde começar?</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {PERFIS.map(({ perfil, titulo, texto }, i) => (
            <motion.div
              key={perfil}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: i * 0.15, duration: 0.9, ease: SUAVE }}
            >
              <Cartao3D className="h-full rounded-2xl">
                <Link to={`/entrar/${perfil}`} className="superficie moldura block h-full rounded-2xl p-7 lg:p-9">
                  <p className="font-heading text-4xl text-ebano italic lg:text-5xl">{titulo}</p>
                  <p className="mt-2 text-muted-foreground">{texto}</p>
                  <p className="mt-6 font-heading text-lg text-ouro italic">entrar →</p>
                </Link>
              </Cartao3D>
            </motion.div>
          ))}
        </div>
        <a href="https://github.com/gabnopedie" target="_blank" rel="noreferrer" className="mt-10 block text-right font-heading text-sm text-muted-foreground italic transition hover:text-ouro">
          designed by <span className="text-ebano">@gabnopedie</span>
        </a>
      </section>
    </>
  );
}
