class ErroApp extends Error {
    constructor(mensagem, status = 400, codigo = null) {
        super(mensagem);
        this.status = status;
        this.codigo = codigo;
    }
}

function naoEPartitura(detalhe) {
    return new ErroApp(detalhe, 422, 'nao-e-partitura');
}

function responderErro(res, erro) {
    if (erro instanceof ErroApp) {
        return res.status(erro.status).json({ error: erro.message, ...(erro.codigo && { codigo: erro.codigo }) });
    }
    console.error(erro);
    res.status(500).json({ error: 'algo deu errado no servidor. tente de novo em instantes.' });
}

module.exports = { ErroApp, naoEPartitura, responderErro };
