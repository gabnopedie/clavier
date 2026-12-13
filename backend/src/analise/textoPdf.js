const PREFIXOS = /^(music|musique|musik|música|musica|composed|composição|composicao|composto|comp\.|by|por|de|von|par|attributed to|atribuído a)\b[\s:.-]*/i;
const IGNORAR = /^(arr\.|arranjo|arranged|transcri|piano|tempo|moderato|allegro|andante|adagio|lento|largo|presto|copyright|©|\d)/i;

function temLetras(texto) {
    return /\p{L}.*\p{L}/u.test(texto);
}

function limparNome(texto) {
    let nome = texto.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
    for (let i = 0; i < 3; i += 1) nome = nome.replace(PREFIXOS, '').trim();
    return nome;
}

function juntarLinhas(itens) {
    const linhas = [];
    for (const item of itens) {
        const linha = linhas.find((l) => Math.abs(l.pontos - item.pontos) < item.tamanho * 0.4 && Math.abs(l.tamanho - item.tamanho) < 1.5);
        if (linha) {
            linha.partes.push(item);
        } else {
            linhas.push({ y: item.y, pontos: item.pontos, tamanho: item.tamanho, partes: [item] });
        }
    }
    return linhas.map((l) => {
        const partes = l.partes.sort((a, b) => a.x - b.x);
        return {
            texto: partes.map((p) => p.texto).join(' ').replace(/\s+/g, ' ').trim(),
            tamanho: l.tamanho,
            x: partes[0].x,
            y: l.y,
        };
    });
}

async function lerTextoDoPdf(buffer) {
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const documento = await getDocument({ data: new Uint8Array(buffer), verbosity: 0, isEvalSupported: false }).promise;
    try {
        const info = (await documento.getMetadata().catch(() => null))?.info ?? {};
        const pagina = await documento.getPage(1);
        const { width, height } = pagina.getViewport({ scale: 1 });
        const conteudo = await pagina.getTextContent();
        const letras = conteudo.items.reduce((total, i) => total + (i.str.match(/\p{L}/gu)?.length ?? 0), 0);

        const itens = conteudo.items
            .map((i) => ({ texto: i.str.trim(), tamanho: Math.abs(i.transform[3]), x: i.transform[4] / width, y: 1 - i.transform[5] / height, pontos: height - i.transform[5] }))
            .filter((i) => i.texto && temLetras(i.texto) && i.y < 0.4);
        const linhas = juntarLinhas(itens).filter((l) => !IGNORAR.test(l.texto));

        const ordenadas = [...linhas].sort((a, b) => b.tamanho - a.tamanho || a.y - b.y);
        const titulo = ordenadas[0]?.texto ?? null;
        const candidatos = linhas
            .filter((l) => l.texto !== titulo && l.x > 0.45 && l.y < 0.3)
            .sort((a, b) => a.y - b.y)
            .map((l) => limparNome(l.texto))
            .filter(temLetras);

        const tituloMeta = temLetras(info.Title ?? '') && !/untitled|sem título/i.test(info.Title) ? info.Title.trim() : null;
        const autorMeta = temLetras(info.Author ?? '') ? limparNome(info.Author) : null;

        return {
            letras,
            titulo: titulo ?? tituloMeta,
            compositor: candidatos[0] ?? autorMeta,
        };
    } finally {
        await documento.destroy();
    }
}

module.exports = { lerTextoDoPdf };
