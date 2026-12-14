import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { ItemRepertorio } from "@/components/ItemRepertorio";
import { useRepertorio } from "@/dados/useRepertorio";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { rotuloNivel } from "@/lib/niveis";
import { atualizarStatus } from "@/services/repertorioService";
import { entrarNaTurma } from "@/services/turmaService";
import { consultas } from "@/lib/consultas";
import { mensagemDeErro } from "@/services/api";
import { Enfeite3D } from "@/components/Enfeite3D";

export function MeuRepertorio() {
  const { usuario, atualizarUsuario } = useAutenticacao();
  const { repertorio, setRepertorio, carregando } = useRepertorio();
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");

  async function mudarStatus(id, status) {
    const atualizado = await atualizarStatus(id, status);
    setRepertorio(repertorio.map((item) => (item.id === id ? atualizado : item)));
  }

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    try {
      const { usuario: novo } = await entrarNaTurma(codigo);
      consultas.invalidateQueries({ queryKey: ["repertorio"] });
      atualizarUsuario(novo);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
  }

  const concluidas = repertorio.filter((item) => item.status === "concluida").length;

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="rotulo text-ouro">
            {usuario.nome} · nível {rotuloNivel(usuario.nivel)}
          </p>
          <h1 className="font-heading text-5xl text-ebano">meu repertório</h1>
          {repertorio.length > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              {concluidas === repertorio.length ? "todas as peças concluídas. que orgulho!" : `${concluidas} de ${repertorio.length} peças concluídas. continue assim!`}
            </p>
          )}
        </div>
        <Enfeite3D forma="metronomo" />
      </header>

      {!usuario.professorId && (
        <form onSubmit={entrar} className="max-w-xl space-y-3 rounded-2xl bg-ouro/10 p-5">
          <p className="text-sm text-ebano">entre na turma do seu professor para receber as peças que ele escolher para você.</p>
          <CampoTexto rotulo="código da turma" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value)} required />
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl">
            entrar na turma
          </Button>
        </form>
      )}

      {carregando && <p className="text-sm text-muted-foreground">carregando…</p>}
      {!carregando && repertorio.length === 0 && usuario.professorId && <p className="text-sm text-muted-foreground">seu professor ainda não enviou nenhuma peça. enquanto isso, analise as suas!</p>}
      <div className="grid gap-3 md:grid-cols-2 lg:gap-4">
        {repertorio.map((item) => (
          <ItemRepertorio key={item.id} item={item} visao="aluno" onStatus={mudarStatus} />
        ))}
      </div>
    </div>
  );
}
