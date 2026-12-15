const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../database/sequelize');

class Codigo extends Model {}

Codigo.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        usuario_id: { type: DataTypes.INTEGER, allowNull: false },
        tipo: { type: DataTypes.ENUM('cadastro', 'entrada', 'senha'), allowNull: false },
        codigo_hash: { type: DataTypes.CHAR(64), allowNull: false },
        tentativas: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, defaultValue: 0 },
        expira_em: { type: DataTypes.DATE, allowNull: false },
        criado_em: { type: DataTypes.DATE },
    },
    { sequelize, modelName: 'Codigo', tableName: 'codigos' }
);

module.exports = { Codigo };
