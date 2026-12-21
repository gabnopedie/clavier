const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || process.env.MYSQLDATABASE || 'clavier',
    process.env.DB_USER || process.env.MYSQLUSER || 'clavier',
    process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || 'clavier',
    {
        host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
        port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3307),
        dialect: 'mysql',
        logging: false,
        pool: { max: 10 },
        dialectOptions: { allowPublicKeyRetrieval: true, ...(process.env.DB_SSL && { ssl: {} }) },
        define: { timestamps: false, freezeTableName: true },
    }
);

module.exports = { sequelize };
