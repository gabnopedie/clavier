const LISTA = require('./dados/compositores.json');
const { palavraGenerica } = require('./catalogo');

const FAMA_PARA_SOBRENOME = 25;
const FAMA_PARA_ERRO_DE_LEITURA = 30;
const FAMA_PARA_INICIAIS = 10;
const FAMA_PARA_SOBRENOME_UNICO = 12;
const ARTIGOS = new Set(['as', 'os', 'la', 'le', 'les', 'el', 'il', 'lo', 'un', 'une', 'uma', 'um', 'der', 'die', 'das', 'the', 'in', 'my', 'on', 'to', 'op', 'no', 'mc', 'arr']);

function partesDoNome(nome) {
    const emOrdem = nome.includes(',') ? nome.split(',').reverse().join(' ') : nome;
    return emOrdem
        .replace(/\(.*?\)|\d+/g, ' ')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .split(/[^\p{L}]+/u)
        .filter(Boolean);
}

function distancia(a, b) {
    const linha = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i += 1) {
        let diagonal = linha[0];
        linha[0] = i;
        for (let j = 1; j <= b.length; j += 1) {
            const acima = linha[j];
            linha[j] = Math.min(linha[j] + 1, linha[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
            diagonal = acima;
        }
    }
    return linha[b.length];
}

function parecida(a, b) {
    return a === b || (Math.min(a.length, b.length) >= 5 && distancia(a, b) <= 1);
}

const pessoas = LISTA.map(([id, comPartitura, fama, nomes]) => ({ id, comPartitura, fama, nome: nomes[0], nomes: nomes.map(partesDoNome) }));
const porSobrenome = new Map();
for (const pessoa of pessoas) {
    for (const sobrenome of new Set(pessoa.nomes.map((n) => n.at(-1)).filter(Boolean))) {
        if (!porSobrenome.has(sobrenome)) porSobrenome.set(sobrenome, []);
        porSobrenome.get(sobrenome).push(pessoa);
    }
}

function prenomesBatem(lidos, prenomes) {
    const primeiro = lidos[0];
    if (primeiro.length <= 3) {
        return lidos.every((p, i) => (p.length <= 3 ? prenomes[i]?.startsWith(p) : prenomes.some((n) => parecida(p, n))));
    }
    return prenomes.some((n) => parecida(primeiro, n));
}

function comMesmoSobrenome(sobrenome, prenomes) {
    return (porSobrenome.get(sobrenome) ?? []).filter((p) => p.nomes.some((n) => n.at(-1) === sobrenome && prenomesBatem(prenomes, n.slice(0, -1))));
}

function soPeloSobrenome(sobrenome) {
    if (sobrenome.length < 4 || palavraGenerica(sobrenome)) return null;
    const familia = porSobrenome.get(sobrenome) ?? [];
    const [primeira, segunda] = familia;
    if (!primeira) return null;
    const unicaComPartitura = primeira.comPartitura && !segunda?.comPartitura && primeira.fama >= FAMA_PARA_SOBRENOME_UNICO;
    if (unicaComPartitura) return primeira;
    if (primeira.fama < FAMA_PARA_SOBRENOME) return null;
    return !segunda || primeira.fama >= segunda.fama * 1.3 ? primeira : null;
}

function comOutraGrafia(sobrenome, prenomes) {
    const familia = porSobrenome.get(sobrenome) ?? [];
    if (familia.length !== 1 || familia[0].fama < FAMA_PARA_SOBRENOME_UNICO) return null;
    return prenomes.length <= 2 && familia[0].nomes.some((n) => n.length > 1 && n[0].slice(0, 2) === prenomes[0].slice(0, 2)) ? familia[0] : null;
}

function comErroDeLeitura(sobrenome, prenomes) {
    if (sobrenome.length < 5) return null;
    const vizinhos = [...porSobrenome.keys()].filter((s) => Math.abs(s.length - sobrenome.length) <= 1 && distancia(s, sobrenome) === 1);
    const achados = vizinhos
        .flatMap((s) => comMesmoSobrenome(s, prenomes))
        .filter((p) => p.fama >= FAMA_PARA_ERRO_DE_LEITURA && (prenomes[0].length > 3 || sobrenome.length >= 6));
    const diferentes = new Set(achados.map((p) => p.id));
    return diferentes.size === 1 ? achados[0] : null;
}

function procurar(lido, tolerante) {
    const partes = partesDoNome((lido ?? '').replace(/\(.*?\)/g, ' ').split(/\d|\(/)[0]);
    if (partes.length === 0 || partes.length > 6) return null;
    const sobrenome = partes.at(-1);
    const prenomes = partes.slice(0, -1);
    if (prenomes.length > 0 && ARTIGOS.has(prenomes[0])) return null;
    if (prenomes.length === 0) {
        const unico = pessoas.find((p) => p.nomes.some((n) => n.length === 1 && n[0] === sobrenome && sobrenome.length >= 4));
        return soPeloSobrenome(sobrenome) ?? unico ?? null;
    }
    const soIniciais = prenomes.every((p) => p.length <= 3);
    const achado = comMesmoSobrenome(sobrenome, prenomes)[0];
    if (achado) return soIniciais && achado.fama < FAMA_PARA_INICIAIS ? null : achado;
    if (!tolerante) return null;
    return comOutraGrafia(sobrenome, prenomes) ?? comErroDeLeitura(sobrenome, prenomes);
}

function acharNaLista(lido) {
    return procurar(lido, true) ?? (/ii/i.test(lido ?? '') ? procurar(lido.replace(/ii/gi, 'u'), true) : null);
}

function autorNaLinha(texto) {
    const trechos = [texto, ...texto.split(/\s*[,/&]\s*|\s+(?:e|and|und|et)\s+/)].map((t) => t.trim());
    const total = partesDoNome(texto).length;
    return trechos.map((t) => t.split(/\d|\(/)[0].trim()).find((t) => partesDoNome(t).length >= Math.min(total / 2, 3) && acharNaLista(t)) ?? null;
}

function autorNoTexto(texto) {
    const palavras = (texto ?? '').replace(/[()]/g, ' ').split(/\s+/).filter(Boolean);
    for (let tamanho = Math.min(4, palavras.length); tamanho >= 1; tamanho -= 1) {
        for (let i = palavras.length - tamanho; i >= 0; i -= 1) {
            const trecho = palavras.slice(i, i + tamanho).join(' ');
            if (procurar(trecho, false)) return trecho;
        }
    }
    return null;
}

function mesmoNome(lido, nome) {
    const lidas = partesDoNome(lido);
    const doNome = partesDoNome(nome ?? '');
    return lidas.length === doNome.length && lidas.every((p, i) => p === doNome[i] || (p.length >= 6 && distancia(p, doNome[i]) <= 1));
}

function pareceNome(texto) {
    const palavras = (texto ?? '').replace(/\(.*?\)/g, ' ').split(/[\s.]+/).filter(Boolean);
    if (palavras.length < 2 || palavras.length > 5 || /\d/.test(texto)) return false;
    return palavras.every((p) => /^\p{Lu}/u.test(p) || /^(de|da|do|dos|das|van|von|di|e)$/.test(p)) && !partesDoNome(texto).some(palavraGenerica);
}

module.exports = { acharNaLista, autorNaLinha, autorNoTexto, mesmoNome, pareceNome };
