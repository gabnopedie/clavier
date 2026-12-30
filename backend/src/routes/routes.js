const express = require('express');
const router = express.Router();

const AutenticacaoController = require('../controllers/AutenticacaoController');
const AnaliseController = require('../controllers/AnaliseController');
const RepertorioController = require('../controllers/RepertorioController');
const TurmaController = require('../controllers/TurmaController');
const LeituraController = require('../controllers/LeituraController');
const PreviaController = require('../controllers/PreviaController');
const { limitePorIp, limiteDeAcessos, limiteDeSenhas, limiteDeLeituras } = require('../middlewares/limiteTentativas');
const uploadMiddleware = require('../middlewares/uploadMiddleware');
const { autenticar, exigirPerfil } = require('../middlewares/autenticacaoMiddleware');

router.param('id', (req, res, next, id) => {
    if (/^\d{1,10}$/.test(id)) return next();
    res.status(404).json({ error: 'não encontrado.' });
});

router.post('/autenticacao/cadastro', limiteDeAcessos, (req, res) => AutenticacaoController.cadastrar(req, res));
router.post('/autenticacao/entrar', limiteDeAcessos, limiteDeSenhas, (req, res) => AutenticacaoController.entrar(req, res));
router.post('/autenticacao/confirmar', limiteDeAcessos, limiteDeSenhas, (req, res) => AutenticacaoController.confirmar(req, res));
router.post('/autenticacao/reenviar', limiteDeAcessos, (req, res) => AutenticacaoController.reenviar(req, res));
router.post('/autenticacao/esqueci-senha', limiteDeAcessos, (req, res) => AutenticacaoController.esqueciSenha(req, res));
router.post('/autenticacao/nova-senha', limiteDeAcessos, limiteDeSenhas, (req, res) => AutenticacaoController.trocarSenha(req, res));
router.get('/autenticacao/eu', autenticar, (req, res) => AutenticacaoController.eu(req, res));
router.patch('/autenticacao/eu/foto', autenticar, (req, res) => AutenticacaoController.trocarFoto(req, res));
router.patch('/autenticacao/eu/situacao', autenticar, limiteDeSenhas, (req, res) => AutenticacaoController.mudarSituacao(req, res));

router.get('/analises', autenticar, (req, res) => AnaliseController.getAll(req, res));
router.get('/analises/:id', autenticar, (req, res) => AnaliseController.getById(req, res));
router.post('/analises', autenticar, limiteDeLeituras, uploadMiddleware, (req, res) => AnaliseController.create(req, res));
router.patch('/analises/:id', autenticar, (req, res) => AnaliseController.update(req, res));
router.delete('/analises/:id', autenticar, (req, res) => AnaliseController.delete(req, res));
router.patch('/analises/:id/biografia', autenticar, (req, res) => AnaliseController.updateBiografia(req, res));

const limiteDePrevias = limitePorIp(3);
router.post('/leituras', autenticar, limiteDeLeituras, uploadMiddleware, (req, res) => LeituraController.create(req, res));
router.post('/leituras/previa', limiteDePrevias, uploadMiddleware, (req, res) => LeituraController.createPrevia(req, res));
router.get('/leituras/:chave', (req, res) => LeituraController.getByChave(req, res));

router.post('/previas', limiteDePrevias, uploadMiddleware, (req, res) => PreviaController.create(req, res));
router.post('/previas/:chave/salvar', autenticar, (req, res) => PreviaController.salvar(req, res));

router.get('/repertorio', autenticar, (req, res) => RepertorioController.getAll(req, res));
router.post('/repertorio', autenticar, exigirPerfil('professor'), (req, res) => RepertorioController.create(req, res));
router.patch('/repertorio/:id', autenticar, exigirPerfil('aluno'), (req, res) => RepertorioController.updateStatus(req, res));

router.get('/turma', autenticar, exigirPerfil('professor'), (req, res) => TurmaController.get(req, res));
router.patch('/turma/alunos/:id', autenticar, exigirPerfil('professor'), (req, res) => TurmaController.updateNivel(req, res));
router.post('/turma/entrar', autenticar, exigirPerfil('aluno'), limiteDeSenhas, (req, res) => TurmaController.entrar(req, res));

module.exports = router;
