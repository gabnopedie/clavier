const AnaliseService = require('../services/AnaliseService');
const { responderErro } = require('../utils/ErroApp');
const { IdentificacaoDTO } = require('../dtos/IdentificacaoDTO');

class AnaliseController {
    async getAll(req, res) {
        try {
            res.status(200).json(await AnaliseService.listar(req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async getById(req, res) {
        try {
            res.status(200).json(await AnaliseService.buscarPorId(Number(req.params.id), req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async create(req, res) {
        try {
            res.status(201).json(await AnaliseService.analisar(req.file, req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async update(req, res) {
        try {
            res.status(200).json(await AnaliseService.atualizarIdentificacao(Number(req.params.id), req.usuario, IdentificacaoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new AnaliseController();
