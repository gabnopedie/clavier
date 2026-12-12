import { Button } from "@/components/ui/button";
import { niveis } from "@/lib/niveis";

const opcoes = [{ chave: "", rotulo: "todos" }, ...niveis];

export function FiltroNivel({ selecionado, onSelecionar }) {
  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
      {opcoes.map((opcao) => {
        const ativo = opcao.chave === selecionado;
        return (
          <Button
            key={opcao.rotulo}
            variant={ativo ? "default" : "outline"}
            className="h-9 rounded-full bg-papel px-4 data-[ativo=true]:bg-ebano"
            data-ativo={ativo}
            aria-pressed={ativo}
            onClick={() => onSelecionar(opcao.chave)}
          >
            {opcao.rotulo}
          </Button>
        );
      })}
    </div>
  );
}
