const { PNG } = require('pngjs');

const AREA_MINIMA = 0.5;
const PIXELS_MAXIMOS = 20_000_000;

function paraRgba(imagem) {
    const { width, height, data, kind } = imagem;
    const png = new PNG({ width, height });
    const total = width * height;
    if (kind === 3) {
        Buffer.from(data.buffer, data.byteOffset, total * 4).copy(png.data);
        return png;
    }
    for (let i = 0; i < total; i += 1) {
        let r;
        let g;
        let b;
        if (kind === 2) {
            r = data[i * 3];
            g = data[i * 3 + 1];
            b = data[i * 3 + 2];
        } else {
            const linha = Math.ceil(width / 8);
            const x = i % width;
            const y = Math.floor(i / width);
            const bit = (data[y * linha + (x >> 3)] >> (7 - (x & 7))) & 1;
            r = g = b = bit ? 255 : 0;
        }
        png.data[i * 4] = r;
        png.data[i * 4 + 1] = g;
        png.data[i * 4 + 2] = b;
        png.data[i * 4 + 3] = 255;
    }
    return png;
}

function buscarObjeto(pagina, nome) {
    const fonte = nome.startsWith('g_') ? pagina.commonObjs : pagina.objs;
    return new Promise((resolve) => fonte.get(nome, resolve));
}

async function imagemDaPrimeiraPagina(buffer) {
    const { getDocument, OPS } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const documento = await getDocument({ data: new Uint8Array(buffer), verbosity: 0, isEvalSupported: false }).promise;
    try {
        const pagina = await documento.getPage(1);
        const { width, height } = pagina.getViewport({ scale: 1 });
        const operacoes = await pagina.getOperatorList();

        let maior = null;
        for (let i = 0; i < operacoes.fnArray.length; i += 1) {
            if (operacoes.fnArray[i] !== OPS.paintImageXObject) continue;
            const imagem = await buscarObjeto(pagina, operacoes.argsArray[i][0]);
            if (imagem?.data && (!maior || imagem.width * imagem.height > maior.width * maior.height)) maior = imagem;
        }
        if (!maior || maior.width * maior.height > PIXELS_MAXIMOS) return null;

        const proporcaoPagina = width / height;
        const proporcaoImagem = maior.width / maior.height;
        if (Math.abs(proporcaoPagina - proporcaoImagem) / proporcaoPagina > 1 - AREA_MINIMA) return null;
        return PNG.sync.write(paraRgba(maior));
    } finally {
        await documento.destroy();
    }
}

module.exports = { imagemDaPrimeiraPagina };
