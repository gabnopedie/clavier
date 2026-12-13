const AnaliseService = require('../services/AnaliseService');

class AnaliseController {
    getAll(req, res) {
        res.status(200).json(AnaliseService.listarTodas());
    }

    getById(req, res) {
        const analise = AnaliseService.buscarPorId(req.params.id);
        if (!analise) {
            return res.status(404).json({ error: 'análise não encontrada.' });
        }
        res.status(200).json(analise);
    }

    async create(req, res) {
        try {
            const analise = await AnaliseService.analisar(req.file);
            res.status(201).json(analise);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new AnaliseController();
