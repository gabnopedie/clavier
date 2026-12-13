const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3307),
    user: process.env.DB_USER || 'clavier',
    password: process.env.DB_PASSWORD || 'clavier',
    database: process.env.DB_NAME || 'clavier',
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true,
});

module.exports = db;
