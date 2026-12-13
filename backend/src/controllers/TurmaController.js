const TurmaService = require('../services/TurmaService');
const { responderErro } = require('../utils/ErroApp');

class TurmaController {
    async get(req, res) {
        try {
            res.status(200).json(await TurmaService.verTurma(req.usuario));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async updateNivel(req, res) {
        try {
            res.status(200).json(await TurmaService.alterarNivel(req.usuario, Number(req.params.id), req.body.nivel));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async entrar(req, res) {
        try {
            res.status(200).json(await TurmaService.entrarNaTurma(req.usuario, req.body.codigo));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new TurmaController();
