import { Hinario } from "@/components/Hinario";

export function RetratoHinario({ coletanea }) {
  return (
    <figure className="mx-auto w-44 text-center sm:w-52 lg:mx-0 lg:w-full">
      <div className="rounded-t-full border border-ouro/60 p-1.5 shadow-[0_30px_60px_-30px_rgb(42_33_24/0.6)]">
        <div className="flex aspect-[4/5] w-full items-center justify-center rounded-t-full bg-ebano px-6 text-ouro">
          <Hinario className="w-full" />
        </div>
      </div>
      <figcaption className="mt-4 space-y-1">
        <p className="font-heading text-2xl leading-tight text-ebano">{coletanea.nome.toLowerCase()}</p>
        <p className="rotulo text-muted-foreground">{coletanea.numero ? `hino nº ${coletanea.numero}` : "hinário"}</p>
      </figcaption>
    </figure>
  );
}
