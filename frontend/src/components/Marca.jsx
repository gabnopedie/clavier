import { cn } from "@/lib/utils";

export function Marca({ className }) {
  return (
    <span aria-label="clavier." role="img" className={cn("inline-block whitespace-nowrap", className)}>
      <span aria-hidden="true">
        clav
        <span className="relative">
          ı<span className="brasa absolute top-[0.315em] left-[0.12em] size-[0.1em]" />
        </span>
        er
        <span className="relative">
          <span className="invisible">.</span>
          <span className="brasa absolute top-[0.835em] left-[0.02em] size-[0.1em] [animation-delay:1.3s]" />
        </span>
      </span>
    </span>
  );
}
