import { CampoTexto } from "@/components/CampoTexto";

export function CampoPeca({ valor, onMudar, desativado }) {
  return (
    <div className="space-y-1.5">
      <CampoTexto
        rotulo="nome da peça e do compositor (opcional)"
        placeholder="ex.: prelúdio op. 28 nº 4, chopin"
        value={valor}
        maxLength={150}
        disabled={desativado}
        onChange={(e) => onMudar(e.target.value)}
      />
      <p className="text-xs text-muted-foreground">se a partitura for digitalizada ou estiver apagada, escrever o nome ajuda a achar a peça certa.</p>
    </div>
  );
}
