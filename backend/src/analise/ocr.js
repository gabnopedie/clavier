const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { PNG } = require('pngjs');
const { escolherTituloECompositor, acharBpm } = require('./textoPdf');
const { completarTitulo } = require('./catalogo');

const IDIOMAS = ['eng', 'por', 'fra', 'deu', 'ita'];
const FAIXA_DO_TOPO = 0.35;
const CONFIANCA_MINIMA = 70;
const LARGURA_IDEAL = 2400;
let pastaDosIdiomas = null;

async function prepararIdiomas() {
    if (pastaDosIdiomas) return pastaDosIdiomas;
    const pasta = path.join(os.tmpdir(), 'clavier-ocr');
    await fs.mkdir(pasta, { recursive: true });
    for (const idioma of IDIOMAS) {
        const destino = path.join(pasta, `${idioma}.traineddata.gz`);
        const existe = await fs.stat(destino).catch(() => null);
        if (!existe) {
            const origem = path.join(path.dirname(require.resolve(`@tesseract.js-data/${idioma}/package.json`)), '4.0.0_best_int', `${idioma}.traineddata.gz`);
            await fs.copyFile(origem, destino);
        }
    }
    pastaDosIdiomas = pasta;
    return pasta;
}

const LIMIAR = 165;

function cinzaEm(imagem, x, y) {
    const i = (y * imagem.width + x) * 4;
    return imagem.data[i] * 0.299 + imagem.data[i + 1] * 0.587 + imagem.data[i + 2] * 0.114;
}

function acharPrimeiraPauta(imagem) {
    const faixa = Math.max(20, Math.round(imagem.width * 0.05));
    const limite = Math.round(imagem.height * 0.6);
    const topos = [];
    for (const posicao of [0.3, 0.45, 0.6, 0.75]) {
        const inicio = Math.round(imagem.width * posicao);
        const linhas = [];
        let dentro = false;
        for (let y = 0; y < limite; y += 1) {
            let escuros = 0;
            for (let x = inicio; x < inicio + faixa; x += 1) if (cinzaEm(imagem, x, y) < LIMIAR) escuros += 1;
            const linha = escuros > faixa * 0.85;
            if (linha && !dentro) linhas.push(y);
            dentro = linha;
        }
        for (let i = 0; i + 4 < linhas.length; i += 1) {
            const espacos = [1, 2, 3, 4].map((k) => linhas[i + k] - linhas[i + k - 1]);
            const menor = Math.min(...espacos);
            if (menor >= 4 && Math.max(...espacos) <= menor * 1.4 + 1) {
                topos.push(linhas[i] - menor);
                break;
            }
        }
    }
    return topos.length ? Math.min(...topos) : null;
}

function recortarTopo(png, tratar) {
    const imagem = PNG.sync.read(png);
    const escala = tratar ? LARGURA_IDEAL / imagem.width : Math.min(1, LARGURA_IDEAL / imagem.width);
    const largura = Math.round(imagem.width * escala);
    const alturaTotal = Math.round(imagem.height * escala);
    const pauta = acharPrimeiraPauta(imagem);
    const cabecalho = pauta && pauta > imagem.height * 0.04 ? pauta : imagem.height * FAIXA_DO_TOPO;
    const altura = Math.round(cabecalho * escala);
    const recorte = new PNG({ width: largura, height: altura });
    for (let y = 0; y < altura; y += 1) {
        const oy = Math.min(imagem.height - 1.001, y / escala);
        const y0 = Math.floor(oy);
        const fy = oy - y0;
        for (let x = 0; x < largura; x += 1) {
            const ox = Math.min(imagem.width - 1.001, x / escala);
            const x0 = Math.floor(ox);
            const fx = ox - x0;
            const cinza =
                cinzaEm(imagem, x0, y0) * (1 - fx) * (1 - fy) +
                cinzaEm(imagem, x0 + 1, y0) * fx * (1 - fy) +
                cinzaEm(imagem, x0, y0 + 1) * (1 - fx) * fy +
                cinzaEm(imagem, x0 + 1, y0 + 1) * fx * fy;
            const valor = tratar ? (cinza < LIMIAR ? 0 : 255) : cinzaEm(imagem, Math.round(ox), Math.round(oy));
            const destino = (y * largura + x) * 4;
            recorte.data[destino] = valor;
            recorte.data[destino + 1] = valor;
            recorte.data[destino + 2] = valor;
            recorte.data[destino + 3] = 255;
        }
    }
    return { buffer: PNG.sync.write(recorte), largura, altura: alturaTotal };
}

function mediana(valores) {
    const ordenados = [...valores].sort((a, b) => a - b);
    return ordenados[Math.floor(ordenados.length / 2)];
}

function montarLinhas(palavras, largura, altura) {
    const grupos = [];
    for (const palavra of palavras) {
        const centro = (palavra.y0 + palavra.y1) / 2;
        const grupo = grupos.find((g) => Math.abs(g.centro - centro) < (palavra.y1 - palavra.y0) * 0.6);
        if (grupo) grupo.palavras.push(palavra);
        else grupos.push({ centro, palavras: [palavra] });
    }

    return grupos.flatMap((grupo) => {
        const ordenadas = grupo.palavras.sort((a, b) => a.x0 - b.x0);
        const alturaTipica = mediana(ordenadas.map((p) => p.y1 - p.y0));
        const trechos = [[ordenadas[0]]];
        for (const palavra of ordenadas.slice(1)) {
            const anterior = trechos.at(-1).at(-1);
            if (palavra.x0 - anterior.x1 > alturaTipica * 2.5) trechos.push([palavra]);
            else trechos.at(-1).push(palavra);
        }
        return trechos.map((trecho) => ({
            texto: trecho.map((p) => p.texto).join(' '),
            tamanho: mediana(trecho.map((p) => p.y1 - p.y0)),
            x: trecho[0].x0 / largura,
            y: Math.min(...trecho.map((p) => p.y0)) / altura,
        }));
    });
}

async function lerTopoDaPagina(png, { tratar = false } = {}) {
    const { createWorker } = require('tesseract.js');
    const topo = recortarTopo(png, tratar);
    const trabalhador = await createWorker(IDIOMAS.join('+'), 1, { langPath: await prepararIdiomas(), cacheMethod: 'none', gzip: true });
    try {
        const { data } = await trabalhador.recognize(topo.buffer, {}, { blocks: true });
        const palavras = (data.blocks ?? [])
            .flatMap((b) => b.paragraphs ?? [])
            .flatMap((p) => p.lines ?? [])
            .flatMap((l) => l.words ?? [])
            .filter((w) => w.confidence >= CONFIANCA_MINIMA && /[\p{L}\d(]/u.test(w.text))
            .map((w) => ({ texto: w.text.trim(), ...w.bbox }));
        const linhas = montarLinhas(palavras, topo.largura, topo.altura).filter((l) => (l.texto.match(/\p{L}/gu)?.length ?? 0) >= 3);
        const achados = escolherTituloECompositor(linhas);
        return { ...achados, titulo: completarTitulo(achados.titulo, data.text), bpm: acharBpm(data.text ?? ''), texto: data.text ?? '' };
    } finally {
        await trabalhador.terminate();
    }
}

module.exports = { lerTopoDaPagina };
