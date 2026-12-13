import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Cartao3D } from "@/components/Cartao3D";

export function Capitulo({ numero, titulo, texto, invertido = false, children }) {
  return (
    <section className="grid items-center gap-10 py-14 md:grid-cols-2 md:gap-16 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={cn(invertido && "md:order-2")}
      >
        <p className="relevo font-heading text-8xl leading-none text-ouro italic lg:text-9xl">{numero}</p>
        <h2 className="mt-4 font-heading text-4xl text-ebano italic lg:text-5xl">{titulo}</h2>
        <p className="mt-3 max-w-md text-muted-foreground lg:text-lg">{texto}</p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, rotateX: 35, y: 80 }}
        whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        className="px-6 sm:px-10"
      >
        <Cartao3D inclinacao={9} repouso={{ x: 6, y: invertido ? 8 : -8 }}>
          {children}
        </Cartao3D>
      </motion.div>
    </section>
  );
}
