const { completarTitulo } = require('./catalogo');

const PREFIXOS = /^(music|musique|musik|música|musica|composed|composição|composicao|composto|comp\.|by|por|de|von|par|attributed to|atribuído a)\b[\s:.-]*/i;
const IGNORAR = /^(tom\b|key\b|arr\.|arranjo|arranged|transcri|piano|tempo|moderato|allegro|andante|adagio|lento|largo|presto|copyright|©|\d)/i;

const NOTA_OU_CIFRA = /^[(]?(d[oó]|r[eé]|mi|f[aá]|sol|l[aá]|si|[a-g])[#♯b♭]?(m|maj|dim|sus|add|°|ø|\d|[()/+#♯b♭-])*[)]?[,.]?$/i;

function soNotasOuCifras(texto) {
    const palavras = texto.split(/\s+/);
    const notas = palavras.filter((p) => NOTA_OU_CIFRA.test(p.replace(/[_\d]+$/, '')) || /^[a-g]?[#♯b♭]?[_\d]+$/i.test(p));
    return notas.length / palavras.length >= 0.6;
}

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

function escolherTituloECompositor(linhas) {
    const uteis = linhas.filter((l) => temLetras(l.texto) && !IGNORAR.test(l.texto) && !soNotasOuCifras(l.texto) && l.y < 0.4);
    const ordenadas = [...uteis].sort((a, b) => b.tamanho - a.tamanho || a.y - b.y);
    const principal = ordenadas[0];
    const titulo = principal?.texto ?? null;
    const candidatos = uteis
        .filter((l) => principal && l !== principal && l.y > principal.y && l.y < 0.3 && (l.x > 0.45 || l.x > principal.x + 0.05))
        .sort((a, b) => a.y - b.y)
        .map((l) => limparNome(l.texto))
        .filter(temLetras)
        .slice(0, 3);
    return { titulo, compositor: candidatos[0] ?? null, candidatos };
}

function acharBpm(texto) {
    const achado = texto.match(/=\s*[cс]?\.?\s*(\d{2,3})\b/);
    const bpm = achado ? Number(achado[1]) : null;
    return bpm >= 30 && bpm <= 240 ? bpm : null;
}

const NOME_GENERICO = /screenshot|screen shot|captura de tela|img[_-]?\d|^imagem|^foto|^photo|whatsapp|camscanner|scan|digitaliza|untitled|sem t[íi]tulo|^documento|^document\b|microsoft word|^\d+$/i;

const EXTENSAO_DE_ARQUIVO = /\.(musx|mus|sib|mscz|mscx|mus|enc|ly|doc|docx|pdf|xml|musicxml|mxl)$/i;

function lerTituloInterno(bruto) {
    const texto = (bruto ?? '').trim();
    if (!temLetras(texto) || NOME_GENERICO.test(texto)) return { titulo: null, compositor: null };
    if (!EXTENSAO_DE_ARQUIVO.test(texto)) return { titulo: texto, compositor: null };
    const semExtensao = texto.replace(EXTENSAO_DE_ARQUIVO, '').replace(/_+/g, ' ').trim();
    const [titulo, ...resto] = semExtensao.split(/\s+[-–—]\s+/);
    const autores = resto.join(' - ').trim();
    return { titulo: titulo.trim() || null, compositor: temLetras(autores) ? limparNome(autores) : null };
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

        const { titulo, compositor } = escolherTituloECompositor(linhas);

        const meta = lerTituloInterno(info.Title);
        const autorMeta = temLetras(info.Author ?? '') ? limparNome(info.Author) : meta.compositor;

        return {
            texto: linhas.map((l) => l.texto).join(' '),
            letras,
            bpm: acharBpm(conteudo.items.map((i) => i.str).join(' ')),
            topo: itens.map((i) => i.texto).join(' '),
            titulo: completarTitulo(titulo ?? meta.titulo, itens.map((i) => i.texto).join(' ')),
            compositor: compositor ?? autorMeta,
        };
    } finally {
        await documento.destroy();
    }
}

module.exports = { lerTextoDoPdf, escolherTituloECompositor, acharBpm };
