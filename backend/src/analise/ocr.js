const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const { PNG } = require('pngjs');
const { escolherTituloECompositor } = require('./textoPdf');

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

function recortarTopo(png) {
    const imagem = PNG.sync.read(png);
    const escala = Math.min(1, LARGURA_IDEAL / imagem.width);
    const largura = Math.round(imagem.width * escala);
    const alturaTotal = Math.round(imagem.height * escala);
    const altura = Math.round(alturaTotal * FAIXA_DO_TOPO);
    const recorte = new PNG({ width: largura, height: altura });
    for (let y = 0; y < altura; y += 1) {
        const origemY = Math.min(imagem.height - 1, Math.floor(y / escala));
        for (let x = 0; x < largura; x += 1) {
            const origem = (origemY * imagem.width + Math.min(imagem.width - 1, Math.floor(x / escala))) * 4;
            imagem.data.copy(recorte.data, (y * largura + x) * 4, origem, origem + 4);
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

async function lerTopoDaPagina(png) {
    const { createWorker } = require('tesseract.js');
    const topo = recortarTopo(png);
    const trabalhador = await createWorker(IDIOMAS.join('+'), 1, { langPath: await prepararIdiomas(), cacheMethod: 'none', gzip: true });
    try {
        const { data } = await trabalhador.recognize(topo.buffer, {}, { blocks: true });
        const palavras = (data.blocks ?? [])
            .flatMap((b) => b.paragraphs ?? [])
            .flatMap((p) => p.lines ?? [])
            .flatMap((l) => l.words ?? [])
            .filter((w) => w.confidence >= CONFIANCA_MINIMA && /\p{L}/u.test(w.text))
            .map((w) => ({ texto: w.text.trim(), ...w.bbox }));
        const linhas = montarLinhas(palavras, topo.largura, topo.altura).filter((l) => (l.texto.match(/\p{L}/gu)?.length ?? 0) >= 3);
        return escolherTituloECompositor(linhas);
    } finally {
        await trabalhador.terminate();
    }
}

module.exports = { lerTopoDaPagina };
