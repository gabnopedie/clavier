const AutenticacaoService = require('../services/AutenticacaoService');
const { responderErro } = require('../utils/ErroApp');

class AutenticacaoController {
    async cadastrar(req, res) {
        try {
            res.status(201).json(await AutenticacaoService.cadastrar(req.body));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async entrar(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.entrar(req.body));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async trocarFoto(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.trocarFoto(req.usuario, req.body.foto ?? null));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    eu(req, res) {
        res.status(200).json(req.usuario);
    }
}

module.exports = new AutenticacaoController();
