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
const { identificarCompositor, buscarCompositor } = require('../analise/compositores');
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

        const compositor = await buscarCompositor(analise.compositor);
        return {
            ...analise,
            podeEditar: dono,
            compositorInfo: compositor,
            expressao: gerarExpressao({ ...analise, periodo: compositor?.periodo }),
            paraVoce: usuario.perfil === 'aluno' ? relacionarComAluno(analise.dificuldade.pontuacao, usuario.nivel, analise.id) : null,
        };
    }

    async analisar(arquivo, usuario) {
        if (!arquivo) {
            throw new ErroApp('envie um arquivo pdf ou musicxml no campo "partitura".');
        }

        const ehPdf = /\.pdf$/i.test(arquivo.originalname);
        let dados;
        try {
            dados = lerPartitura(ehPdf ? await converterPdf(arquivo) : arquivo);
        } catch (erro) {
            throw new ErroApp(erro.message);
        }

        const tonalidade = identificarTonalidade(dados.armadura, dados.notas);
        const compasso = descreverCompasso(dados.compasso);
        const andamento = identificarAndamento(dados.bpm, dados.palavras);
        const metricas = calcularMetricas(dados, andamento);
        const dificuldade = classificarDificuldade(metricas, tonalidade);
        const dicas = gerarDicas({ metricas, tonalidade, compasso, andamento });
        const compositor = identificarCompositor(dados.compositor);

        return AnaliseRepository.create(usuario.id, {
            arquivo: arquivo.originalname,
            origem: ehPdf ? 'pdf' : 'musicxml',
            titulo: dados.titulo ?? arquivo.originalname.replace(/\.(musicxml|xml|mxl|pdf)$/i, '').replace(/[-_]+/g, ' '),
            compositor: compositor?.nome ?? null,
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
        const novoCompositor = compositor?.trim() ? identificarCompositor(compositor.trim()).nome : null;

        await AnaliseRepository.updateIdentificacao(id, { titulo: novoTitulo, compositor: novoCompositor });
        return this.buscarPorId(id, usuario);
    }
}

module.exports = new AnaliseService();
