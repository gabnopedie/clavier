const db = require('../database/db');

const SELECAO = `
    select r.id, r.mensagem, r.status, r.criado_em, r.atualizado_em,
        r.aluno_id, aluno.nome as aluno_nome, aluno.nivel as aluno_nivel, aluno.foto as aluno_foto,
        r.professor_id, professor.nome as professor_nome,
        a.id as analise_id, a.titulo, a.compositor, a.nivel, a.pontuacao
    from repertorio r
    join usuarios aluno on aluno.id = r.aluno_id
    join usuarios professor on professor.id = r.professor_id
    join analises a on a.id = r.analise_id`;

function montar(l) {
    return {
        id: l.id,
        mensagem: l.mensagem,
        status: l.status,
        criadoEm: l.criado_em,
        atualizadoEm: l.atualizado_em,
        aluno: { id: l.aluno_id, nome: l.aluno_nome, nivel: l.aluno_nivel, foto: l.aluno_foto },
        professor: { id: l.professor_id, nome: l.professor_nome },
        analise: { id: l.analise_id, titulo: l.titulo, compositor: l.compositor, nivel: l.nivel, pontuacao: l.pontuacao },
    };
}

class RepertorioRepository {
    async findByProfessor(professorId) {
        const [linhas] = await db.query(`${SELECAO} where r.professor_id = ? order by r.criado_em desc, r.id desc`, [professorId]);
        return linhas.map(montar);
    }

    async findByAluno(alunoId) {
        const [linhas] = await db.query(`${SELECAO} where r.aluno_id = ? order by r.criado_em desc, r.id desc`, [alunoId]);
        return linhas.map(montar);
    }

    async findById(id) {
        const [linhas] = await db.query(`${SELECAO} where r.id = ?`, [id]);
        return linhas[0] ? montar(linhas[0]) : undefined;
    }

    async alunoTemAnalise(alunoId, analiseId) {
        const [linhas] = await db.query('select 1 from repertorio where aluno_id = ? and analise_id = ?', [alunoId, analiseId]);
        return linhas.length > 0;
    }

    async create({ professorId, alunoId, analiseId, mensagem }) {
        const [resultado] = await db.query(
            'insert into repertorio (professor_id, aluno_id, analise_id, mensagem) values (?, ?, ?, ?)',
            [professorId, alunoId, analiseId, mensagem]
        );
        return this.findById(resultado.insertId);
    }

    async updateStatus(id, status) {
        await db.query('update repertorio set status = ? where id = ?', [status, id]);
        return this.findById(id);
    }
}

module.exports = new RepertorioRepository();
