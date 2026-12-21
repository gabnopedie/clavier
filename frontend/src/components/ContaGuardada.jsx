import { Button } from "@/components/ui/button";

export function ContaGuardada({ conta, enviando, erro, onRecuperar, onVoltar }) {
  const naLixeira = conta.situacao === "excluida";

  return (
    <div className="superficie space-y-4 rounded-2xl p-6 text-center">
      <h2 className="font-heading text-3xl text-ebano italic">
        {naLixeira ? "sua conta está na lixeira" : "sua conta está desativada"}
      </h2>
      <p className="text-sm text-muted-foreground">
        {naLixeira
          ? `ela será apagada de vez em ${new Date(conta.apagadaEm).toLocaleDateString("pt-BR")}. até lá, você pode recuperar tudo.`
          : "suas análises e seu repertório continuam guardados. é só reativar para voltar."}
      </p>
      {erro && <p className="text-sm text-destructive">{erro}</p>}
      <Button type="button" disabled={enviando} onClick={onRecuperar} className="h-12 w-full rounded-xl text-base">
        {enviando ? "aguarde…" : naLixeira ? "recuperar minha conta" : "reativar minha conta"}
      </Button>
      <button type="button" onClick={onVoltar} className="text-sm text-muted-foreground hover:text-ebano">
        agora não
      </button>
    </div>
  );
}
