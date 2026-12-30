import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { AreaEnvio } from "@/components/AreaEnvio";
import { CampoPeca } from "@/components/CampoPeca";
import { ComecoDaLeitura } from "@/components/ComecoDaLeitura";
import { ItemAnalise } from "@/components/ItemAnalise";
import { useAnalises } from "@/dados/useAnalises";
import { enviarPartitura, descreverProgresso } from "@/services/leituraService";
import { consultas } from "@/lib/consultas";
import { Marca } from "@/components/Marca";
import { AvisoNaoPartitura } from "@/components/AvisoNaoPartitura";

const FORMATOS_ACEITOS = /\.(pdf|musicxml|xml|mxl)$/i;

export function EnviarPartitura() {
  const navigate = useNavigate();
  const [arquivo, setArquivo] = useState(null);
  const [peca, setPeca] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [progresso, setProgresso] = useState(null);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { analises } = useAnalises();
  const naTela = useRef(true);

  useEffect(() => {
    naTela.current = true;
    return () => {
      naTela.current = false;
    };
  }, []);

  async function analisar(e) {
    e.preventDefault();
    if (!arquivo) return;
    setEnviando(true);
    setProgresso(null);
    setErro("");
    try {
      const analise = await enviarPartitura(arquivo, setProgresso, peca);
      consultas.invalidateQueries({ queryKey: ["analises"] });
      if (naTela.current) navigate(`/analises/${analise.id}`);
    } catch (falha) {
      const codigo = falha.response?.data?.codigo;
      if (codigo === "nao-e-partitura" || codigo === "partitura-deitada") {
        setArquivo(null);
        setAviso({ detalhe: falha.response.data.error, titulo: codigo === "partitura-deitada" ? "esta partitura está deitada." : undefined });
      } else {
        setErro(falha.response?.data?.error ?? "não foi possível analisar a partitura");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <AvisoNaoPartitura detalhe={aviso?.detalhe} titulo={aviso?.titulo} onFechar={fecharAviso} />
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.2 }}>
          <h1 className="font-heading text-7xl leading-none text-ebano italic sm:text-8xl lg:text-9xl">
            <Marca />
          </h1>
          <p className="mt-2 text-muted-foreground">envie uma partitura e descubra a tonalidade, o compasso, o andamento e o nível de dificuldade</p>
        </motion.div>

        <form onSubmit={analisar} className="space-y-3">
          <AreaEnvio
            arquivo={arquivo}
            onSelecionar={(novo) => {
              setErro("");
              if (!FORMATOS_ACEITOS.test(novo.name)) {
                setArquivo(null);
                setAviso({ detalhe: "este formato não é de partitura." });
                return;
              }
              setArquivo(novo);
            }}
          />
          {arquivo && <CampoPeca valor={peca} onMudar={setPeca} desativado={enviando} />}
          {erro && <p className="text-sm text-destructive">{erro}</p>}
          <Button type="submit" disabled={!arquivo || enviando} className="h-12 w-full rounded-xl text-base">
            {enviando ? descreverProgresso(progresso) : "analisar partitura"}
          </Button>
          {enviando && <ComecoDaLeitura progresso={progresso} podeSair />}
        </form>
      </div>

      {analises.length > 0 && (
        <section className="space-y-3 lg:pt-2">
          <h2 className="rotulo text-muted-foreground">análises recentes</h2>
          {analises.map((analise) => (
            <ItemAnalise key={analise.id} analise={analise} />
          ))}
        </section>
      )}
    </div>
  );
}
