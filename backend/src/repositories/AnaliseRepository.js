const db = require('../database/db');

function montar(linha) {
    if (!linha) return undefined;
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
        const [linhas] = await db.query(
            'select * from analises where usuario_id = ? order by criada_em desc, id desc',
            [usuarioId]
        );
        return linhas.map(montar);
    }

    async findById(id) {
        const [linhas] = await db.query('select * from analises where id = ?', [id]);
        return montar(linhas[0]);
    }

    async create(usuarioId, analise) {
        const { titulo, compositor, dificuldade, ...resto } = analise;
        const [resultado] = await db.query(
            `insert into analises (usuario_id, titulo, compositor, nivel, pontuacao, dados)
             values (?, ?, ?, ?, ?, ?)`,
            [usuarioId, titulo, compositor, dificuldade.nivel, dificuldade.pontuacao, JSON.stringify({ ...resto, dificuldade })]
        );
        return this.findById(resultado.insertId);
    }

    async updateIdentificacao(id, { titulo, compositor, arquivo, obra }) {
        await db.query(
            "update analises set titulo = ?, compositor = ?, dados = json_set(dados, '$.arquivo', ?, '$.obra', cast(? as json)) where id = ?",
            [titulo, compositor, arquivo, JSON.stringify(obra ?? null), id]
        );
        return this.findById(id);
    }
}

module.exports = new AnaliseRepository();
