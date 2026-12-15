import { useState } from "react";
import { Button } from "@/components/ui/button";
import { salvarBiografia } from "@/services/analiseService";
import { mensagemDeErro } from "@/services/api";

export function BiografiaDoProfessor({ analise, onSalvo }) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(analise.biografia ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      onSalvo(await salvarBiografia(analise.id, texto));
      setEditando(false);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setSalvando(false);
  }

  if (editando) {
    return (
      <form onSubmit={salvar} className="max-w-2xl space-y-3">
        <p className="text-sm text-muted-foreground">não achei a história desta peça nem do compositor. se você conhece, escreva um resumo para os seus alunos.</p>
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={1500}
          rows={5}
          placeholder="quem compôs, quando, em que contexto, curiosidades…"
          className="w-full rounded-xl border border-border bg-papel p-3.5 text-sm text-ebano outline-none focus:border-ouro"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{texto.length}/1500</span>
          {erro && <span className="text-destructive">{erro}</span>}
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={salvando} className="h-10 rounded-xl px-5">
            {salvando ? "salvando…" : "salvar"}
          </Button>
          <button type="button" onClick={() => setEditando(false)} className="text-sm text-muted-foreground hover:text-ebano">
            cancelar
          </button>
        </div>
      </form>
    );
  }

  if (analise.biografia) {
    return (
      <div className="max-w-2xl space-y-1">
        <p className="rotulo text-ouro">nota do professor</p>
        <p className="leading-relaxed whitespace-pre-line text-ebano">{analise.biografia}</p>
        {analise.podeEditar && (
          <button type="button" onClick={() => setEditando(true)} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-ebano">
            editar nota
          </button>
        )}
      </div>
    );
  }

  if (!analise.podeEditar) return null;

  return (
    <button type="button" onClick={() => setEditando(true)} className="text-sm text-ebano underline underline-offset-2 hover:text-ouro">
      conhece a história desta peça? escreva para os seus alunos
    </button>
  );
}
