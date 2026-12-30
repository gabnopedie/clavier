require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes/routes');
const { swagger } = require('./docs/swagger');
const { prepararBanco } = require('./database/migracoes');
const ContaService = require('./services/ContaService');
const { responderErro } = require('./utils/ErroApp');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    console.error('defina a variável JWT_SECRET antes de subir em produção.');
    process.exit(1);
}

const ORIGENS = [/^https:\/\/(www\.)?clavier\.com\.br$/, /^https:\/\/clavier[\w-]*\.vercel\.app$/, /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/];

function protegerRespostas(req, res, next) {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000' });
    next();
}

function tratarErro(erro, req, res, next) {
    if (res.headersSent) return next(erro);
    if (erro.status >= 400 && erro.status < 500) return res.status(erro.status).json({ error: 'não entendi este pedido.' });
    responderErro(res, erro);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(cors({ origin: ORIGENS }));
app.use(protegerRespostas);
app.use(express.json({ limit: '1mb' }));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swagger, { customSiteTitle: 'api do clavier' }));
app.use('/api', routes);
app.use(tratarErro);

const PORT = process.env.PORT || 3000;

prepararBanco()
    .then(() => {
        ContaService.agendarLimpeza();
        app.listen(PORT, () => {
            console.log(`servidor rodando na porta ${PORT}`);
        });
    })
    .catch((erro) => {
        console.error('não foi possível preparar o banco:', erro.message);
        process.exit(1);
    });
