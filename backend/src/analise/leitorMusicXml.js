const AdmZip = require('adm-zip');
const { XMLParser } = require('fast-xml-parser');

const LISTAS = ['part', 'measure', 'note', 'direction', 'direction-type', 'creator', 'attributes', 'words', 'sound'];

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: (nome) => LISTAS.includes(nome),
});

const PASSOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function textoDoArquivo(arquivo) {
    if (!arquivo.originalname.toLowerCase().endsWith('.mxl')) {
        return arquivo.buffer.toString('utf8');
    }
    const zip = new AdmZip(arquivo.buffer);
    const container = zip.readAsText('META-INF/container.xml');
    const caminho = container.match(/full-path="([^"]+)"/);
    const entrada = caminho
        ? caminho[1]
        : zip.getEntries().find((e) => !e.entryName.startsWith('META-INF') && /\.(xml|musicxml)$/i.test(e.entryName))?.entryName;
    if (!entrada) throw new Error('não encontrei a partitura dentro do arquivo .mxl');
    return zip.readAsText(entrada);
}

function texto(valor) {
    if (valor === undefined || valor === null) return null;
    if (typeof valor === 'object') return valor['#text'] ?? null;
    return valor;
}

function paraMidi(pitch) {
    const passo = PASSOS[pitch.step];
    const alteracao = Number(pitch.alter ?? 0);
    return 12 * (Number(pitch.octave) + 1) + passo + alteracao;
}

function extrairDados(xml) {
    const doc = parser.parse(xml);
    const raiz = doc['score-partwise'];
    if (!raiz || !raiz.part) throw new Error('o arquivo não parece ser um musicxml válido');

    const dados = {
        titulo: texto(raiz.work?.['work-title']) ?? texto(raiz['movement-title']),
        compositor: texto(raiz.identification?.creator?.find((c) => c['@_type'] === 'composer')) ?? null,
        armadura: null,
        compasso: null,
        bpm: null,
        palavras: [],
        compassos: 0,
        notas: [],
    };

    raiz.part.forEach((parte, indiceParte) => {
        let divisoes = 1;
        let tempo = 0;
        dados.compassos = Math.max(dados.compassos, parte.measure.length);

        parte.measure.forEach((compasso, indiceCompasso) => {
            for (const atributos of compasso.attributes ?? []) {
                if (atributos.divisions) divisoes = Number(atributos.divisions);
                if (atributos.key && !dados.armadura) {
                    const chave = Array.isArray(atributos.key) ? atributos.key[0] : atributos.key;
                    dados.armadura = { quintas: Number(chave.fifths ?? 0), modo: chave.mode ?? null };
                }
                if (atributos.time && !dados.compasso) {
                    const formula = Array.isArray(atributos.time) ? atributos.time[0] : atributos.time;
                    dados.compasso = { tempos: Number(formula.beats), unidade: Number(formula['beat-type']) };
                }
            }

            for (const direcao of compasso.direction ?? []) {
                for (const som of direcao.sound ?? []) {
                    if (som['@_tempo'] && !dados.bpm) dados.bpm = Number(som['@_tempo']);
                }
                for (const tipo of direcao['direction-type'] ?? []) {
                    if (tipo.metronome?.['per-minute'] && !dados.bpm) dados.bpm = Number(tipo.metronome['per-minute']);
                    for (const palavra of tipo.words ?? []) {
                        const conteudo = texto(palavra);
                        if (conteudo) dados.palavras.push(String(conteudo).toLowerCase());
                    }
                }
            }

            for (const nota of compasso.note ?? []) {
                if (nota.grace !== undefined) continue;
                const duracao = Number(nota.duration ?? 0) / divisoes;
                const acorde = nota.chord !== undefined;
                if (nota.pitch) {
                    dados.notas.push({
                        midi: paraMidi(nota.pitch),
                        duracao,
                        acorde,
                        acidente: nota.accidental !== undefined,
                        pauta: `${indiceParte}-${nota.staff ?? 1}`,
                        compasso: indiceCompasso,
                        inicio: acorde ? tempo - duracao : tempo,
                    });
                }
                if (!acorde) tempo += duracao;
            }
        });
    });

    if (dados.notas.length === 0) throw new Error('a partitura não tem nenhuma nota para analisar');
    return dados;
}

function lerPartitura(arquivo) {
    return extrairDados(textoDoArquivo(arquivo));
}

module.exports = { lerPartitura };
