import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SeloRelacao } from "@/components/SeloRelacao";
import { useTurma } from "@/dados/useTurma";
import { relacaoParaProfessor, rotuloNivel } from "@/lib/niveis";
import { enviarRepertorio } from "@/services/repertorioService";
import { consultas } from "@/lib/consultas";
import { mensagemDeErro } from "@/services/api";

export function EnviarParaAluno({ analiseId }) {
  const { turma, carregando } = useTurma();
  const [alunoId, setAlunoId] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [erro, setErro] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      setResultado(await enviarRepertorio({ alunoId: Number(alunoId), analiseId, mensagem }));
      consultas.invalidateQueries({ queryKey: ["repertorio"] });
      consultas.invalidateQueries({ queryKey: ["turma"] });
      setMensagem("");
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return null;

  return (
    <section className="space-y-3 rounded-2xl bg-ouro/10 p-5">
      <h2 className="font-heading text-3xl text-ebano">enviar para um aluno</h2>
      {turma.alunos.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          sua turma ainda está vazia. passe o código <strong className="text-ebano">{turma.codigo}</strong> para seus alunos na{" "}
          <Link to="/turma" className="underline underline-offset-2">página da turma</Link>.
        </p>
      ) : (
        <form onSubmit={enviar} className="space-y-3">
          <select
            value={alunoId}
            onChange={(e) => setAlunoId(e.target.value)}
            className="h-11 w-full rounded-xl border border-border bg-papel px-3 text-sm text-ebano"
            required
          >
            <option value="">escolha o aluno</option>
            {turma.alunos.map((aluno) => (
              <option key={aluno.id} value={aluno.id}>
                {aluno.nome} · {rotuloNivel(aluno.nivel)}
              </option>
            ))}
          </select>
          <textarea
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            placeholder="um recado para o aluno (opcional)"
            rows={2}
            maxLength={500}
            className="w-full rounded-xl border border-border bg-papel px-3.5 py-2.5 text-sm text-ebano placeholder:text-muted-foreground"
          />
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          {resultado && (
            <p className="flex flex-wrap items-center gap-2 text-sm text-ebano">
              enviada para {resultado.aluno.nome}: <SeloRelacao relacao={relacaoParaProfessor(resultado.paraOAluno)} />
            </p>
          )}
          <Button type="submit" disabled={!alunoId || enviando} className="h-11 w-full rounded-xl">
            {enviando ? "enviando…" : "enviar peça"}
          </Button>
        </form>
      )}
    </section>
  );
}
