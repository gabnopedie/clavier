const PreviaService = require('../services/PreviaService');
const { responderErro } = require('../utils/ErroApp');

class PreviaController {
    async create(req, res) {
        try {
            res.status(201).json(await PreviaService.fazer(req.file, undefined, req.body?.peca));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async salvar(req, res) {
        try {
            res.status(201).json(await PreviaService.salvar(req.params.chave, req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new PreviaController();
