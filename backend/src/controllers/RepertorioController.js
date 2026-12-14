const RepertorioService = require('../services/RepertorioService');
const { responderErro } = require('../utils/ErroApp');
const { EnvioRepertorioDTO } = require('../dtos/EnvioRepertorioDTO');
const { StatusRepertorioDTO } = require('../dtos/StatusRepertorioDTO');

class RepertorioController {
    async getAll(req, res) {
        try {
            res.status(200).json(await RepertorioService.listar(req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async create(req, res) {
        try {
            res.status(201).json(await RepertorioService.enviar(req.usuario, EnvioRepertorioDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async updateStatus(req, res) {
        try {
            res.status(200).json(await RepertorioService.atualizarStatus(req.usuario, Number(req.params.id), StatusRepertorioDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new RepertorioController();
