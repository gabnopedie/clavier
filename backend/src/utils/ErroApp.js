class ErroApp extends Error {
    constructor(mensagem, status = 400) {
        super(mensagem);
        this.status = status;
    }
}

function responderErro(res, erro) {
    if (erro instanceof ErroApp) {
        return res.status(erro.status).json({ error: erro.message });
    }
    console.error(erro);
    res.status(500).json({ error: 'algo deu errado no servidor. tente de novo em instantes.' });
}

module.exports = { ErroApp, responderErro };
