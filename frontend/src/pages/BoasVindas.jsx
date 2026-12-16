import { useState } from "react";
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
import { Marca } from "@/components/Marca";
import { PreviaSemConta } from "@/components/PreviaSemConta";

const PERFIS = [
  { perfil: "professor", titulo: "sou professor", texto: "analise partituras, conheça o nível de cada peça e monte o repertório da sua turma." },
  { perfil: "aluno", titulo: "sou aluno", texto: "envie suas partituras, receba as peças do seu professor e descubra como estudá-las." },
];

const SUAVE = [0.22, 1, 0.36, 1];

export function BoasVindas() {
  const { usuario } = useAutenticacao();
  const [saiuPorInatividade, setSaiuPorInatividade] = useState(() => sessionStorage.getItem("clavier.inatividade") === "sim");
  if (usuario) return <Navigate to="/" replace />;

  function fecharAviso() {
    sessionStorage.removeItem("clavier.inatividade");
    setSaiuPorInatividade(false);
  }

  return (
    <>
      {saiuPorInatividade && (
        <div className="fixed inset-x-4 top-20 z-50 mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-ouro/40 bg-papel p-4 text-sm text-ebano shadow-lg">
          <p className="flex-1">por segurança, a sua sessão foi encerrada depois de 10 minutos sem uso. é só entrar de novo.</p>
          <button type="button" onClick={fecharAviso} className="text-muted-foreground hover:text-ebano" aria-label="fechar aviso">✕</button>
        </div>
      )}
      <section className="relative left-1/2 -mt-6 h-[100svh] min-h-[560px] w-screen -translate-x-1/2 overflow-hidden lg:-mt-10">
        <Palco className="absolute inset-x-0 top-0 h-[78%]" />
        <div className="absolute inset-x-0 bottom-0 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pb-14">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
            <motion.h1
              initial={{ opacity: 0, y: 30, rotateX: 50 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 1.6, duration: 1.4, ease: SUAVE }}
              style={{ transformPerspective: 900 }}
              className="font-heading text-7xl leading-none gravado italic sm:text-8xl lg:text-[10rem]"
            >
              <Marca />
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.2, duration: 1 }} className="mt-5 font-heading text-[length:min(1.25rem,calc((100vw-2.5rem)/22.4))] whitespace-nowrap text-ebano italic sm:text-2xl">
              a partitura explicada, para quem ensina e para quem aprende.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6, duration: 1 }} className="mt-8 flex items-center justify-between gap-2 sm:gap-4">
              <div className="flex gap-2 sm:gap-4">
                <Link to="/entrar/professor" className="flutuante bg-ebano text-marfim rounded-xl px-2.5 py-3 font-heading text-[length:min(1.15rem,calc((100vw-8rem)/17.3))] whitespace-nowrap italic sm:px-6 sm:py-3 sm:text-xl">
                  sou professor
                </Link>
                <Link to="/entrar/aluno" className="flutuante bg-papel text-ebano dark:bg-[#26231f] rounded-xl px-2.5 py-3 font-heading text-[length:min(1.15rem,calc((100vw-8rem)/17.3))] whitespace-nowrap italic sm:px-6 sm:py-3 sm:text-xl">
                  sou aluno
                </Link>
              </div>
              <PreviaSemConta />
            </motion.div>
          </div>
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
