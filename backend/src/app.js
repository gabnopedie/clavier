require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes/routes');
const { swagger } = require('./docs/swagger');
const { prepararBanco } = require('./database/migracoes');
const ContaService = require('./services/ContaService');

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    console.error('defina a variável JWT_SECRET antes de subir em produção.');
    process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swagger, { customSiteTitle: 'api do clavier' }));
app.use('/api', routes);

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
