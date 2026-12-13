const AnaliseRepository = require('../repositories/AnaliseRepository');
const { lerPartitura } = require('../analise/leitorMusicXml');
const { converterPdf } = require('../analise/conversorPdf');
const { identificarTonalidade } = require('../analise/tonalidade');
const { descreverCompasso, identificarAndamento } = require('../analise/ritmo');
const { calcularMetricas, classificarDificuldade } = require('../analise/dificuldade');
const { gerarDicas } = require('../analise/dicas');

class AnaliseService {
    listarTodas() {
        return AnaliseRepository.findAll().map(({ id, arquivo, titulo, tonalidade, dificuldade, criadaEm }) => ({
            id, arquivo, titulo, tonalidade: tonalidade.nome, dificuldade, criadaEm,
        }));
    }

    buscarPorId(id) {
        return AnaliseRepository.findById(id);
    }

    async analisar(arquivo) {
        if (!arquivo) {
            throw new Error('envie um arquivo pdf ou musicxml no campo "partitura".');
        }

        const ehPdf = /\.pdf$/i.test(arquivo.originalname);
        const partitura = ehPdf ? await converterPdf(arquivo) : arquivo;
        const dados = lerPartitura(partitura);
        const tonalidade = identificarTonalidade(dados.armadura, dados.notas);
        const compasso = descreverCompasso(dados.compasso);
        const andamento = identificarAndamento(dados.bpm, dados.palavras);
        const metricas = calcularMetricas(dados, andamento);
        const dificuldade = classificarDificuldade(metricas, tonalidade);
        const dicas = gerarDicas({ metricas, tonalidade, compasso, andamento });

        return AnaliseRepository.create({
            arquivo: arquivo.originalname,
            origem: ehPdf ? 'pdf' : 'musicxml',
            titulo: dados.titulo ?? arquivo.originalname.replace(/\.(musicxml|xml|mxl|pdf)$/i, '').replace(/[-_]+/g, ' '),
            compositor: dados.compositor,
            tonalidade,
            compasso,
            andamento,
            dificuldade,
            metricas,
            dicas,
            criadaEm: new Date().toISOString(),
        });
    }
}

module.exports = new AnaliseService();
