const multer = require('multer');

const EXTENSOES = /\.(musicxml|xml|mxl)$/i;

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, arquivo, aceitar) => {
        if (EXTENSOES.test(arquivo.originalname)) return aceitar(null, true);
        aceitar(new Error('formato não suportado: envie um arquivo .musicxml, .xml ou .mxl.'));
    },
}).single('partitura');

function uploadMiddleware(req, res, next) {
    upload(req, res, (erro) => {
        if (!erro) return next();
        const mensagem = erro.code === 'LIMIT_FILE_SIZE' ? 'o arquivo passa de 5 mb.' : erro.message;
        res.status(400).json({ error: mensagem });
    });
}

module.exports = uploadMiddleware;
