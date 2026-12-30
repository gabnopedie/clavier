const { Repertorio, Usuario, Analise } = require('../entities');

const RELACOES = [
    { model: Usuario, as: 'aluno', attributes: ['id', 'nome', 'nivel', 'foto'] },
    { model: Usuario, as: 'professor', attributes: ['id', 'nome'] },
    { model: Analise, as: 'analise', attributes: ['id', 'titulo', 'compositor', 'nivel', 'pontuacao'] },
];

const MAIS_RECENTES = [
    ['criado_em', 'DESC'],
    ['id', 'DESC'],
];

function montar(item) {
    if (!item) return undefined;
    const r = item.get({ plain: true });
    return {
        id: r.id,
        mensagem: r.mensagem,
        status: r.status,
        criadoEm: r.criado_em,
        atualizadoEm: r.atualizado_em,
        aluno: r.aluno,
        professor: r.professor,
        analise: r.analise,
    };
}

class RepertorioRepository {
    async findByProfessor(professorId) {
        const itens = await Repertorio.findAll({ where: { professor_id: professorId, '$aluno.professor_id$': professorId, '$aluno.situacao$': 'ativa' }, include: RELACOES, order: MAIS_RECENTES });
        return itens.map(montar);
    }

    async findByAluno(alunoId) {
        const itens = await Repertorio.findAll({ where: { aluno_id: alunoId }, include: RELACOES, order: MAIS_RECENTES });
        return itens.map(montar);
    }

    async findById(id) {
        return montar(await Repertorio.findByPk(id, { include: RELACOES }));
    }

    async alunoTemAnalise(alunoId, analiseId) {
        return (await Repertorio.count({ where: { aluno_id: alunoId, analise_id: analiseId } })) > 0;
    }

    async create({ professorId, alunoId, analiseId, mensagem }) {
        const item = await Repertorio.create({ professor_id: professorId, aluno_id: alunoId, analise_id: analiseId, mensagem });
        return this.findById(item.id);
    }

    async updateStatus(id, status) {
        await Repertorio.update({ status }, { where: { id } });
        return this.findById(id);
    }
}

module.exports = new RepertorioRepository();
