const { ErroApp, responderErro } = require('../utils/ErroApp');
const { criarLimite } = require('../utils/limite');

const MINUTO = 60 * 1000;

function limitar(maximo, minutos, identificar, mensagem) {
    const permitir = criarLimite(maximo, minutos * MINUTO);
    return (req, res, next) => {
        if (permitir(identificar(req))) return next();
        responderErro(res, new ErroApp(mensagem, 429));
    };
}

function quemTenta(req) {
    if (req.usuario) return req.usuario.id;
    return `${req.ip} ${String(req.body?.email ?? '').trim().toLowerCase().slice(0, 160)}`;
}

const limitePorIp = (maximo) =>
    limitar(maximo, 60, (req) => req.ip, 'você já usou as prévias gratuitas desta hora. crie uma conta para analisar quantas partituras quiser.');
const limiteDeAcessos = limitar(150, 15, (req) => req.ip, 'muitos acessos em pouco tempo. espere 15 minutos e tente de novo.');
const limiteDeSenhas = limitar(10, 15, quemTenta, 'muitas tentativas seguidas. espere 15 minutos e tente de novo.');
const limiteDeLeituras = limitar(40, 60, (req) => req.usuario.id, 'você já enviou 40 partituras nesta hora. espere um pouco para enviar mais.');

module.exports = { limitePorIp, limiteDeAcessos, limiteDeSenhas, limiteDeLeituras };
