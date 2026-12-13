import { motion } from "motion/react";

export function Surgir({ children, atraso = 0, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 28 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: atraso, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000, transformOrigin: "50% 100%" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
