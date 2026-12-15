import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { confirmarCodigo, reenviarCodigo } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

const TEXTOS = {
  cadastro: "para ativar a sua conta, digite o código de 6 números que enviamos para",
  entrada: "por segurança, a conta de professor pede um código a cada entrada. enviamos para",
};

export function ConfirmarCodigo({ email, tipo, onConfirmado, onVoltar }) {
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [espera, setEspera] = useState(60);

  useEffect(() => {
    if (espera === 0) return;
    const relogio = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(relogio);
  }, [espera]);

  async function confirmar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      onConfirmado(await confirmarCodigo({ email, tipo, codigo }));
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  async function reenviar() {
    setErro("");
    setAviso("");
    try {
      await reenviarCodigo({ email, tipo });
      setAviso("enviamos um código novo.");
      setEspera(60);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {TEXTOS[tipo]} <strong className="text-ebano">{email}</strong>. olhe também a caixa de spam.
      </p>
      <form onSubmit={confirmar} className="space-y-3">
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
        {erro && <p className="text-sm text-destructive">{erro}</p>}
        {aviso && <p className="text-sm text-ouro">{aviso}</p>}
        <Button type="submit" disabled={enviando || codigo.length !== 6} className="h-12 w-full rounded-xl text-base">
          {enviando ? "conferindo…" : "confirmar"}
        </Button>
      </form>
      <div className="flex justify-between text-sm text-muted-foreground">
        <button type="button" onClick={onVoltar} className="hover:text-ebano">← trocar e-mail</button>
        <button type="button" onClick={reenviar} disabled={espera > 0} className="hover:text-ebano disabled:opacity-60">
          {espera > 0 ? `reenviar em ${espera}s` : "reenviar código"}
        </button>
      </div>
    </div>
  );
}
