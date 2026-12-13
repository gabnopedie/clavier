const AnaliseRepository = require('../repositories/AnaliseRepository');
const RepertorioRepository = require('../repositories/RepertorioRepository');
const { ErroApp } = require('../utils/ErroApp');
const { lerPartitura } = require('../analise/leitorMusicXml');
const { converterPdf } = require('../analise/conversorPdf');
const { identificarTonalidade } = require('../analise/tonalidade');
const { descreverCompasso, identificarAndamento } = require('../analise/ritmo');
const { calcularMetricas, classificarDificuldade } = require('../analise/dificuldade');
const { gerarDicas } = require('../analise/dicas');
const { gerarExpressao } = require('../analise/expressao');
const { identificarCompositor } = require('../analise/compositores');
const { identificarObra, consertarAcentos, limparNomeDoArquivo } = require('../analise/obra');
const { descreverCarater } = require('../analise/carater');
const { relacionarComAluno } = require('../analise/perfil');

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

        const completa = analise.obra ? analise : await this.completarObra(analise);
        const compositor = completa.obra?.compositor ?? identificarCompositor(completa.compositor);
        const carater = descreverCarater(completa);
        return {
            ...completa,
            podeEditar: dono,
            compositorInfo: compositor,
            carater,
            expressao: gerarExpressao({ ...completa, periodo: compositor?.periodo, carater }),
            paraVoce: usuario.perfil === 'aluno' ? relacionarComAluno(analise.dificuldade.pontuacao, usuario.nivel, analise.id) : null,
        };
    }

    async completarObra(analise) {
        const arquivo = consertarAcentos(analise.arquivo);
        const obra = await identificarObra({ titulo: consertarAcentos(analise.titulo), compositor: analise.compositor, arquivo }).catch(() => null);
        if (!obra) return { ...analise, arquivo, titulo: limparNomeDoArquivo(consertarAcentos(analise.titulo)) };
        return AnaliseRepository.updateIdentificacao(analise.id, {
            titulo: obra.titulo,
            compositor: obra.compositor?.nome ?? analise.compositor,
            arquivo,
            obra,
        });
    }

    async analisar(arquivo, usuario) {
        if (!arquivo) {
            throw new ErroApp('envie um arquivo pdf ou musicxml no campo "partitura".');
        }

        const ehPdf = /\.pdf$/i.test(arquivo.originalname);
        const nomeDoArquivo = consertarAcentos(arquivo.originalname);
        const obraPeloNome = ehPdf ? identificarObra({ arquivo: nomeDoArquivo }).catch(() => null) : null;
        let dados;
        try {
            dados = lerPartitura(ehPdf ? await converterPdf(arquivo) : arquivo);
        } catch (erro) {
            throw new ErroApp(erro.message);
        }
        const obra = ehPdf
            ? await obraPeloNome
            : await identificarObra({ titulo: dados.titulo, compositor: dados.compositor, arquivo: nomeDoArquivo }).catch(() => null);

        const tonalidade = identificarTonalidade(dados.armadura, dados.notas);
        const compasso = descreverCompasso(dados.compasso);
        const andamento = identificarAndamento(dados.bpm, dados.palavras);
        const metricas = calcularMetricas(dados, andamento);
        const dificuldade = classificarDificuldade(metricas, tonalidade);
        const dicas = gerarDicas({ metricas, tonalidade, compasso, andamento });
        const titulo = obra?.titulo ?? limparNomeDoArquivo((!ehPdf && dados.titulo) || nomeDoArquivo);
        const compositor = obra?.compositor?.nome ?? (ehPdf ? null : identificarCompositor(dados.compositor)?.nome) ?? null;

        return AnaliseRepository.create(usuario.id, {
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
            dicas,
        });
    }

    async atualizarIdentificacao(id, usuario, { titulo, compositor }) {
        const analise = await AnaliseRepository.findById(id);
        if (!analise || analise.usuarioId !== usuario.id) throw new ErroApp('análise não encontrada.', 404);

        const novoTitulo = String(titulo ?? analise.titulo).trim().slice(0, 200);
        if (!novoTitulo) throw new ErroApp('o título não pode ficar vazio.');
        const nomeDado = compositor?.trim() || null;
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
