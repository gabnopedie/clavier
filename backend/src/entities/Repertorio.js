const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/sequelize');

class Repertorio extends Model {}

Repertorio.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        professor_id: { type: DataTypes.INTEGER, allowNull: false },
        aluno_id: { type: DataTypes.INTEGER, allowNull: false },
        analise_id: { type: DataTypes.INTEGER, allowNull: false },
        mensagem: { type: DataTypes.STRING(500), allowNull: true },
        status: { type: DataTypes.ENUM('enviada', 'estudando', 'concluida'), allowNull: false, defaultValue: 'enviada' },
        criado_em: { type: DataTypes.DATE },
        atualizado_em: { type: DataTypes.DATE },
    },
    { sequelize, modelName: 'Repertorio', tableName: 'repertorio' }
);

module.exports = { Repertorio };
