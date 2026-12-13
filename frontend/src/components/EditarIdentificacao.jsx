import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { atualizarAnalise } from "@/services/analiseService";
import { mensagemDeErro } from "@/services/api";

export function EditarIdentificacao({ analise, onSalvo }) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState(analise.titulo);
  const [compositor, setCompositor] = useState(analise.compositor ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e) {
    e.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      onSalvo(await atualizarAnalise(analise.id, { titulo, compositor }));
      setAberto(false);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-ebano">
        a peça não é essa? corrigir
      </button>
    );
  }

  return (
    <form onSubmit={salvar} className="w-full space-y-3 rounded-2xl border border-dashed border-ouro/60 bg-papel p-4">
      <p className="text-sm text-ebano">
        diga o título e o compositor, e eu procuro de novo a história e a foto.
      </p>
      <CampoTexto rotulo="título" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      <CampoTexto rotulo="compositor" placeholder="ex.: bach, chopin, nazareth" value={compositor} onChange={(e) => setCompositor(e.target.value)} />
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" disabled={salvando} className="h-10 w-full rounded-xl">
        {salvando ? "salvando…" : "salvar"}
      </Button>
    </form>
  );
}
