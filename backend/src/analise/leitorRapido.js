const fs = require('fs/promises');

const ENDERECO = process.env.LEITOR_URL;
const CHAVE = process.env.LEITOR_CHAVE;
const LIMITE_MS = 200 * 1000;

const temLeitorRapido = Boolean(ENDERECO && CHAVE);

async function lerNoLeitorRapido(caminho) {
    const resposta = await fetch(`${ENDERECO}/ler`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/pdf', 'x-chave': CHAVE },
        body: await fs.readFile(caminho),
        signal: AbortSignal.timeout(LIMITE_MS),
    });
    if (!resposta.ok) throw new Error(`o leitor rápido respondeu ${resposta.status}`);
    const { partituras, pagina } = await resposta.json();
    return {
        partituras: partituras.map(({ nome, conteudo }) => ({ originalname: nome, buffer: Buffer.from(conteudo, 'base64') })),
        pagina: pagina ? Buffer.from(pagina, 'base64') : null,
    };
}

function acordarLeitorRapido() {
    if (temLeitorRapido) fetch(`${ENDERECO}/acordar`, { signal: AbortSignal.timeout(LIMITE_MS) }).catch(() => null);
}

module.exports = { temLeitorRapido, lerNoLeitorRapido, acordarLeitorRapido };
