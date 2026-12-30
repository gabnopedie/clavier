const AnaliseService = require('../services/AnaliseService');
const { responderErro } = require('../utils/ErroApp');
const { IdentificacaoDTO } = require('../dtos/IdentificacaoDTO');
const { BiografiaDTO } = require('../dtos/BiografiaDTO');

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
            res.status(201).json(await AnaliseService.analisar(req.file, req.usuario, undefined, req.body?.peca));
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

    async delete(req, res) {
        try {
            await AnaliseService.excluir(Number(req.params.id), req.usuario);
            res.status(204).end();
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async updateBiografia(req, res) {
        try {
            res.status(200).json(await AnaliseService.salvarBiografia(Number(req.params.id), req.usuario, BiografiaDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new AnaliseController();
