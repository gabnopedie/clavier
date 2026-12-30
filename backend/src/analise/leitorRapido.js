const fs = require('fs/promises');

const ENDERECO = process.env.LEITOR_URL;
const CHAVE = process.env.LEITOR_CHAVE;
const LIMITE_MS = 200 * 1000;
const LEITURAS_POR_MES = Number(process.env.LEITOR_LEITURAS_POR_MES) || 120;

let mesAtual = '';
let leiturasDoMes = 0;

function reservarLeitorRapido() {
    if (!ENDERECO || !CHAVE) return false;
    const mes = new Date().toISOString().slice(0, 7);
    if (mes !== mesAtual) {
        mesAtual = mes;
        leiturasDoMes = 0;
    }
    leiturasDoMes += 1;
    return leiturasDoMes <= LEITURAS_POR_MES;
}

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
        partituras: partituras.map(({ nome, conteudo, compasso }) => ({ originalname: nome, buffer: Buffer.from(conteudo, 'base64'), compasso })),
        pagina: pagina ? Buffer.from(pagina, 'base64') : null,
    };
}

module.exports = { reservarLeitorRapido, lerNoLeitorRapido };
