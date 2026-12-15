const { Usuario } = require('./Usuario');
const { Analise } = require('./Analise');
const { Repertorio } = require('./Repertorio');
const { Codigo } = require('./Codigo');

Usuario.hasMany(Usuario, { as: 'alunos', foreignKey: 'professor_id' });
Usuario.belongsTo(Usuario, { as: 'professor', foreignKey: 'professor_id' });

Usuario.hasMany(Analise, { as: 'analises', foreignKey: 'usuario_id' });
Analise.belongsTo(Usuario, { as: 'autor', foreignKey: 'usuario_id' });

Usuario.hasMany(Repertorio, { as: 'repertorioDoAluno', foreignKey: 'aluno_id' });
Repertorio.belongsTo(Usuario, { as: 'aluno', foreignKey: 'aluno_id' });
Repertorio.belongsTo(Usuario, { as: 'professor', foreignKey: 'professor_id' });
Repertorio.belongsTo(Analise, { as: 'analise', foreignKey: 'analise_id' });

Usuario.hasMany(Codigo, { as: 'codigos', foreignKey: 'usuario_id' });
Codigo.belongsTo(Usuario, { as: 'usuario', foreignKey: 'usuario_id' });

module.exports = { Usuario, Analise, Repertorio, Codigo };
