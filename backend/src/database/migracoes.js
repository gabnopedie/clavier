const fs = require('fs/promises');
const path = require('path');
const { sequelize: db } = require('./sequelize');

const COLUNAS_NOVAS = [
    { tabela: 'usuarios', coluna: 'foto', definicao: 'mediumtext null' },
    { tabela: 'usuarios', coluna: 'email_verificado', definicao: 'tinyint(1) not null default 1' },
    { tabela: 'usuarios', coluna: 'situacao', definicao: "enum('ativa', 'desativada', 'excluida') not null default 'ativa'" },
    { tabela: 'usuarios', coluna: 'situacao_desde', definicao: 'datetime null' },
];

const NIVEIS_ANTIGOS = "'iniciante', 'preparatorio', 'basico', 'intermediario', 'avancado'";
const NIVEIS = "'preparatorio', 'basico', 'intermediario', 'avancado'";

async function passarParaQuatroNiveis() {
    const [colunas] = await db.query(
        "select column_type as tipo from information_schema.columns where table_schema = database() and table_name = 'usuarios' and column_name = 'nivel'"
    );
    if (!colunas[0]?.tipo?.includes('iniciante')) return;

    await db.query(`alter table usuarios modify nivel enum(${NIVEIS_ANTIGOS}) null`);
    await db.query(`alter table analises modify nivel enum(${NIVEIS_ANTIGOS}) not null`);
    await db.query("update usuarios set nivel = 'basico' where nivel = 'iniciante'");
    await db.query(`
        update analises set
            nivel = case when pontuacao < 20 then 'preparatorio' when pontuacao < 40 then 'basico' when pontuacao < 65 then 'intermediario' else 'avancado' end,
            dados = json_set(dados,
                '$.dificuldade.nivel', case when pontuacao < 20 then 'preparatorio' when pontuacao < 40 then 'basico' when pontuacao < 65 then 'intermediario' else 'avancado' end,
                '$.dificuldade.rotulo', case when pontuacao < 20 then 'preparatório' when pontuacao < 40 then 'básico' when pontuacao < 65 then 'intermediário' else 'avançado' end,
                '$.dificuldade.valor', case when pontuacao < 20 then 1 when pontuacao < 40 then 2 when pontuacao < 65 then 3 else 4 end)`);
    await db.query(`alter table usuarios modify nivel enum(${NIVEIS}) null`);
    await db.query(`alter table analises modify nivel enum(${NIVEIS}) not null`);
}

async function prepararBanco() {
    const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
    for (const comando of schema.split(';').map((c) => c.trim()).filter(Boolean)) {
        await db.query(comando);
    }

    for (const { tabela, coluna, definicao } of COLUNAS_NOVAS) {
        const [existe] = await db.query(
            'select 1 from information_schema.columns where table_schema = database() and table_name = ? and column_name = ?',
            { replacements: [tabela, coluna] }
        );
        if (existe.length === 0) {
            await db.query(`alter table ${tabela} add column ${coluna} ${definicao}`);
        }
    }

    await passarParaQuatroNiveis();
}

module.exports = { prepararBanco };
