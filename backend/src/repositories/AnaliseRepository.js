const db = require('../database/db');

class AnaliseRepository {
    findAll() {
        return db.analises;
    }

    findById(id) {
        return db.analises.find((analise) => analise.id === parseInt(id));
    }

    create(analise) {
        const novaAnalise = { id: Date.now(), ...analise };
        db.analises.unshift(novaAnalise);
        return novaAnalise;
    }
}

module.exports = new AnaliseRepository();
