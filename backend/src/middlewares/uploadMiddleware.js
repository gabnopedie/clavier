const multer = require('multer');

const EXTENSOES = /\.(musicxml|xml|mxl|pdf)$/i;

const upload = multer({
    storage: multer.memoryStorage(),
    defParamCharset: 'utf8',
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (req, arquivo, aceitar) => {
        if (EXTENSOES.test(arquivo.originalname)) return aceitar(null, true);
        aceitar(new Error('formato não suportado: envie um arquivo .pdf, .musicxml, .xml ou .mxl.'));
    },
}).single('partitura');

function uploadMiddleware(req, res, next) {
    upload(req, res, (erro) => {
        if (!erro) return next();
        const mensagem = erro.code === 'LIMIT_FILE_SIZE' ? 'o arquivo passa de 20 mb.' : erro.message;
        res.status(400).json({ error: mensagem });
    });
}

module.exports = uploadMiddleware;
