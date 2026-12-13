import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

const MOLA = { stiffness: 180, damping: 18, mass: 0.6 };

export function Cartao3D({ children, className, inclinacao = 10, repouso = { x: 0, y: 0 } }) {
  const caixa = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, MOLA);
  const sy = useSpring(py, MOLA);
  const rotateY = useTransform(sx, [0, 1], [repouso.y - inclinacao, repouso.y + inclinacao]);
  const rotateX = useTransform(sy, [0, 1], [repouso.x + inclinacao, repouso.x - inclinacao]);
  const brilhoX = useTransform(sx, (v) => `${v * 100}%`);
  const brilhoY = useTransform(sy, (v) => `${v * 100}%`);
  const brilho = useMotionTemplate`radial-gradient(circle at ${brilhoX} ${brilhoY}, rgb(255 255 255 / 0.22), transparent 55%)`;

  function mover(evento) {
    if (evento.pointerType !== "mouse") return;
    const area = caixa.current.getBoundingClientRect();
    px.set((evento.clientX - area.left) / area.width);
    py.set((evento.clientY - area.top) / area.height);
  }

  function sair() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div className="[perspective:1100px]">
      <motion.div ref={caixa} onPointerMove={mover} onPointerLeave={sair} style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className={cn("relative", className)}>
        {children}
        <motion.div aria-hidden="true" style={{ background: brilho }} className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light" />
      </motion.div>
    </div>
  );
}
