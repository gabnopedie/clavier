const { Codigo } = require('../entities');

const VALIDADE_EM_MINUTOS = 15;

class CodigoRepository {
    async findAtual(usuarioId, tipo) {
        return Codigo.findOne({ where: { usuario_id: usuarioId, tipo }, order: [['id', 'DESC']], raw: true });
    }

    async create(usuarioId, tipo, codigoHash) {
        await Codigo.destroy({ where: { usuario_id: usuarioId, tipo } });
        await Codigo.create({
            usuario_id: usuarioId,
            tipo,
            codigo_hash: codigoHash,
            expira_em: new Date(Date.now() + VALIDADE_EM_MINUTOS * 60 * 1000),
            criado_em: new Date(),
        });
    }

    async somarTentativa(id) {
        await Codigo.increment('tentativas', { where: { id } });
    }

    async apagar(id) {
        await Codigo.destroy({ where: { id } });
    }
}

module.exports = new CodigoRepository();
