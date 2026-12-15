import { Ornamento } from "@/components/Ornamento";

export function Aviso() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-[11px] leading-relaxed text-muted-foreground">
      <Ornamento className="mb-3 scale-75 opacity-70" />o clavier não substitui o seu professor de música: ele orienta a escolha do repertório mais adequado ao nível de cada aluno.
    </footer>
  );
}
