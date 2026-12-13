const fs = require('fs/promises');
const path = require('path');
const db = require('./db');

const COLUNAS_NOVAS = [
    { tabela: 'usuarios', coluna: 'foto', definicao: 'mediumtext null' },
];

async function prepararBanco() {
    const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8');
    for (const comando of schema.split(';').map((c) => c.trim()).filter(Boolean)) {
        await db.query(comando);
    }

    for (const { tabela, coluna, definicao } of COLUNAS_NOVAS) {
        const [existe] = await db.query(
            'select 1 from information_schema.columns where table_schema = database() and table_name = ? and column_name = ?',
            [tabela, coluna]
        );
        if (existe.length === 0) {
            await db.query(`alter table ${tabela} add column ${coluna} ${definicao}`);
        }
    }
}

module.exports = { prepararBanco };
