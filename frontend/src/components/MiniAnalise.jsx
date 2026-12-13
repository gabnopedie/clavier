import { Camada } from "@/components/Camada";
import { MedidorNivel } from "@/components/MedidorNivel";
import { Selo } from "@/components/Selo";

const DADOS = [
  ["tonalidade", "sol maior"],
  ["compasso", "3/4"],
  ["andamento", "allegretto"],
];

export function MiniAnalise() {
  return (
    <div className="relative w-full space-y-3" style={{ transformStyle: "preserve-3d" }}>
      <div style={{ transform: "translateZ(2px)" }} className="flex items-center gap-4 rounded-2xl bg-ebano px-5 py-4 text-marfim shadow-2xl">
        <MedidorNivel valor={2} claro />
        <div className="flex-1">
          <p className="text-[11px] opacity-70">nível de dificuldade</p>
          <p className="font-heading text-3xl leading-none italic">básico</p>
        </div>
        <p className="font-heading text-4xl ouro-sobre-ebano">27</p>
      </div>
      <dl style={{ transform: "translateZ(2px)" }} className="grid grid-cols-3 gap-2">
        {DADOS.map(([titulo, valor]) => (
          <div key={titulo} className="superficie rounded-xl p-3">
            <dt className="text-[11px] text-muted-foreground">{titulo}</dt>
            <dd className="font-heading text-lg leading-tight text-ebano">{valor}</dd>
          </div>
        ))}
      </dl>
      <Camada profundidade={70} className="-top-5 right-3">
        <Selo>
          <span className="size-1.5 rounded-full bg-ouro" /> escala para ouvir
        </Selo>
      </Camada>
      <Camada profundidade={50} className="-bottom-5 left-4">
        <Selo>metrônomo</Selo>
      </Camada>
    </div>
  );
}
