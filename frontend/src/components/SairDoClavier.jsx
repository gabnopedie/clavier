import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { CampoTexto } from "@/components/CampoTexto";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { mudarSituacao } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

const OPCOES = {
  desativada: {
    titulo: "desativar a conta?",
    texto: "ninguém vê o seu perfil enquanto ela estiver desativada, e nada é apagado. para voltar, é só entrar de novo.",
    botao: "desativar",
  },
  excluida: {
    titulo: "excluir a conta?",
    texto: "ela fica 30 dias na lixeira. nesse prazo, é só entrar para recuperar. depois disso, tudo é apagado de vez.",
    botao: "excluir",
  },
};

export function SairDoClavier() {
  const { usuario, sair } = useAutenticacao();
  const [situacao, setSituacao] = useState(null);
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const opcao = OPCOES[situacao];

  function abrir(escolhida) {
    setSenha("");
    setErro("");
    setSituacao(escolhida);
  }

  async function confirmar(e) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      await mudarSituacao({ situacao, senha });
      sair();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  return (
    <div className="flex justify-center gap-6 text-xs text-muted-foreground">
      <button type="button" onClick={() => abrir("desativada")} className="underline underline-offset-2 hover:text-ebano">
        desativar conta
      </button>
      <button type="button" onClick={() => abrir("excluida")} className="underline underline-offset-2 hover:text-destructive">
        excluir conta
      </button>

      {opcao &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ebano/70 p-5" onClick={() => !enviando && setSituacao(null)}>
            <form
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="conta-titulo"
              onSubmit={confirmar}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md space-y-5 rounded-3xl border border-border bg-papel p-7 text-center"
            >
              <h2 id="conta-titulo" className="font-heading text-3xl text-ebano italic">{opcao.titulo}</h2>
              <p className="text-sm text-muted-foreground">{opcao.texto}</p>
              {situacao === "excluida" && usuario.perfil === "professor" && (
                <p className="text-sm text-muted-foreground">as peças que você enviou também saem do repertório dos seus alunos depois dos 30 dias.</p>
              )}
              <CampoTexto rotulo="sua senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoFocus />
              {erro && <p className="text-sm text-destructive">{erro}</p>}
              <div className="flex gap-3">
                <Button type="button" variant="outline" disabled={enviando} onClick={() => setSituacao(null)} className="h-11 flex-1 rounded-xl text-base">
                  cancelar
                </Button>
                <button type="submit" disabled={enviando} className="flutuante h-11 flex-1 rounded-xl bg-destructive text-base font-medium text-white disabled:opacity-60">
                  {enviando ? "aguarde…" : opcao.botao}
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}
    </div>
  );
}
