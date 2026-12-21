const AnaliseRepository = require('../repositories/AnaliseRepository');
const RepertorioRepository = require('../repositories/RepertorioRepository');
const { ErroApp, naoEPartitura } = require('../utils/ErroApp');
const { lerPartitura, lerPartituras } = require('../analise/leitorMusicXml');
const { unirPautasSoltas } = require('../analise/juntarPartes');
const { converterPdf } = require('../analise/conversorPdf');
const { identificarTonalidade } = require('../analise/tonalidade');
const { descreverCompasso, identificarAndamento } = require('../analise/ritmo');
const { calcularMetricas, classificarDificuldade } = require('../analise/dificuldade');
const { gerarDicas } = require('../analise/dicas');
const { gerarExpressao } = require('../analise/expressao');
const { identificarCompositor } = require('../analise/compositores');
const { identificarObra, consertarAcentos, limparNomeDoArquivo } = require('../analise/obra');
const { descreverCarater } = require('../analise/carater');
const { lerTextoDoPdf } = require('../analise/textoPdf');
const { lerTopoDaPagina } = require('../analise/ocr');
const { imagemDaPrimeiraPagina } = require('../analise/imagemPdf');
const { acharColetanea, ehColetanea, fichaDaColetanea } = require('../analise/coletanea');
const { identificarInstrumento } = require('../analise/instrumento');
const { montarGlossario } = require('../analise/glossario');
const { identificarGenero } = require('../analise/genero');
const { medirPadroes, identificarTipo } = require('../analise/tipoDePeca');

const LETRAS_DE_DOCUMENTO = 2000;
const MINIMO_DE_NOTAS = 8;

function conferirConteudo(arquivo) {
    const nome = arquivo.originalname.toLowerCase();
    const inicio = arquivo.buffer.subarray(0, 4).toString('latin1');
    if (nome.endsWith('.pdf')) return inicio === '%PDF';
    if (nome.endsWith('.mxl')) return inicio.startsWith('PK');
    const texto = arquivo.buffer.subarray(0, 16384).toString('utf8');
    return /<score-(partwise|timewise)\b/.test(texto);
}

function tituloLegivel(...opcoes) {
    const achado = opcoes.map((o) => limparNomeDoArquivo(o ?? '')).find((o) => /\p{L}/u.test(o));
    return achado ?? 'partitura sem título';
}
const { relacionarComAluno } = require('../analise/perfil');

function separarAutores(nome) {
    const partes = nome.split(/\s+(?:e|&|x|feat\.?|ft\.?)\s+|\s*[,/]\s*/i).map((p) => p.trim()).filter(Boolean);
    return partes.length > 1 ? partes : [];
}

function nomeConfiavel(lido, achado) {
    const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const doAchado = semAcento(achado).split(/[^\p{L}]+/u).filter(Boolean);
    const lidas = semAcento(lido).split(/[^\p{L}]+/u).filter(Boolean);
    if (lidas.join('').length < 6) return false;
    return lidas.every((p) => doAchado.includes(p));
}

class AnaliseService {
    async listar(usuario) {
        const analises = await AnaliseRepository.findAllByUsuario(usuario.id);
        return analises.map((a) => ({
            id: a.id,
            titulo: a.titulo,
            compositor: a.compositor,
            tonalidade: a.tonalidade.nome,
            dificuldade: a.dificuldade,
            paraVoce: usuario.perfil === 'aluno' ? relacionarComAluno(a.dificuldade.pontuacao, usuario.nivel, a.id) : null,
            criadaEm: a.criadaEm,
        }));
    }

    async buscarPorId(id, usuario) {
        const analise = await AnaliseRepository.findById(id);
        if (!analise) throw new ErroApp('análise não encontrada.', 404);

        const dono = analise.usuarioId === usuario.id;
        const recebeu = !dono && usuario.perfil === 'aluno' && (await RepertorioRepository.alunoTemAnalise(usuario.id, analise.id));
        if (!dono && !recebeu) throw new ErroApp('análise não encontrada.', 404);

        let completa = analise.obra ? analise : await this.completarObra(analise);
        if (!completa.obra?.coletanea && ehColetanea(completa.compositor)) completa = await this.trocarPorColetanea(completa);
        const compositor = completa.obra?.coletanea ? null : (completa.obra?.compositor ?? identificarCompositor(completa.compositor));
        const carater = descreverCarater(completa);
        return {
            ...completa,
            podeEditar: dono,
            compositorInfo: compositor,
            carater,
            expressao: gerarExpressao({ ...completa, periodo: compositor?.periodo, carater }),
            genero: identificarGenero({ titulo: completa.titulo, coletanea: completa.obra?.coletanea, palavras: completa.palavras }),
            tipo: identificarTipo(completa),
            glossario: montarGlossario(completa),
            paraVoce: usuario.perfil === 'aluno' ? relacionarComAluno(analise.dificuldade.pontuacao, usuario.nivel, analise.id) : null,
        };
    }

    async completarObra(analise) {
        const arquivo = consertarAcentos(analise.arquivo);
        const obra = await identificarObra({ titulo: consertarAcentos(analise.titulo), compositor: analise.compositor, arquivo }).catch(() => null);
        if (!obra) return { ...analise, arquivo, titulo: tituloLegivel(consertarAcentos(analise.titulo)) };
        return AnaliseRepository.updateIdentificacao(analise.id, {
            titulo: obra.titulo,
            compositor: obra.compositor?.nome ?? analise.compositor,
            arquivo,
            obra,
        });
    }

    async obraDeColetanea(titulo, textos) {
        const coletanea = acharColetanea(textos);
        if (!coletanea) return null;
        return { titulo: titulo ?? null, ano: null, historia: null, link: null, compositor: null, coletanea: await fichaDaColetanea(coletanea) };
    }

    async trocarPorColetanea(analise) {
        const obra = await this.obraDeColetanea(analise.titulo, [analise.compositor]);
        return AnaliseRepository.updateIdentificacao(analise.id, { titulo: analise.titulo, compositor: null, arquivo: analise.arquivo, obra });
    }

    async identificarComCandidatos({ candidatos = [], ...pistas }) {
        const nomes = [...new Set(candidatos.filter((c) => !ehColetanea(c)).flatMap((c) => [c, ...separarAutores(c)]))];
        const achadas = [];
        for (const compositor of nomes) {
            const obra = await identificarObra({ ...pistas, compositor }).catch(() => null);
            if (obra?.compositor && (obra.ano || obra.historia)) return obra;
            if (obra?.compositor && nomeConfiavel(compositor, obra.compositor.nome)) achadas.push(obra);
        }
        return achadas[0] ?? identificarObra(pistas).catch(() => null);
    }

    async analisar(arquivo, usuario, avisar) {
        return AnaliseRepository.create(usuario.id, await this.montarAnalise(arquivo, avisar));
    }

    async montarAnalise(arquivo, avisar = () => {}) {
        if (!arquivo) {
            throw new ErroApp('envie um arquivo pdf ou musicxml no campo "partitura".');
        }

        if (!conferirConteudo(arquivo)) {
            throw naoEPartitura('o conteúdo deste arquivo não é de uma partitura em pdf ou musicxml.');
        }

        const ehPdf = /\.pdf$/i.test(arquivo.originalname);
        const nomeDoArquivo = consertarAcentos(arquivo.originalname);
        const impresso = ehPdf ? await lerTextoDoPdf(arquivo.buffer).catch(() => ({})) : null;
        if (impresso?.letras > LETRAS_DE_DOCUMENTO) {
            throw naoEPartitura('este pdf parece ser um documento de texto, não uma partitura.');
        }
        const temTextoImpresso = Boolean(impresso?.titulo || impresso?.compositor);
        const obraPeloTexto = temTextoImpresso
            ? (await this.obraDeColetanea(impresso.titulo, [impresso.texto, impresso.compositor])) ??
              identificarObra({ titulo: impresso.titulo ?? null, compositor: impresso.compositor ?? null, arquivo: nomeDoArquivo }).catch(() => null)
            : null;
        const imagem = ehPdf && !temTextoImpresso ? await imagemDaPrimeiraPagina(arquivo.buffer).catch(() => null) : null;
        const obraPelaImagem = imagem
            ? lerTopoDaPagina(imagem, { tratar: true })
                  .then(async (lido) => ({
                      obra:
                          (await this.obraDeColetanea(lido.titulo, [lido.texto])) ??
                          await this.identificarComCandidatos({ titulo: lido.titulo ?? null, compositor: null, arquivo: nomeDoArquivo, candidatos: lido.candidatos ?? [] }),
                      bpm: lido.bpm,
                      topo: lido.texto,
                  }))
                  .catch(() => null)
            : null;
        const mostrarComeco = async (partituras) => {
            const comeco = lerPartituras(partituras);
            const obra = (await obraPeloTexto) ?? (await obraPelaImagem)?.obra;
            avisar({
                comeco: {
                    titulo: obra?.titulo ?? null,
                    compositor: obra?.compositor?.nome ?? null,
                    armadura: identificarTonalidade(comeco.armadura, comeco.notas).armadura,
                    compasso: descreverCompasso(comeco.compasso).formula,
                },
            });
        };
        let convertido = null;
        let dados;
        try {
            convertido = ehPdf ? await converterPdf(arquivo, avisar, (partituras) => mostrarComeco(partituras).catch(() => null)) : null;
            dados = convertido ? unirPautasSoltas(lerPartituras(convertido.partituras)) : lerPartitura(arquivo);
        } catch (erro) {
            if (erro.deitada) throw new ErroApp(erro.message, 422, 'partitura-deitada');
            if (erro.naoEPartitura || !ehPdf) throw naoEPartitura(erro.message);
            if (/cannot|undefined|failed|invalid|parse/i.test(erro.message)) {
                throw naoEPartitura('não consegui abrir este pdf: ele pode estar corrompido ou protegido.');
            }
            throw new ErroApp(erro.message);
        }
        if (dados.notas.length < MINIMO_DE_NOTAS) {
            throw naoEPartitura('encontrei pouquíssimas notas neste arquivo.');
        }

        const daImagem = obraPelaImagem ? await obraPelaImagem : null;
        const obraDaImagem = daImagem?.obra ?? null;
        let bpmImpresso = impresso?.bpm ?? daImagem?.bpm ?? null;
        let topo = impresso?.topo || daImagem?.topo || '';
        let pistas = { titulo: dados.titulo, compositor: dados.compositor, arquivo: nomeDoArquivo };
        if (ehPdf && !temTextoImpresso && !obraDaImagem?.titulo) {
            const lido = convertido?.pagina ? await lerTopoDaPagina(convertido.pagina).catch(() => ({})) : {};
            pistas = { titulo: lido.titulo ?? null, compositor: null, arquivo: nomeDoArquivo, candidatos: lido.candidatos ?? [], texto: lido.texto };
            bpmImpresso ??= lido.bpm ?? null;
            topo ||= lido.texto ?? '';
        }
        const obraDeHinario = pistas.texto ? await this.obraDeColetanea(pistas.titulo, [pistas.texto]) : null;
        const obra = obraDeHinario ?? obraPeloTexto ? await obraPeloTexto : obraDaImagem?.titulo ? obraDaImagem : await this.identificarComCandidatos(pistas);

        const tonalidade = identificarTonalidade(dados.armadura, dados.notas);
        const compasso = descreverCompasso(dados.compasso);
        const andamento = identificarAndamento(dados.bpm ?? bpmImpresso, [topo, ...dados.palavras]);
        const metricas = { ...calcularMetricas(dados, andamento), paginas: convertido?.paginas ?? null, paginasSemNotas: convertido?.semNotas ?? 0 };
        const dificuldade = classificarDificuldade(metricas, tonalidade);
        const dicas = gerarDicas({ metricas, tonalidade, compasso, andamento });
        const instrumento = identificarInstrumento(dados.partes, ehPdf);
        const titulo = obra?.titulo ?? tituloLegivel(!ehPdf && dados.titulo, nomeDoArquivo);
        const compositor = obra?.coletanea ? null : (obra?.compositor?.nome ?? (ehPdf ? impresso?.compositor : identificarCompositor(dados.compositor)?.nome) ?? null);

        return {
            arquivo: nomeDoArquivo,
            origem: ehPdf ? 'pdf' : 'musicxml',
            titulo: titulo.slice(0, 200),
            compositor,
            obra: obra ?? undefined,
            tonalidade,
            compasso,
            andamento,
            dificuldade,
            metricas,
            padroes: medirPadroes(dados.notas),
            dicas,
            instrumento,
            simbolos: dados.simbolos,
            dinamicas: dados.dinamicas,
            figuras: dados.figuras,
            pausas: dados.pausas,
            palavras: [...new Set(dados.palavras)].slice(0, 40),
        };
    }

    async excluir(id, usuario) {
        const analise = await AnaliseRepository.findById(id);
        if (!analise || analise.usuarioId !== usuario.id) throw new ErroApp('análise não encontrada.', 404);
        await AnaliseRepository.delete(id);
    }

    async salvarBiografia(id, usuario, { texto }) {
        const analise = await AnaliseRepository.findById(id);
        if (!analise || analise.usuarioId !== usuario.id) throw new ErroApp('análise não encontrada.', 404);
        await AnaliseRepository.updateBiografia(id, texto);
        return this.buscarPorId(id, usuario);
    }

    async atualizarIdentificacao(id, usuario, { titulo, compositor }) {
        const analise = await AnaliseRepository.findById(id);
        if (!analise || analise.usuarioId !== usuario.id) throw new ErroApp('análise não encontrada.', 404);

        const novoTitulo = titulo ?? analise.titulo;
        const nomeDado = compositor;
        const daColetanea = await this.obraDeColetanea(novoTitulo, [nomeDado]);
        if (daColetanea) {
            await AnaliseRepository.updateIdentificacao(id, { titulo: novoTitulo.slice(0, 200), compositor: null, arquivo: analise.arquivo, obra: daColetanea });
            return this.buscarPorId(id, usuario);
        }
        const obra = await identificarObra({ titulo: novoTitulo, compositor: nomeDado, arquivo: analise.arquivo }).catch(() => null);

        await AnaliseRepository.updateIdentificacao(id, {
            titulo: (obra?.titulo ?? novoTitulo).slice(0, 200),
            compositor: obra?.compositor?.nome ?? (nomeDado ? identificarCompositor(nomeDado).nome : null),
            arquivo: consertarAcentos(analise.arquivo),
            obra,
        });
        return this.buscarPorId(id, usuario);
    }
}

module.exports = new AnaliseService();
