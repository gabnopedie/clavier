const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const AdmZip = require('adm-zip');
const { PDFDocument, degrees } = require('pdf-lib');
const { lerPartitura } = require('./leitorMusicXml');
const { reservarLeitorRapido, lerNoLeitorRapido } = require('./leitorRapido');

const AUDIVERIS = process.env.AUDIVERIS_PATH || '/Applications/Audiveris.app/Contents/MacOS/Audiveris';
const LIMITE_MS = 5 * 60 * 1000;
const RESOLUCOES = [300, 200];
const RITMO_NORMAL = { paginasPorVez: 4, blocosAoMesmoTempo: 1 };
const RITMO_RAPIDO = { paginasPorVez: 2, blocosAoMesmoTempo: 4 };
const MAXIMO_DE_PAGINAS = 80;
const GIROS = [90, 270];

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
        .sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
}

async function imagemDaPrimeiraPagina(pasta) {
    const entradas = await fs.readdir(pasta);
    const livro = entradas.find((nome) => nome.endsWith('.omr'));
    if (!livro) return null;
    return new AdmZip(path.join(pasta, livro)).getEntry('sheet#1/BINARY.png')?.getData() ?? null;
}

async function contarPaginas(buffer) {
    const documento = await PDFDocument.load(buffer, { ignoreEncryption: true }).catch(() => null);
    return documento?.getPageCount() ?? 1;
}

async function recortarPaginas(entrada, destino, inicio, fim) {
    const original = await PDFDocument.load(await fs.readFile(entrada));
    const recorte = await PDFDocument.create();
    const numeros = Array.from({ length: fim - inicio + 1 }, (_, i) => inicio - 1 + i);
    for (const pagina of await recorte.copyPages(original, numeros)) recorte.addPage(pagina);
    await fs.writeFile(destino, await recorte.save());
}

function dividirEmBlocos(paginas, paginasPorVez) {
    if (paginas <= 3) return [{ inicio: 1, fim: paginas }];
    const blocos = [{ inicio: 1, fim: 1 }];
    for (let inicio = 2; inicio <= paginas; inicio += paginasPorVez) {
        const fim = Math.min(inicio + paginasPorVez - 1, paginas);
        blocos.push({ inicio, fim });
    }
    return blocos;
}

async function lerComAudiveris(entrada, saida, resolucao, folhas) {
    try {
        await executar(AUDIVERIS, [
            '-batch',
            '-export',
            '-swap',
            '-constant',
            `org.audiveris.omr.image.ImageLoading.pdfResolution=${resolucao}`,
            '-output',
            saida,
            ...(folhas ? ['-sheets', folhas] : []),
            '--',
            entrada,
        ]);
    } catch (erro) {
        if (erro.code === 'ENOENT') throw new Error('o leitor de pdf (audiveris) não está instalado no servidor.');
        return [];
    }
    return procurarMxl(saida).catch(() => []);
}

async function estaDeitada(buffer, pasta) {
    for (const giro of GIROS) {
        const documento = await PDFDocument.load(buffer, { ignoreEncryption: true }).catch(() => null);
        if (!documento) return false;
        for (const pagina of documento.getPages()) pagina.setRotation(degrees((pagina.getRotation().angle + giro) % 360));
        const girado = path.join(pasta, `girado-${giro}.pdf`);
        await fs.writeFile(girado, await documento.save());
        const achados = await lerComAudiveris(girado, path.join(pasta, `girado-${giro}`), 300, '1');
        if (achados.length > 0) return true;
    }
    return false;
}

const AO_MESMO_TEMPO = Number(process.env.LEITURAS_AO_MESMO_TEMPO) || 2;
let convertendo = 0;
const fila = [];

async function esperarVez() {
    if (convertendo < AO_MESMO_TEMPO) {
        convertendo += 1;
        return;
    }
    await new Promise((resolve) => fila.push(resolve));
}

function liberarVez() {
    const proximo = fila.shift();
    if (proximo) proximo();
    else convertendo -= 1;
}

async function naVez(tarefa) {
    await esperarVez();
    try {
        return await tarefa();
    } finally {
        liberarVez();
    }
}

function resumirLeitura({ partituras }) {
    const dados = partituras.map((partitura) => {
        try {
            return lerPartitura(partitura);
        } catch {
            return { notas: [] };
        }
    });
    return { notas: dados.reduce((total, d) => total + d.notas.length, 0), corrigido: dados[0].compassoCorrigido ? dados[0].compasso : null };
}

function maisCompleta(primeira, segunda, compasso) {
    if (resumirLeitura(primeira).notas >= resumirLeitura(segunda).notas) return primeira;
    segunda.partituras[0].compasso = compasso;
    return segunda;
}

async function lerBloco(entrada, pasta, inicio, fim, rapido = false) {
    const folhas = inicio === fim ? `${inicio}` : `${inicio}-${fim}`;
    const recorte = path.join(pasta, `paginas-${folhas}.pdf`);
    const recortou = await recortarPaginas(entrada, recorte, inicio, fim).then(() => true, () => false);
    let reserva = null;
    if (recortou && rapido) {
        const lido = await lerNoLeitorRapido(recorte).catch(() => null);
        if (lido && lido.partituras.length === 0) return null;
        const corrigido = lido && resumirLeitura(lido).corrigido;
        if (lido && !corrigido) return lido;
        if (lido) reserva = { lido, compasso: corrigido };
    }
    for (const resolucao of reserva ? RESOLUCOES.slice(1) : RESOLUCOES) {
        const saida = path.join(pasta, `${folhas}-${resolucao}`);
        const encontrados = await naVez(() => (recortou ? lerComAudiveris(recorte, saida, resolucao) : lerComAudiveris(entrada, saida, resolucao, folhas)));
        if (encontrados.length === 0) continue;
        const partituras = [];
        for (const caminho of encontrados) partituras.push({ originalname: path.basename(caminho), buffer: await fs.readFile(caminho) });
        const pagina = inicio === 1 ? await imagemDaPrimeiraPagina(saida).catch(() => null) : null;
        await fs.rm(saida, { recursive: true, force: true });
        const lido = { partituras, pagina };
        if (reserva) return maisCompleta(reserva.lido, lido, reserva.compasso);
        const { corrigido } = resumirLeitura(lido);
        if (!corrigido) return lido;
        reserva = { lido, compasso: corrigido };
    }
    return reserva?.lido ?? null;
}

async function converterPdf(arquivo, avisar, aoComecar) {
    const pasta = await fs.mkdtemp(path.join(os.tmpdir(), 'clavier-'));
    try {
        const entrada = path.join(pasta, 'partitura.pdf');
        await fs.writeFile(entrada, arquivo.buffer);

        const paginas = await contarPaginas(arquivo.buffer);
        if (paginas > MAXIMO_DE_PAGINAS) throw new Error(`este pdf tem ${paginas} páginas. envie uma obra por vez, com até ${MAXIMO_DE_PAGINAS} páginas.`);
        avisar({ pagina: 0, paginas });

        const rapido = reservarLeitorRapido();
        const { paginasPorVez, blocosAoMesmoTempo } = rapido ? RITMO_RAPIDO : RITMO_NORMAL;
        const blocos = dividirEmBlocos(paginas, paginasPorVez);
        const lidosPorBloco = [];
        let proximo = 0;
        let paginasLidas = 0;

        const lerProximo = async () => {
            const posicao = proximo;
            proximo += 1;
            const { inicio, fim } = blocos[posicao];
            let lidos = [await lerBloco(entrada, pasta, inicio, fim, rapido)];
            if (!lidos[0] && fim > inicio) {
                lidos = [];
                for (let folha = inicio; folha <= fim; folha += 1) lidos.push(await lerBloco(entrada, pasta, folha, folha, rapido));
            }
            lidosPorBloco[posicao] = lidos;
            paginasLidas += fim - inicio + 1;
            avisar({ pagina: paginasLidas, paginas });
        };
        const lerOResto = async () => {
            while (proximo < blocos.length) await lerProximo();
        };

        await lerProximo();
        if (blocos.length > 1 && lidosPorBloco[0][0]) aoComecar(lidosPorBloco[0][0].partituras);
        await Promise.all(Array.from({ length: blocosAoMesmoTempo }, lerOResto));

        const todos = lidosPorBloco.flat();
        const lidas = todos.filter(Boolean);
        const partituras = lidas.flatMap((lido) => lido.partituras);
        const pagina = lidas.find((lido) => lido.pagina)?.pagina ?? null;
        const semNotas = todos.length - lidas.length;

        if (partituras.length === 0) {
            const erro = new Error('não encontrei pauta nem notas neste pdf.');
            erro.naoEPartitura = true;
            if (await naVez(() => estaDeitada(arquivo.buffer, pasta))) {
                erro.message = 'esta partitura parece estar deitada. gire a página para a posição de leitura e envie de novo.';
                erro.deitada = true;
            }
            throw erro;
        }
        return { partituras, pagina, paginas, semNotas };
    } finally {
        await fs.rm(pasta, { recursive: true, force: true });
    }
}

module.exports = { converterPdf, contarPaginas, lerBloco };
