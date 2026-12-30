const crypto = require('crypto');
const AnaliseService = require('./AnaliseService');
const AnaliseRepository = require('../repositories/AnaliseRepository');
const { identificarGenero } = require('../analise/genero');
const { ErroApp } = require('../utils/ErroApp');

const VALIDADE = 60 * 60 * 1000;
const previas = new Map();

function limparVencidas() {
    const agora = Date.now();
    for (const [chave, previa] of previas) {
        if (agora - previa.criadaEm > VALIDADE) previas.delete(chave);
    }
}

function resumir(chave, analise) {
    return {
        chave,
        titulo: analise.titulo,
        compositor: analise.compositor ?? analise.obra?.coletanea?.nome ?? null,
        tonalidade: analise.tonalidade.nome,
        compasso: analise.compasso.formula,
        andamento: analise.andamento.bpm ? `${analise.andamento.bpm} bpm` : 'livre',
        dificuldade: { nivel: analise.dificuldade.rotulo, pontuacao: analise.dificuldade.pontuacao },
        instrumento: analise.instrumento?.nome ?? null,
        genero: identificarGenero({ titulo: analise.titulo, coletanea: analise.obra?.coletanea, palavras: analise.palavras })?.nome ?? null,
    };
}

class PreviaService {
    async fazer(arquivo, avisar, peca = '') {
        limparVencidas();
        const impressao = arquivo?.buffer ? crypto.createHash('sha256').update(arquivo.buffer).update(String(peca)).digest('hex') : null;
        const repetida = [...previas.entries()].find(([, previa]) => previa.impressao === impressao);
        if (repetida) return resumir(repetida[0], repetida[1].analise);

        const analise = await AnaliseService.montarAnalise(arquivo, avisar, peca);
        const chave = crypto.randomUUID();
        previas.set(chave, { analise, impressao, criadaEm: Date.now(), salvas: {} });
        return resumir(chave, analise);
    }

    async salvar(chave, usuario) {
        limparVencidas();
        const previa = previas.get(chave);
        if (!previa) throw new ErroApp('a prévia expirou. envie a partitura de novo.', 404);
        if (!previa.salvas[usuario.id]) {
            previa.salvas[usuario.id] = AnaliseRepository.create(usuario.id, previa.analise).then((criada) => criada.id);
        }
        return { id: await previa.salvas[usuario.id] };
    }
}

module.exports = new PreviaService();
