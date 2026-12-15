import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { pedirNovaSenha, trocarSenha } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

export function EsqueciSenha() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { usuario, iniciarSessao } = useAutenticacao();
  const [email, setEmail] = useState(state?.email ?? "");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  if (usuario) return <Navigate to="/" replace />;

  async function pedirCodigo(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      await pedirNovaSenha(email);
      setCodigoEnviado(true);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  async function salvar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      iniciarSessao(await trocarSenha({ email, codigo, senha }));
      navigate("/");
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 pt-4 lg:pt-10">
      <button type="button" onClick={() => navigate(-1)} className="text-sm text-muted-foreground hover:text-ebano">← voltar</button>
      <div>
        <p className="rotulo text-ouro">recuperar acesso</p>
        <h1 className="font-heading text-5xl text-ebano">nova senha</h1>
      </div>

      {!codigoEnviado ? (
        <form onSubmit={pedirCodigo} className="space-y-3">
          <p className="text-sm text-muted-foreground">digite o e-mail da sua conta. se ele estiver cadastrado, enviamos um código para criar uma senha nova.</p>
          <CampoTexto rotulo="e-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" disabled={enviando} className="h-12 w-full rounded-xl text-base">
            {enviando ? "enviando…" : "enviar código"}
          </Button>
        </form>
      ) : (
        <form onSubmit={salvar} className="space-y-3">
          <p className="text-sm text-muted-foreground">
            se <strong className="text-ebano">{email}</strong> tiver conta no clavier, o código chegou. olhe também a caixa de spam.
          </p>
          <CampoTexto
            rotulo="código"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
            className="h-14 rounded-xl bg-papel text-center text-2xl tracking-[0.5em]"
            required
          />
          <CampoTexto rotulo="senha nova (mínimo 6 caracteres)" type="password" autoComplete="new-password" minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} required />
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" disabled={enviando || codigo.length !== 6} className="h-12 w-full rounded-xl text-base">
            {enviando ? "salvando…" : "salvar senha nova"}
          </Button>
          <button type="button" onClick={() => setCodigoEnviado(false)} className="block w-full text-center text-sm text-muted-foreground hover:text-ebano">
            não chegou? pedir de novo
          </button>
        </form>
      )}

      <p className="text-center text-sm text-muted-foreground">
        lembrou a senha? <Link to="/boas-vindas" className="text-ebano underline underline-offset-2">voltar para o início</Link>
      </p>
    </div>
  );
}
