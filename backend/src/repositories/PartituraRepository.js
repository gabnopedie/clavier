const db = require('../database/db');

class PartituraRepository {
    // Retorna todas as partituras do banco
    findAll() {
        return db.partituras;
    }
    // Busca uma partitura específica pelo ID
    findById(id) {
        return db.partituras.find(partitura => partitura.id === parseInt(id));
    }
}

module.exports = new PartituraRepository();
