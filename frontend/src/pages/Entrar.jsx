import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { entrar } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

export function Entrar() {
  const { perfil } = useParams();
  const navigate = useNavigate();
  const { usuario, iniciarSessao } = useAutenticacao();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  if (!["professor", "aluno"].includes(perfil)) return <Navigate to="/boas-vindas" replace />;
  if (usuario) return <Navigate to="/" replace />;

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      iniciarSessao(await entrar({ email, senha }));
      navigate("/");
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 pt-4 lg:pt-10">
      <Link to="/boas-vindas" className="text-sm text-muted-foreground hover:text-ebano">← voltar</Link>
      <div>
        <p className="text-xs font-medium tracking-wide text-ouro">área do {perfil}</p>
        <h1 className="font-heading text-5xl text-ebano">entrar</h1>
      </div>
      <form onSubmit={enviar} className="space-y-3">
        <CampoTexto rotulo="e-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <CampoTexto rotulo="senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro && <p className="text-sm text-destructive">{erro}</p>}
        <Button type="submit" disabled={enviando} className="h-12 w-full rounded-xl text-base">
          {enviando ? "entrando…" : "entrar"}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        ainda não tem conta?{" "}
        <Link to={`/cadastro/${perfil}`} className="text-ebano underline underline-offset-2">criar conta de {perfil}</Link>
      </p>
    </div>
  );
}
