const multer = require('multer');

const EXTENSOES = /\.(musicxml|xml|mxl|pdf)$/i;

const upload = multer({
    storage: multer.memoryStorage(),
    defParamCharset: 'utf8',
    limits: { fileSize: 20 * 1024 * 1024, files: 1, fields: 5, fieldSize: 2000 },
    fileFilter: (req, arquivo, aceitar) => {
        if (EXTENSOES.test(arquivo.originalname)) return aceitar(null, true);
        const erro = new Error('este formato não é de partitura: envie um arquivo .pdf, .musicxml, .xml ou .mxl.');
        erro.naoEPartitura = true;
        aceitar(erro);
    },
}).single('partitura');

function uploadMiddleware(req, res, next) {
    upload(req, res, (erro) => {
        if (!erro) return next();
        if (erro.naoEPartitura) return res.status(422).json({ error: erro.message, codigo: 'nao-e-partitura' });
        const mensagem = erro.code === 'LIMIT_FILE_SIZE' ? 'o arquivo passa de 20 mb.' : 'não consegui receber este arquivo. tente de novo.';
        res.status(400).json({ error: mensagem });
    });
}

module.exports = uploadMiddleware;
