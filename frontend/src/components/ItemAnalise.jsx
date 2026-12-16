import { Link } from "react-router-dom";
import { MedidorNivel } from "@/components/MedidorNivel";
import { SeloRelacao } from "@/components/SeloRelacao";
import { ExcluirAnalise } from "@/components/ExcluirAnalise";

export function ItemAnalise({ analise }) {
  return (
    <div className="flex items-center gap-2 superficie rounded-2xl py-3 pr-2 pl-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/analises/${analise.id}`} className="flex flex-1 items-center gap-4">
        <div className="flex-1">
          <p className="font-heading text-xl leading-tight text-ebano">{analise.titulo.toLowerCase()}</p>
          <p className="text-xs text-muted-foreground">{analise.tonalidade}</p>
          <SeloRelacao relacao={analise.paraVoce} className="mt-1.5" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <MedidorNivel valor={analise.dificuldade.valor} />
          <span className="text-[11px] text-muted-foreground">{analise.dificuldade.rotulo}</span>
        </div>
      </Link>
      <ExcluirAnalise analise={analise} />
    </div>
  );
}
