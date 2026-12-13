import { useState } from "react";
import { Link } from "react-router-dom";
import { EscolhaNivel } from "@/components/EscolhaNivel";
import { Avatar } from "@/components/Avatar";
import { ItemRepertorio } from "@/components/ItemRepertorio";
import { useTurma } from "@/dados/useTurma";
import { useRepertorio } from "@/dados/useRepertorio";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { alterarNivelAluno } from "@/services/turmaService";

export function PainelProfessor() {
  const { usuario } = useAutenticacao();
  const { turma, setTurma, carregando } = useTurma();
  const { repertorio, recarregar } = useRepertorio();
  const [copiado, setCopiado] = useState(false);

  async function mudarNivel(alunoId, nivel) {
    await alterarNivelAluno(alunoId, nivel);
    setTurma({ ...turma, alunos: turma.alunos.map((a) => (a.id === alunoId ? { ...a, nivel } : a)) });
    recarregar();
  }

  function copiar() {
    navigator.clipboard?.writeText(turma.codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-medium tracking-wide text-ouro">professor(a) {usuario.nome}</p>
        <h1 className="font-heading text-5xl text-ebano">minha turma</h1>
      </header>

      <button type="button" onClick={copiar} className="w-full rounded-2xl bg-ebano p-5 text-left text-marfim lg:p-7">
        <p className="text-xs text-marfim/70">código da turma · toque para copiar</p>
        <p className="font-heading text-5xl tracking-[0.3em]">{turma.codigo}</p>
        <p className="mt-1 text-xs text-marfim/70">{copiado ? "copiado!" : "seus alunos usam este código ao criar a conta."}</p>
      </button>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <section className="space-y-3">
          <h2 className="font-heading text-3xl text-ebano">alunos</h2>
          {turma.alunos.length === 0 && <p className="text-sm text-muted-foreground">nenhum aluno ainda. compartilhe o código acima.</p>}
          {turma.alunos.map((aluno) => (
            <article key={aluno.id} className="space-y-3 rounded-2xl border border-border bg-papel p-4">
              <div className="flex items-center gap-3">
                <Avatar nome={aluno.nome} foto={aluno.foto} />
                <div>
                  <p className="font-heading text-2xl leading-tight text-ebano">{aluno.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {aluno.concluidas} de {aluno.pecas} peças concluídas
                  </p>
                </div>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-border">
                <div className="h-full rounded-full bg-ouro transition-all" style={{ width: `${aluno.pecas ? (aluno.concluidas / aluno.pecas) * 100 : 0}%` }} />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] text-muted-foreground">nível do aluno, na sua avaliação</p>
                <EscolhaNivel compacto valor={aluno.nivel} onEscolher={(nivel) => mudarNivel(aluno.id, nivel)} />
              </div>
            </article>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-heading text-3xl text-ebano">repertório enviado</h2>
          {repertorio.length === 0 && (
            <p className="text-sm text-muted-foreground">
              <Link to="/" className="underline underline-offset-2">
                analise uma partitura
              </Link>{" "}
              e envie para um aluno na tela do resultado.
            </p>
          )}
          {repertorio.map((item) => (
            <ItemRepertorio key={item.id} item={item} visao="professor" />
          ))}
        </section>
      </div>
    </div>
  );
}
