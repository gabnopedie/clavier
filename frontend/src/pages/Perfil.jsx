import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { SairDoClavier } from "@/components/SairDoClavier";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { rotuloNivel } from "@/lib/niveis";
import { reduzirImagem } from "@/lib/imagem";
import { trocarFoto } from "@/services/autenticacaoService";
import { mensagemDeErro } from "@/services/api";

export function Perfil() {
  const { usuario, atualizarUsuario, sair } = useAutenticacao();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(foto) {
    setSalvando(true);
    setErro("");
    try {
      atualizarUsuario(await trocarFoto(foto));
    } catch (falha) {
      setErro(falha.message && !falha.response ? falha.message : mensagemDeErro(falha));
    } finally {
      setSalvando(false);
    }
  }

  async function escolher(e) {
    const arquivo = e.target.files?.[0];
    if (arquivo) salvar(await reduzirImagem(arquivo).catch((falha) => (setErro(falha.message), null)));
  }

  return (
    <div className="mx-auto max-w-md space-y-8">
      <div className="flex flex-col items-center gap-4 pt-4 text-center">
        <label className="group relative cursor-pointer">
          <Avatar nome={usuario.nome} foto={usuario.foto} className="size-32 text-5xl ring-4 ring-papel" />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ebano/60 text-xs text-marfim opacity-0 transition group-hover:opacity-100">
            {salvando ? "salvando…" : "trocar foto"}
          </span>
          <input type="file" accept="image/*" className="sr-only" onChange={escolher} disabled={salvando} />
        </label>
        <div>
          <h1 className="font-heading text-5xl text-ebano">{usuario.nome.toLowerCase()}</h1>
          <p className="text-sm text-muted-foreground">{usuario.email}</p>
        </div>
        {erro && <p className="text-sm text-destructive">{erro}</p>}
        {usuario.foto && (
          <button type="button" onClick={() => salvar(null)} className="text-xs text-muted-foreground underline underline-offset-2">
            remover foto
          </button>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="superficie rounded-2xl p-4">
          <dt className="text-xs text-muted-foreground">perfil</dt>
          <dd className="font-heading text-2xl text-ebano">{usuario.perfil}</dd>
        </div>
        <div className="superficie rounded-2xl p-4">
          <dt className="text-xs text-muted-foreground">{usuario.perfil === "professor" ? "código da turma" : "nível"}</dt>
          <dd className="font-heading text-2xl text-ebano">{usuario.perfil === "professor" ? usuario.codigoTurma : rotuloNivel(usuario.nivel)}</dd>
        </div>
      </dl>

      <button type="button" onClick={sair} className="h-11 w-full rounded-xl border border-border text-sm text-muted-foreground hover:text-ebano">
        sair da conta
      </button>
      <SairDoClavier />
    </div>
  );
}
