import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { AreaEnvio } from "@/components/AreaEnvio";
import { CampoPeca } from "@/components/CampoPeca";
import { ComecoDaLeitura } from "@/components/ComecoDaLeitura";
import { fazerPrevia, descreverProgresso } from "@/services/leituraService";

const BLOQUEADOS = ["a escala para ouvir e o metrônomo", "dicas de estudo e de expressão", "figuras rítmicas e glossário ilustrado", "a história da peça e do compositor"];

function Linha({ titulo, valor }) {
  if (!valor) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-0">
      <dt className="text-xs text-muted-foreground">{titulo}</dt>
      <dd className="text-right font-heading text-lg text-ebano">{valor}</dd>
    </div>
  );
}

export function PreviaSemConta() {
  const [aberto, setAberto] = useState(false);
  const [arquivo, setArquivo] = useState(null);
  const [peca, setPeca] = useState("");
  const [previa, setPrevia] = useState(null);
  const [erro, setErro] = useState("");
  const [lendo, setLendo] = useState(false);
  const [progresso, setProgresso] = useState(null);

  async function decifrar() {
    setErro("");
    setLendo(true);
    setProgresso(null);
    try {
      const resultado = await fazerPrevia(arquivo, setProgresso, peca);
      sessionStorage.setItem("clavier.previa", resultado.chave);
      setPrevia(resultado);
    } catch (falha) {
      setErro(falha.response?.data?.error ?? "não consegui ler esta partitura agora. tente de novo daqui a pouco.");
    } finally {
      setLendo(false);
    }
  }

  function recomecar() {
    setArquivo(null);
    setPeca("");
    setPrevia(null);
    setErro("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="luminoso rounded-xl px-2.5 py-3 font-heading text-[length:min(1.15rem,calc((100vw-8rem)/17.3))] whitespace-nowrap italic sm:px-6 sm:py-3 sm:text-xl"
      >
        decifre sua partitura aqui!
      </button>

      <AnimatePresence>
        {aberto && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" onClick={() => setAberto(false)}>
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90svh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border border-border bg-papel p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-heading text-3xl text-ebano italic">{previa ? "a sua prévia" : "experimente sem conta"}</p>
                  <p className="text-sm text-muted-foreground">{previa ? "isto é só o começo da análise." : "envie uma partitura e veja informações na hora."}</p>
                </div>
                <button type="button" onClick={() => setAberto(false)} className="text-muted-foreground hover:text-ebano" aria-label="fechar">✕</button>
              </div>

              {!previa && (
                <>
                  <AreaEnvio arquivo={arquivo} onSelecionar={setArquivo} />
                  {arquivo && <CampoPeca valor={peca} onMudar={setPeca} desativado={lendo} />}
                  {erro && <p className="text-sm text-destructive">{erro}</p>}
                  <button type="button" disabled={!arquivo || lendo} onClick={decifrar} className="flutuante w-full rounded-xl bg-ebano px-6 py-3 font-heading text-xl text-marfim italic disabled:opacity-50">
                    {lendo ? descreverProgresso(progresso) : "decifrar"}
                  </button>
                  {lendo && (progresso?.paginas > 3 ? <ComecoDaLeitura progresso={progresso} /> : <p className="text-center text-xs text-muted-foreground">pdfs podem levar até um minuto.</p>)}
                </>
              )}

              {previa && (
                <>
                  <dl className="rounded-2xl border border-border px-4">
                    <Linha titulo="peça" valor={previa.titulo} />
                    <Linha titulo="compositor" valor={previa.compositor} />
                    <Linha titulo="gênero" valor={previa.genero} />
                    <Linha titulo="tonalidade" valor={previa.tonalidade} />
                    <Linha titulo="compasso" valor={previa.compasso} />
                    <Linha titulo="andamento" valor={previa.andamento} />
                    <Linha titulo="instrumento" valor={previa.instrumento} />
                    <Linha titulo="nível" valor={`${previa.dificuldade.nivel} · ${previa.dificuldade.pontuacao} de 100`} />
                  </dl>
                  <div className="rounded-2xl bg-ebano/5 p-4">
                    <p className="text-sm text-ebano">entre para liberar a análise completa:</p>
                    <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                      {BLOQUEADOS.map((item) => (
                        <li key={item}>🔒 {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Link to="/entrar/aluno" className="flutuante rounded-xl bg-ebano px-4 py-3 text-center font-heading text-lg text-marfim italic">sou aluno</Link>
                    <Link to="/entrar/professor" className="flutuante rounded-xl px-4 py-3 text-center font-heading text-lg text-ebano italic">sou professor</Link>
                  </div>
                  <button type="button" onClick={recomecar} className="block w-full text-center text-xs text-muted-foreground underline underline-offset-4">
                    decifrar outra partitura
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
