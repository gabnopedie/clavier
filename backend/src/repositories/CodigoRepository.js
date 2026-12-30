const { literal, Op } = require('sequelize');
const { Codigo } = require('../entities');

const VALIDADE_EM_MINUTOS = 15;
const MAXIMO_DE_TENTATIVAS = 5;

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

    async usarTentativa(id) {
        const [mudou] = await Codigo.update({ tentativas: literal('tentativas + 1') }, { where: { id, tentativas: { [Op.lt]: MAXIMO_DE_TENTATIVAS } } });
        return mudou > 0;
    }

    async apagar(id) {
        return (await Codigo.destroy({ where: { id } })) > 0;
    }
}

module.exports = new CodigoRepository();
