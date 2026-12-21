const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/sequelize');

class Usuario extends Model {}

Usuario.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        nome: { type: DataTypes.STRING(120), allowNull: false },
        email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
        senha_hash: { type: DataTypes.STRING(100), allowNull: false },
        perfil: { type: DataTypes.ENUM('professor', 'aluno'), allowNull: false },
        nivel: { type: DataTypes.ENUM('preparatorio', 'basico', 'intermediario', 'avancado'), allowNull: true },
        codigo_turma: { type: DataTypes.CHAR(6), allowNull: true, unique: true },
        professor_id: { type: DataTypes.INTEGER, allowNull: true },
        foto: { type: DataTypes.TEXT('medium'), allowNull: true },
        email_verificado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        situacao: { type: DataTypes.ENUM('ativa', 'desativada', 'excluida'), allowNull: false, defaultValue: 'ativa' },
        situacao_desde: { type: DataTypes.DATE, allowNull: true },
        criado_em: { type: DataTypes.DATE },
    },
    {
        sequelize,
        modelName: 'Usuario',
        tableName: 'usuarios',
        defaultScope: { attributes: { exclude: ['senha_hash'] } },
        scopes: { comSenha: { attributes: { include: ['senha_hash'] } } },
    }
);

module.exports = { Usuario };
