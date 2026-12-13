const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const AdmZip = require('adm-zip');

const AUDIVERIS = process.env.AUDIVERIS_PATH || '/Applications/Audiveris.app/Contents/MacOS/Audiveris';
const LIMITE_MS = 3 * 60 * 1000;
const RESOLUCOES = [200, 300];

function executar(comando, argumentos) {
    return new Promise((resolve, reject) => {
        execFile(comando, argumentos, { timeout: LIMITE_MS }, (erro) => (erro ? reject(erro) : resolve()));
    });
}

async function procurarMxl(pasta) {
    const entradas = await fs.readdir(pasta, { withFileTypes: true, recursive: true });
    return entradas
        .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.mxl'))
        .map((e) => path.join(e.parentPath ?? e.path, e.name))
        .sort();
}

async function imagemDaPrimeiraPagina(pasta) {
    const entradas = await fs.readdir(pasta);
    const livro = entradas.find((nome) => nome.endsWith('.omr'));
    if (!livro) return null;
    return new AdmZip(path.join(pasta, livro)).getEntry('sheet#1/BINARY.png')?.getData() ?? null;
}

async function converterPdf(arquivo) {
    const pasta = await fs.mkdtemp(path.join(os.tmpdir(), 'clavier-'));
    try {
        const entrada = path.join(pasta, 'partitura.pdf');
        await fs.writeFile(entrada, arquivo.buffer);

        let encontrados = [];
        let saidaUsada = null;
        for (const resolucao of RESOLUCOES) {
            const saida = path.join(pasta, String(resolucao));
            try {
                await executar(AUDIVERIS, [
                    '-batch',
                    '-export',
                    '-constant',
                    `org.audiveris.omr.image.ImageLoading.pdfResolution=${resolucao}`,
                    '-output',
                    saida,
                    '--',
                    entrada,
                ]);
            } catch (erro) {
                if (erro.code === 'ENOENT') throw new Error('o leitor de pdf (audiveris) não está instalado no servidor.');
                if (erro.killed) throw new Error('a leitura do pdf demorou demais. tente uma partitura menor.');
                continue;
            }
            encontrados = await procurarMxl(saida).catch(() => []);
            if (encontrados.length > 0) {
                saidaUsada = saida;
                break;
            }
        }

        if (encontrados.length === 0) {
            const erro = new Error('não encontrei pauta nem notas neste pdf.');
            erro.naoEPartitura = true;
            throw erro;
        }

        return {
            originalname: arquivo.originalname.replace(/\.pdf$/i, '.mxl'),
            buffer: await fs.readFile(encontrados[0]),
            pagina: await imagemDaPrimeiraPagina(saidaUsada).catch(() => null),
        };
    } finally {
        await fs.rm(pasta, { recursive: true, force: true });
    }
}

module.exports = { converterPdf };
