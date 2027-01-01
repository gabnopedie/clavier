import { Camada } from "@/components/Camada";

const PECAS = [
  ["minueto e trio", "j. haydn · hob. xvi:27", "básico"],
  ["allegro con brio", "j. haydn · hob. xvi:27", "intermediário"],
  ["presto", "j. haydn · hob. xvi:27", "intermediário"],
];

export function MiniRepertorio() {
  return (
    <div className="relative h-64 w-full" style={{ transformStyle: "preserve-3d" }}>
      {PECAS.map(([titulo, catalogo, nivel], i) => (
        <Camada key={titulo} profundidade={i * 35} className="inset-x-0">
          <div className="superficie flex items-center justify-between rounded-2xl px-5 py-4" style={{ marginTop: `${i * 62}px` }}>
            <div>
              <p className="font-heading text-xl text-ebano italic">{titulo}</p>
              <p className="text-[11px] text-muted-foreground">{catalogo}</p>
            </div>
            <span className="rounded-full bg-ouro/15 px-2.5 py-0.5 text-[11px] text-ebano">{nivel}</span>
          </div>
        </Camada>
      ))}
    </div>
  );
}
