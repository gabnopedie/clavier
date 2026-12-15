const { ErroApp, responderErro } = require('../utils/ErroApp');

const JANELA = 60 * 60 * 1000;

function limitePorIp(maximo) {
    const pedidos = new Map();

    return (req, res, next) => {
        const agora = Date.now();
        const recentes = (pedidos.get(req.ip) ?? []).filter((momento) => agora - momento < JANELA);
        if (recentes.length >= maximo) {
            return responderErro(res, new ErroApp('você já usou as prévias gratuitas desta hora. crie uma conta para analisar quantas partituras quiser.', 429));
        }
        recentes.push(agora);
        pedidos.set(req.ip, recentes);
        if (pedidos.size > 5000) pedidos.clear();
        next();
    };
}

module.exports = { limitePorIp };
