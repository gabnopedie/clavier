const db = require('../database/db');

const CAMPOS = 'id, nome, email, perfil, nivel, codigo_turma, professor_id, foto, criado_em';

class UsuarioRepository {
    async findById(id) {
        const [linhas] = await db.query(`select ${CAMPOS} from usuarios where id = ?`, [id]);
        return linhas[0];
    }

    async findByEmailComSenha(email) {
        const [linhas] = await db.query('select * from usuarios where email = ?', [email]);
        return linhas[0];
    }

    async findProfessorPorCodigo(codigo) {
        const [linhas] = await db.query(
            `select ${CAMPOS} from usuarios where codigo_turma = ? and perfil = 'professor'`,
            [codigo]
        );
        return linhas[0];
    }

    async findAlunosDoProfessor(professorId) {
        const [linhas] = await db.query(
            `select u.id, u.nome, u.email, u.nivel, u.foto, u.criado_em,
                count(r.id) as pecas,
                coalesce(sum(r.status = 'concluida'), 0) as concluidas
             from usuarios u
             left join repertorio r on r.aluno_id = u.id
             where u.professor_id = ? and u.perfil = 'aluno'
             group by u.id
             order by u.nome`,
            [professorId]
        );
        return linhas.map((l) => ({ ...l, pecas: Number(l.pecas), concluidas: Number(l.concluidas) }));
    }

    async create({ nome, email, senhaHash, perfil, nivel, codigoTurma, professorId }) {
        const [resultado] = await db.query(
            `insert into usuarios (nome, email, senha_hash, perfil, nivel, codigo_turma, professor_id)
             values (?, ?, ?, ?, ?, ?, ?)`,
            [nome, email, senhaHash, perfil, nivel, codigoTurma, professorId]
        );
        return this.findById(resultado.insertId);
    }

    async updateNivel(id, nivel) {
        await db.query('update usuarios set nivel = ? where id = ?', [nivel, id]);
        return this.findById(id);
    }

    async updateFoto(id, foto) {
        await db.query('update usuarios set foto = ? where id = ?', [foto, id]);
        return this.findById(id);
    }

    async updateProfessor(id, professorId) {
        await db.query('update usuarios set professor_id = ? where id = ?', [professorId, id]);
        return this.findById(id);
    }
}

module.exports = new UsuarioRepository();
