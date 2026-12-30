import { useState } from "react";
import { Fonte } from "@/components/Fonte";
import { Surgir } from "@/components/Surgir";

const INICIAIS = 3;

function Fator({ fator }) {
  return (
    <li className="space-y-1.5 border-t border-border pt-3 text-sm text-ebano">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-heading text-xl">{fator.nome}</p>
        <p className="shrink-0 text-xs text-muted-foreground">
          {String(fator.pontos).replace(".", ",")} de {fator.maximo} pontos
        </p>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-ebano/10" aria-hidden="true">
        <div className="h-full rounded-full bg-ouro" style={{ width: `${(fator.pontos / fator.maximo) * 100}%` }} />
      </div>
      <p>
        {fator.medida} {fator.texto}
      </p>
      <Fonte>{fator.fonte}</Fonte>
    </li>
  );
}

export function PorQueEsteNivel({ justificativas, bpmSuposto }) {
  const [aberto, setAberto] = useState(false);
  const visiveis = aberto ? justificativas : justificativas?.slice(0, INICIAIS);

  return (
    <Surgir>
      <section className="superficie space-y-3 rounded-2xl p-5">
        <h2 className="font-heading text-3xl text-ebano">por que este nível?</h2>
        {!justificativas && (
          <p className="text-sm text-muted-foreground">esta análise é antiga e não guardou os pontos de cada critério. envie a partitura de novo para ver o porquê.</p>
        )}
        {justificativas && (
          <>
            <p className="text-sm text-muted-foreground">cada critério soma pontos até chegar a 100. as fontes explicam por que ele pesa; os pesos são do clavier e ainda serão conferidos por professores de piano.</p>
            {bpmSuposto && (
              <p className="rounded-xl border border-dashed border-ouro/60 px-4 py-3 text-sm text-ebano">
                não encontrei o andamento na partitura. usei {bpmSuposto} bpm para calcular a velocidade, então o nível pode mudar.
              </p>
            )}
            <ul className="space-y-3">
              {visiveis.map((fator) => (
                <Fator key={fator.chave} fator={fator} />
              ))}
            </ul>
            {justificativas.length > INICIAIS && (
              <button type="button" onClick={() => setAberto(!aberto)} aria-expanded={aberto} className="text-sm text-ebano underline underline-offset-4">
                {aberto ? "ver menos" : `ver os outros ${justificativas.length - INICIAIS}`}
              </button>
            )}
          </>
        )}
      </section>
    </Surgir>
  );
}
