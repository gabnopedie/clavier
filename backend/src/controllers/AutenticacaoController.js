const AutenticacaoService = require('../services/AutenticacaoService');
const { responderErro } = require('../utils/ErroApp');
const { CadastroDTO } = require('../dtos/CadastroDTO');
const { EntradaDTO } = require('../dtos/EntradaDTO');
const { FotoDTO } = require('../dtos/FotoDTO');

class AutenticacaoController {
    async cadastrar(req, res) {
        try {
            res.status(201).json(await AutenticacaoService.cadastrar(CadastroDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async entrar(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.entrar(EntradaDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async trocarFoto(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.trocarFoto(req.usuario, FotoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    eu(req, res) {
        res.status(200).json(req.usuario);
    }
}

module.exports = new AutenticacaoController();
