const PartituraService = require('../services/PartituraService');

class PartituraController {
    // Lista as partituras, com filtros opcionais de busca e nível
    getAll(req, res) {
        try {
            const partituras = PartituraService.listar(req.query);
            res.status(200).json(partituras);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
    // Busca uma partitura específica pelo ID
    getById(req, res) {
        const { id } = req.params;
        const partitura = PartituraService.buscarPorId(id);
        if (!partitura) {
            return res.status(404).json({ error: 'Partitura não encontrada.' });
        }
        res.status(200).json(partitura);
    }
}

module.exports = new PartituraController();
