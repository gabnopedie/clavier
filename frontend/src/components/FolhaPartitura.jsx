import { Camada } from "@/components/Camada";
import { Selo } from "@/components/Selo";

const NOTAS = [
  [8, 3],
  [16, 6],
  [22, 5],
  [28, 4],
  [34, 3],
  [42, 2],
  [50, 6],
  [58, 6],
  [66, 1],
  [74, 3],
  [80, 2],
  [88, 1],
];
const PAUTAS = [0, 1, 2];

export function FolhaPartitura() {
  return (
    <div className="superficie relative aspect-[4/5] w-full rounded-2xl p-6" style={{ transformStyle: "preserve-3d" }}>
      <div style={{ transform: "translateZ(2px)" }}>
        <p className="text-center font-heading text-xl text-ebano italic">minueto em sol maior</p>
        <p className="text-center text-[11px] text-muted-foreground">j. s. bach · bwv anh. 114</p>
        <div className="mt-6 space-y-7">
          {PAUTAS.map((pauta) => (
            <div key={pauta} className="relative h-12 bg-[repeating-linear-gradient(to_bottom,var(--ebano)_0_1px,transparent_1px_12px)] opacity-80">
              {NOTAS.map(([x, linha], i) => (
                <span key={i} className="absolute size-[9px] -translate-y-1/2 -rotate-[20deg] rounded-[50%] bg-ebano" style={{ left: `${(x + pauta * 7) % 94}%`, top: `${linha * 6 + 2}px` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <Camada profundidade={60} className="-top-4 -right-4">
        <Selo>musicxml</Selo>
      </Camada>
      <Camada profundidade={90} className="top-1/2 -left-6">
        <Selo>pdf escaneado</Selo>
      </Camada>
    </div>
  );
}
