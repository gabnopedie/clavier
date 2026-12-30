const LeituraService = require('../services/LeituraService');
const { responderErro } = require('../utils/ErroApp');

class LeituraController {
    create(req, res) {
        try {
            res.status(202).json(LeituraService.iniciarAnalise(req.file, req.usuario, req.body?.peca));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    createPrevia(req, res) {
        try {
            res.status(202).json(LeituraService.iniciarPrevia(req.file, req.body?.peca));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    getByChave(req, res) {
        try {
            res.status(200).json(LeituraService.consultar(req.params.chave));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new LeituraController();
