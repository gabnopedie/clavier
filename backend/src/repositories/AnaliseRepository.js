const { Analise } = require('../entities');

function montar(analise) {
    if (!analise) return undefined;
    const linha = analise.get({ plain: true });
    const dados = typeof linha.dados === 'string' ? JSON.parse(linha.dados) : linha.dados;
    return {
        ...dados,
        id: linha.id,
        usuarioId: linha.usuario_id,
        titulo: linha.titulo,
        compositor: linha.compositor,
        criadaEm: linha.criada_em,
    };
}

class AnaliseRepository {
    async findAllByUsuario(usuarioId) {
        const analises = await Analise.findAll({
            where: { usuario_id: usuarioId },
            order: [
                ['criada_em', 'DESC'],
                ['id', 'DESC'],
            ],
        });
        return analises.map(montar);
    }

    async findById(id) {
        return montar(await Analise.findByPk(id));
    }

    async create(usuarioId, analise) {
        const { titulo, compositor, dificuldade, ...resto } = analise;
        const criada = await Analise.create({
            usuario_id: usuarioId,
            titulo,
            compositor,
            nivel: dificuldade.nivel,
            pontuacao: dificuldade.pontuacao,
            dados: { ...resto, dificuldade },
        });
        return this.findById(criada.id);
    }

    async updateIdentificacao(id, { titulo, compositor, arquivo, obra }) {
        const analise = await Analise.findByPk(id);
        if (!analise) return undefined;
        const dados = typeof analise.dados === 'string' ? JSON.parse(analise.dados) : analise.dados;
        await analise.update({ titulo, compositor, dados: { ...dados, arquivo, obra: obra ?? null } });
        return this.findById(id);
    }

    async updateBiografia(id, biografia) {
        const analise = await Analise.findByPk(id);
        if (!analise) return undefined;
        const dados = typeof analise.dados === 'string' ? JSON.parse(analise.dados) : analise.dados;
        await analise.update({ dados: { ...dados, biografia } });
        return this.findById(id);
    }

    async delete(id) {
        return Analise.destroy({ where: { id } });
    }
}

module.exports = new AnaliseRepository();
