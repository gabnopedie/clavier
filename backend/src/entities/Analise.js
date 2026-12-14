const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/sequelize');

class Analise extends Model {}

Analise.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        usuario_id: { type: DataTypes.INTEGER, allowNull: false },
        titulo: { type: DataTypes.STRING(200), allowNull: false },
        compositor: { type: DataTypes.STRING(160), allowNull: true },
        nivel: { type: DataTypes.ENUM('preparatorio', 'basico', 'intermediario', 'avancado'), allowNull: false },
        pontuacao: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
        dados: { type: DataTypes.JSON, allowNull: false },
        criada_em: { type: DataTypes.DATE },
    },
    { sequelize, modelName: 'Analise', tableName: 'analises' }
);

module.exports = { Analise };
