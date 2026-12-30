import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { MedidorNivel } from "@/components/MedidorNivel";
import { Cartao3D } from "@/components/Cartao3D";
import { Surgir } from "@/components/Surgir";
import { CartaoInfo } from "@/components/CartaoInfo";
import { CartaoCompositor } from "@/components/CartaoCompositor";
import { EditarIdentificacao } from "@/components/EditarIdentificacao";
import { EnviarParaAluno } from "@/components/EnviarParaAluno";
import { Metronomo } from "@/components/Metronomo";
import { EscalaTonalidade } from "@/components/EscalaTonalidade";
import { SeloRelacao } from "@/components/SeloRelacao";
import { useAnalise } from "@/dados/useAnalise";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { RetratoCompositor } from "@/components/RetratoCompositor";
import { RetratoHinario } from "@/components/RetratoHinario";
import { BiografiaDoProfessor } from "@/components/BiografiaDoProfessor";
import { CartaoInstrumento } from "@/components/CartaoInstrumento";
import { CartaoGenero } from "@/components/CartaoGenero";
import { FigurasRitmicas } from "@/components/FigurasRitmicas";
import { Glossario } from "@/components/Glossario";
import { ExcluirAnalise } from "@/components/ExcluirAnalise";
import { Fonte } from "@/components/Fonte";
import { PorQueEsteNivel } from "@/components/PorQueEsteNivel";

function resumir(texto, limite = 650) {
  if (texto.length <= limite) return texto;
  const corte = texto.slice(0, limite);
  const fim = corte.lastIndexOf(". ");
  return fim > 200 ? corte.slice(0, fim + 1) : `${corte.trim()}…`;
}

function Secao({ titulo, children, atraso = 0 }) {
  return (
    <Surgir atraso={atraso}>
      <section className="space-y-3">
        {titulo && <h2 className="font-heading text-3xl text-ebano">{titulo}</h2>}
        {children}
      </section>
    </Surgir>
  );
}

function descreverArmadura(tonalidade) {
  if (tonalidade.foraDaArmadura) return `deduzida pelas notas: a armadura (${tonalidade.armadura}) não indica este tom`;
  return `armadura: ${tonalidade.armadura}${tonalidade.modoDeduzido ? ", modo deduzido pelas notas da peça" : ""}`;
}

export function ResultadoAnalise() {
  const { id } = useParams();
  const { usuario } = useAutenticacao();
  const navigate = useNavigate();
  const { analise, setAnalise, carregando, erro } = useAnalise(id);

  if (carregando) return <p className="text-sm text-muted-foreground">carregando…</p>;
  if (erro) return <p className="text-sm text-destructive">{erro}</p>;

  const { tonalidade, compasso, andamento, dificuldade, metricas, dicas, expressao, paraVoce } = analise;
  const ehProfessor = usuario.perfil === "professor";
  const coletanea = analise.obra?.coletanea;
  const historia = analise.obra?.historia || analise.compositorInfo?.resumo || coletanea?.historia;
  const link = analise.obra?.link || analise.compositorInfo?.link || coletanea?.link;
  const rotulo = coletanea
    ? [coletanea.nome, coletanea.numero && `nº ${coletanea.numero}`].filter(Boolean).join(" · ")
    : [analise.compositorInfo?.nome, analise.obra?.ano].filter(Boolean).join(" · ");

  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-8 lg:space-y-10">
      <div className="flex items-center justify-between gap-4">
        <Link to={ehProfessor || analise.podeEditar ? "/" : "/repertorio"} className="inline-block text-sm text-muted-foreground hover:text-ebano">
          ← {ehProfessor || analise.podeEditar ? "analisar outra partitura" : "meu repertório"}
        </Link>
        {analise.podeEditar && <ExcluirAnalise analise={analise} depois={() => navigate("/", { replace: true })} />}
      </div>

      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-x-14 lg:gap-y-5">
        <div className="min-w-0 space-y-4">
          <p className="rotulo text-ouro">{rotulo.toLowerCase() || "a peça"}</p>
          <h1 className="font-heading text-5xl leading-[1.05] text-balance text-ebano italic lg:text-7xl">{analise.titulo.toLowerCase()}</h1>
        </div>
        {(coletanea || analise.compositorInfo) && (
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {coletanea ? <RetratoHinario coletanea={coletanea} /> : <RetratoCompositor compositor={analise.compositorInfo} />}
          </div>
        )}
        <div className="min-w-0 space-y-5">
          {analise.obra?.aConfirmar && (
            <p className="max-w-2xl rounded-xl border border-dashed border-ouro/60 px-4 py-3 text-sm text-ebano">
              o nome do compositor não aparece na partitura. ele foi deduzido pelo título, então vale conferir.
            </p>
          )}
          {historia && <p className="max-w-2xl leading-relaxed text-ebano">{resumir(historia)}</p>}
          {(!historia || analise.biografia) && <BiografiaDoProfessor key={analise.biografia ?? ""} analise={analise} onSalvo={setAnalise} />}
          <p className="max-w-2xl border-l-2 border-ouro pl-4 font-heading text-xl leading-snug text-ebano italic">
            {analise.carater.texto}
            <Fonte>{analise.carater.fonte}</Fonte>
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {link && (
              <a href={link} target="_blank" rel="noreferrer" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-ebano">
                ler mais na wikipédia
              </a>
            )}
            {analise.podeEditar && <EditarIdentificacao key={`${analise.titulo}-${analise.compositor ?? ""}`} analise={analise} onSalvo={setAnalise} />}
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-10">
        <div className="space-y-8">
          <Surgir>
            <Cartao3D inclinacao={7} className="rounded-2xl">
              <section className="space-y-3 rounded-2xl bg-ebano p-5 text-marfim shadow-[0_30px_60px_-25px_rgb(0_0_0/0.55)]">
                <div className="flex items-center gap-5">
                  <MedidorNivel valor={dificuldade.valor} claro />
                  <div className="flex-1">
                    <p className="text-xs text-marfim/85">nível de dificuldade</p>
                    <p className="font-heading text-4xl leading-tight">{dificuldade.rotulo}</p>
                  </div>
                  <p className="text-right text-xs text-marfim/85" style={{ transform: "translateZ(40px)" }}>
                    <span className="block font-heading text-5xl leading-none ouro-sobre-ebano">{dificuldade.pontuacao}</span>
                    de 100
                  </p>
                </div>
                {paraVoce && (
                  <div className="space-y-1.5 border-t border-marfim/15 pt-3">
                    <SeloRelacao relacao={paraVoce} className="bg-marfim text-ebano" />
                    <p className="text-sm text-marfim/85">{paraVoce.descricao}</p>
                  </div>
                )}
              </section>
            </Cartao3D>
          </Surgir>

          {paraVoce && (
            <motion.p
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="rounded-2xl border border-ouro/40 bg-ouro/10 px-5 py-4 font-heading text-2xl leading-snug text-ebano italic"
            >
              “{paraVoce.motivacao.texto}”
              <Fonte>{paraVoce.motivacao.fonte}</Fonte>
            </motion.p>
          )}

          <PorQueEsteNivel justificativas={analise.justificativas} bpmSuposto={metricas.bpmSuposto} />

          <Surgir atraso={0.1}>
            <dl className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <CartaoInfo titulo="tonalidade" valor={tonalidade.nome} detalhe={descreverArmadura(tonalidade)} />
              </div>
              <CartaoInfo titulo="compasso" valor={compasso.formula} detalhe={compasso.tipo} />
              <CartaoInfo titulo="andamento" valor={andamento.bpm ? `${andamento.bpm} bpm` : "livre"} detalhe={[andamento.indicacao, andamento.descricao].filter(Boolean).join(" · ")} />
              {analise.tipo && (
                <div className="col-span-2">
                  <CartaoInfo titulo="tipo de peça · beta" valor={analise.tipo.nome} detalhe={analise.tipo.motivo} />
                </div>
              )}
            </dl>
          </Surgir>

          {analise.instrumento && (
            <Surgir atraso={0.15}>
              <CartaoInstrumento instrumento={analise.instrumento} />
            </Surgir>
          )}

          {analise.genero && (
            <Surgir atraso={0.2}>
              <CartaoGenero genero={analise.genero} />
            </Surgir>
          )}

          {ehProfessor && analise.podeEditar && <EnviarParaAluno analiseId={analise.id} />}

          <Secao>
            {analise.obra?.historia && <CartaoCompositor compositor={analise.compositorInfo} />}
          </Secao>
        </div>
        <div className="space-y-8">
          <Secao>
            <EscalaTonalidade tonalidade={tonalidade} />
          </Secao>

          <Secao titulo="como sentir a música">
            <ul className="space-y-2">
              {expressao.map((dica) => (
                <li key={dica.texto} className="superficie rounded-xl border-l-2 border-l-ouro px-4 py-3 text-sm text-ebano">
                  {dica.texto}
                  <Fonte>{dica.fonte}</Fonte>
                </li>
              ))}
            </ul>
          </Secao>

          <Secao titulo="como estudar">
            <ul className="space-y-2">
              {dicas.map((dica) => (
                <li key={dica.texto} className="superficie rounded-xl px-4 py-3 text-sm text-ebano">
                  {dica.texto}
                  <Fonte>{dica.fonte}</Fonte>
                </li>
              ))}
            </ul>
          </Secao>

          {analise.figuras && Object.keys(analise.figuras).length > 0 && (
            <Secao titulo="figuras rítmicas">
              <FigurasRitmicas figuras={analise.figuras} pausas={analise.pausas} />
            </Secao>
          )}

          {analise.glossario?.length > 0 && (
            <Secao titulo="glossário da partitura">
              <Glossario itens={analise.glossario} />
            </Secao>
          )}

          <Secao>
            <Metronomo bpmInicial={andamento.bpm ?? 80} compassoInicial={compasso.formula} />
          </Secao>

          <Secao titulo={null}>
            <h2 className="rotulo text-muted-foreground">o que a análise mediu</h2>
            {metricas.paginasSemNotas > 0 && <p className="text-sm text-muted-foreground">não encontrei notas em {metricas.paginasSemNotas} de {metricas.paginas} páginas. se não for capa ou texto, a análise pode estar incompleta.</p>}
            <dl className="grid grid-cols-3 gap-2 text-center">
              <CartaoInfo titulo="notas" valor={metricas.totalNotas} />
              <CartaoInfo titulo="compassos" valor={metricas.compassos} />
              <CartaoInfo titulo="notas/seg" valor={metricas.notasPorSegundo} />
              <CartaoInfo titulo="extensão" valor={`${metricas.extensao} st`} />
              <CartaoInfo titulo="maior salto" valor={`${metricas.maiorSalto} st`} />
              <CartaoInfo titulo="acordes" valor={`${Math.round(metricas.acordes * 100)}%`} />
            </dl>
          </Secao>
        </div>
      </div>
    </motion.article>
  );
}
