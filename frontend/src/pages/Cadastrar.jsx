import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { EscolhaNivel } from "@/components/EscolhaNivel";
import { ConfirmarCodigo } from "@/components/ConfirmarCodigo";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { cadastrar } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

export function Cadastrar() {
  const { perfil } = useParams();
  const { usuario, iniciarSessao } = useAutenticacao();
  const [dados, setDados] = useState({ nome: "", email: "", senha: "", nivel: "", codigoTurma: "" });
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [destino, setDestino] = useState("/");
  const [pendente, setPendente] = useState(null);

  if (!["professor", "aluno"].includes(perfil)) return <Navigate to="/boas-vindas" replace />;
  if (usuario) return <Navigate to={destino} replace />;

  const ehAluno = perfil === "aluno";
  const mudar = (campo) => (e) => setDados({ ...dados, [campo]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      const resposta = await cadastrar({ ...dados, perfil });
      setDestino(ehAluno ? "/repertorio" : "/turma");
      if (resposta.pendente) {
        setPendente(resposta);
        setEnviando(false);
        return;
      }
      iniciarSessao(resposta);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 pt-4 lg:pt-10">
      <Link to={`/entrar/${perfil}`} className="text-sm text-muted-foreground hover:text-ebano">← voltar</Link>
      <div>
        <p className="rotulo text-ouro">área do {perfil}</p>
        <h1 className="font-heading text-5xl text-ebano">criar conta</h1>
      </div>
      {pendente ? (
        <ConfirmarCodigo email={pendente.email} tipo={pendente.pendente} onConfirmado={iniciarSessao} onVoltar={() => setPendente(null)} />
      ) : (
        <form onSubmit={enviar} className="space-y-3">
          <CampoTexto rotulo="nome" autoComplete="name" value={dados.nome} onChange={mudar("nome")} required />
          <CampoTexto rotulo="e-mail" type="email" autoComplete="email" value={dados.email} onChange={mudar("email")} required />
          <CampoTexto rotulo="senha (mínimo 6 caracteres)" type="password" autoComplete="new-password" minLength={6} value={dados.senha} onChange={mudar("senha")} required />
          {ehAluno && (
            <>
              <div className="space-y-1.5 pt-1">
                <span className="text-xs text-muted-foreground">em que nível você está hoje?</span>
                <EscolhaNivel valor={dados.nivel} onEscolher={(nivel) => setDados({ ...dados, nivel })} />
              </div>
              <CampoTexto rotulo="código da turma (peça ao seu professor, opcional)" maxLength={6} value={dados.codigoTurma} onChange={mudar("codigoTurma")} />
            </>
          )}
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" disabled={enviando || (ehAluno && !dados.nivel)} className="h-12 w-full rounded-xl text-base">
            {enviando ? "criando…" : "criar conta"}
          </Button>
        </form>
      )}
    </div>
  );
}
