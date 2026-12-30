const { fn, col, literal, Op } = require('sequelize');
const { Usuario, Repertorio } = require('../entities');

class UsuarioRepository {
    async findById(id) {
        return Usuario.findByPk(id, { raw: true });
    }

    async findByIdComSenha(id) {
        return Usuario.scope('comSenha').findByPk(id, { raw: true });
    }

    async findByEmailComSenha(email) {
        return Usuario.scope('comSenha').findOne({ where: { email }, raw: true });
    }

    async findProfessorPorCodigo(codigo) {
        return Usuario.findOne({ where: { codigo_turma: codigo, perfil: 'professor', situacao: 'ativa' }, raw: true });
    }

    async findAlunosDoProfessor(professorId) {
        const linhas = await Usuario.findAll({
            attributes: [
                'id',
                'nome',
                'email',
                'nivel',
                'foto',
                'criado_em',
                [fn('count', col('repertorioDoAluno.id')), 'pecas'],
                [literal("coalesce(sum(`repertorioDoAluno`.`status` = 'concluida'), 0)"), 'concluidas'],
            ],
            include: [{ model: Repertorio, as: 'repertorioDoAluno', attributes: [] }],
            where: { professor_id: professorId, perfil: 'aluno', situacao: 'ativa' },
            group: ['Usuario.id'],
            order: [['nome', 'ASC']],
            raw: true,
        });
        return linhas.map((l) => ({ ...l, pecas: Number(l.pecas), concluidas: Number(l.concluidas) }));
    }

    async create({ nome, email, senhaHash, perfil, nivel, codigoTurma, professorId, emailVerificado }) {
        const usuario = await Usuario.create({
            nome,
            email,
            senha_hash: senhaHash,
            perfil,
            nivel,
            codigo_turma: codigoTurma,
            professor_id: professorId,
            email_verificado: emailVerificado,
        });
        return this.findById(usuario.id);
    }

    async confirmarEmail(id) {
        await Usuario.update({ email_verificado: true }, { where: { id } });
    }

    async updateSenha(id, senhaHash) {
        await Usuario.update({ senha_hash: senhaHash, email_verificado: true }, { where: { id } });
    }

    async updateNivel(id, nivel) {
        await Usuario.update({ nivel }, { where: { id } });
        return this.findById(id);
    }

    async updateFoto(id, foto) {
        await Usuario.update({ foto }, { where: { id } });
        return this.findById(id);
    }

    async updateSituacao(id, situacao) {
        await Usuario.update({ situacao, situacao_desde: situacao === 'ativa' ? null : new Date() }, { where: { id } });
        return this.findById(id);
    }

    async deleteExcluidosAntesDe(limite) {
        return Usuario.destroy({ where: { situacao: 'excluida', situacao_desde: { [Op.lt]: limite } } });
    }

    async updateProfessor(id, professorId) {
        await Usuario.update({ professor_id: professorId }, { where: { id } });
        return this.findById(id);
    }
}

module.exports = new UsuarioRepository();
