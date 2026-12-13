const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3307),
    user: process.env.DB_USER || process.env.MYSQLUSER || 'clavier',
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || 'clavier',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'clavier',
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true,
});

module.exports = db;
