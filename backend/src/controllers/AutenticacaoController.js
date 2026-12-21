const AutenticacaoService = require('../services/AutenticacaoService');
const ContaService = require('../services/ContaService');
const { responderErro } = require('../utils/ErroApp');
const { CadastroDTO } = require('../dtos/CadastroDTO');
const { EntradaDTO } = require('../dtos/EntradaDTO');
const { FotoDTO } = require('../dtos/FotoDTO');
const { ConfirmacaoDTO } = require('../dtos/ConfirmacaoDTO');
const { ReenvioDTO } = require('../dtos/ReenvioDTO');
const { RecuperacaoDTO } = require('../dtos/RecuperacaoDTO');
const { NovaSenhaDTO } = require('../dtos/NovaSenhaDTO');
const { SituacaoDTO } = require('../dtos/SituacaoDTO');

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

    async confirmar(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.confirmar(ConfirmacaoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async reenviar(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.reenviar(ReenvioDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async esqueciSenha(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.esqueciSenha(RecuperacaoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async trocarSenha(req, res) {
        try {
            res.status(200).json(await AutenticacaoService.trocarSenha(NovaSenhaDTO.validar(req.body)));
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

    async mudarSituacao(req, res) {
        try {
            res.status(200).json(await ContaService.mudarSituacao(req.usuario, SituacaoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    eu(req, res) {
        res.status(200).json(req.usuario);
    }
}

module.exports = new AutenticacaoController();
