const AutenticacaoService = require('../services/AutenticacaoService');

async function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    const usuario = tipo === 'Bearer' && token ? await AutenticacaoService.usuarioDoToken(token) : null;
    if (!usuario) {
        return res.status(401).json({ error: 'entre na sua conta para continuar.' });
    }
    req.usuario = usuario;
    next();
}

function exigirPerfil(perfil) {
    return (req, res, next) => {
        if (req.usuario.perfil !== perfil) {
            return res.status(403).json({ error: `apenas ${perfil === 'professor' ? 'professores' : 'alunos'} podem fazer isso.` });
        }
        next();
    };
}

module.exports = { autenticar, exigirPerfil };
