import { ClaveDeSol } from "@/components/ClaveDeSol";

export function RetratoCompositor({ compositor }) {
  const vida = compositor.nascimento ? `${compositor.nascimento} – ${compositor.falecimento ?? ""}`.trim() : null;

  return (
    <figure className="mx-auto w-44 text-center sm:w-52 lg:mx-0 lg:w-full">
      <div className="rounded-t-full border border-ouro/60 p-1.5 shadow-[0_30px_60px_-30px_rgb(42_33_24/0.6)]">
        {compositor.foto ? (
          <img src={compositor.foto} alt={compositor.nome} loading="lazy" className="retrato aspect-[4/5] w-full rounded-t-full object-cover object-top" />
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center rounded-t-full bg-ebano text-ouro">
            <ClaveDeSol className="h-3/5" />
          </div>
        )}
      </div>
      <figcaption className="mt-4 space-y-1">
        <p className="font-heading text-2xl leading-tight text-ebano">{compositor.nome.toLowerCase()}</p>
        {vida && <p className="rotulo text-muted-foreground">{vida}</p>}
      </figcaption>
    </figure>
  );
}
