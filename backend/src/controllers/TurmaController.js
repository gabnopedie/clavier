const TurmaService = require('../services/TurmaService');
const { responderErro } = require('../utils/ErroApp');
const { NivelAlunoDTO } = require('../dtos/NivelAlunoDTO');
const { CodigoTurmaDTO } = require('../dtos/CodigoTurmaDTO');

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
            res.status(200).json(await TurmaService.alterarNivel(req.usuario, Number(req.params.id), NivelAlunoDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }

    async entrar(req, res) {
        try {
            res.status(200).json(await TurmaService.entrarNaTurma(req.usuario, CodigoTurmaDTO.validar(req.body)));
        } catch (erro) {
            responderErro(res, erro);
        }
    }
}

module.exports = new TurmaController();
