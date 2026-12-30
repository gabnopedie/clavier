const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const express = require('express');
const { contarPaginas, lerBloco } = require('./analise/conversorPdf');

const app = express();

app.get('/acordar', (req, res) => res.json({ acordado: true }));

app.post('/ler', express.raw({ type: 'application/pdf', limit: '20mb' }), async (req, res) => {
    if (!process.env.CHAVE_DO_LEITOR || req.get('x-chave') !== process.env.CHAVE_DO_LEITOR) {
        return res.status(401).json({ error: 'chave inválida.' });
    }
    const pasta = await fs.mkdtemp(path.join(os.tmpdir(), 'leitor-'));
    try {
        const entrada = path.join(pasta, 'entrada.pdf');
        await fs.writeFile(entrada, req.body);
        const lido = await lerBloco(entrada, pasta, 1, await contarPaginas(req.body));
        return res.json({
            partituras: (lido?.partituras ?? []).map(({ originalname, buffer, compasso }) => ({ nome: originalname, conteudo: buffer.toString('base64'), compasso })),
            pagina: lido?.pagina?.toString('base64') ?? null,
        });
    } finally {
        await fs.rm(pasta, { recursive: true, force: true });
    }
});

const porta = process.env.PORT || 3001;
app.listen(porta, () => console.log(`leitor rodando na porta ${porta}`));
