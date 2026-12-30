const AdmZip = require('adm-zip');
const { XMLParser } = require('fast-xml-parser');
const { juntarPartes } = require('./juntarPartes');

const LISTAS = ['part', 'measure', 'note', 'direction', 'direction-type', 'creator', 'attributes', 'words', 'sound', 'clef', 'score-part', 'score-instrument', 'midi-instrument'];

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    isArray: (nome) => LISTAS.includes(nome),
});

const PASSOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LETRAS = 'CDEFGAB';
const TEMPOS_COMUNS = [2, 3, 4, 6, 9, 12];
const TAMANHO_ABERTO = 60 * 1024 * 1024;

function textoDoArquivo(arquivo) {
    if (!arquivo.originalname.toLowerCase().endsWith('.mxl')) {
        return arquivo.buffer.toString('utf8');
    }
    const zip = new AdmZip(arquivo.buffer);
    const tamanho = zip.getEntries().reduce((total, entrada) => total + entrada.header.size, 0);
    if (tamanho > TAMANHO_ABERTO) throw new Error('o conteúdo deste arquivo .mxl é grande demais.');
    const container = zip.readAsText('META-INF/container.xml');
    const caminho = container.match(/full-path="([^"]+)"/);
    const entrada = caminho
        ? caminho[1]
        : zip.getEntries().find((e) => !e.entryName.startsWith('META-INF') && /\.(xml|musicxml)$/i.test(e.entryName))?.entryName;
    if (!entrada) throw new Error('não encontrei a partitura dentro do arquivo .mxl');
    return zip.readAsText(entrada);
}

function lista(valor) {
    if (valor === undefined || valor === null) return [];
    return Array.isArray(valor) ? valor : [valor];
}

function quantos(valor, tipo) {
    const itens = lista(valor);
    if (!tipo) return itens.length;
    return itens.filter((item) => item['@_type'] === tipo).length;
}

function contarNotacoes(nota, somar) {
    for (const notacao of lista(nota.notations)) {
        somar('ligaduras', quantos(notacao.slur, 'start'));
        somar('prolongamentos', quantos(notacao.tied, 'start'));
        somar('fermatas', quantos(notacao.fermata));
        somar('arpejos', quantos(notacao.arpeggiate));
        somar('quialteras', quantos(notacao.tuplet, 'start'));
        for (const articulacao of lista(notacao.articulations)) {
            somar('staccatos', quantos(articulacao.staccato) + quantos(articulacao.staccatissimo));
            somar('tenutos', quantos(articulacao.tenuto));
            somar('acentos', quantos(articulacao.accent) + quantos(articulacao['strong-accent']));
        }
        for (const ornamento of lista(notacao.ornaments)) {
            somar('trinados', quantos(ornamento['trill-mark']));
            somar('mordentes', quantos(ornamento.mordent) + quantos(ornamento['inverted-mordent']));
            somar('grupetos', quantos(ornamento.turn) + quantos(ornamento['inverted-turn']));
        }
    }
}

function texto(valor) {
    if (valor === undefined || valor === null) return null;
    if (typeof valor === 'object') return valor['#text'] ?? null;
    return valor;
}

function semModelo(valor) {
    const lido = String(valor ?? '').trim();
    return /^(music21.*|composer.*|compositor.*|arranger|arranjador|title|t[íi]tulo|untitled.*|sem t[íi]tulo|unknown|desconhecido)$/i.test(lido) ? null : lido || null;
}

function paraMidi(pitch) {
    const passo = PASSOS[pitch.step];
    const alteracao = Number(pitch.alter ?? 0);
    return 12 * (Number(pitch.octave) + 1) + passo + alteracao;
}

function manterOrdemDoTempo(xml) {
    return xml.replace(/<(backup|forward)>/g, '<note><$1/>').replace(/<\/(backup|forward)>/g, '</note>');
}

function conferirCompasso(compasso, tamanhos) {
    if (!compasso) return compasso;
    const escrito = compasso.tempos * (4 / compasso.unidade);
    const maiores = tamanhos.filter((tamanho) => tamanho > escrito + 0.1);
    if (maiores.length < tamanhos.length * 0.7) return compasso;
    const frequentes = maiores.filter((tamanho) => maiores.filter((outro) => outro === tamanho).length >= tamanhos.length * 0.2);
    const tempos = (Math.max(...frequentes) * compasso.unidade) / 4;
    return TEMPOS_COMUNS.includes(tempos) ? { ...compasso, tempos } : compasso;
}

function extrairDados(xml) {
    const doc = parser.parse(manterOrdemDoTempo(xml));
    const raiz = doc['score-partwise'];
    if (!raiz || !raiz.part) throw new Error('o arquivo não parece ser um musicxml válido');

    const dados = {
        titulo: semModelo(texto(raiz.work?.['work-title'])) ?? semModelo(texto(raiz['movement-title'])),
        compositor: semModelo(texto(raiz.identification?.creator?.find((c) => c['@_type'] === 'composer'))),
        armadura: null,
        compasso: null,
        bpm: null,
        palavras: [],
        compassos: 0,
        notas: [],
        partes: [],
        simbolos: {},
        dinamicas: {},
        figuras: {},
        pausas: 0,
    };

    const somar = (chave, quantidade) => {
        if (quantidade > 0) dados.simbolos[chave] = (dados.simbolos[chave] ?? 0) + quantidade;
    };

    const nomes = {};
    for (const parte of raiz['part-list']?.['score-part'] ?? []) {
        nomes[parte['@_id']] = {
            nome: texto(parte['part-name']),
            instrumento: texto(parte['score-instrument']?.[0]?.['instrument-name']),
            programa: Number(parte['midi-instrument']?.[0]?.['midi-program'] ?? 0) || null,
        };
    }

    const tamanhos = [];
    raiz.part.forEach((parte, indiceParte) => {
        let divisoes = 1;
        let tempo = 0;
        let quintas = 0;
        const infoDaParte = { ...nomes[parte['@_id']], pautas: 1, claves: [], letra: false, percussao: false, grave: null, agudo: null };
        dados.partes.push(infoDaParte);
        dados.compassos = Math.max(dados.compassos, parte.measure.length);

        parte.measure.forEach((compasso, indiceCompasso) => {
            const inicioDoCompasso = tempo;
            let fimDoCompasso = tempo;
            for (const atributos of compasso.attributes ?? []) {
                if (atributos.divisions) divisoes = Number(atributos.divisions);
                if (atributos.staves) infoDaParte.pautas = Number(atributos.staves);
                for (const clave of atributos.clef ?? []) {
                    if (clave.sign && !infoDaParte.claves.includes(clave.sign)) infoDaParte.claves.push(clave.sign);
                }
                if (atributos.key) {
                    const chave = Array.isArray(atributos.key) ? atributos.key[0] : atributos.key;
                    quintas = Number(chave.fifths ?? 0);
                    dados.armadura ??= { quintas, modo: chave.mode ?? null };
                }
                if (atributos.time && !dados.compasso) {
                    const formula = Array.isArray(atributos.time) ? atributos.time[0] : atributos.time;
                    dados.compasso = { tempos: Number(formula.beats), unidade: Number(formula['beat-type']) };
                }
            }

            for (const barra of lista(compasso.barline)) {
                for (const repeticao of lista(barra.repeat)) {
                    if (repeticao['@_direction'] === 'backward') somar('ritornelos', 1);
                }
                somar('casas', quantos(barra.ending, 'start'));
                somar('segnos', quantos(barra.segno));
                somar('codas', quantos(barra.coda));
            }

            for (const direcao of compasso.direction ?? []) {
                for (const som of direcao.sound ?? []) {
                    if (som['@_tempo'] && !dados.bpm) dados.bpm = Number(som['@_tempo']);
                }
                for (const tipo of direcao['direction-type'] ?? []) {
                    somar('pedais', quantos(tipo.pedal, 'start'));
                    somar('crescendos', quantos(tipo.wedge, 'crescendo'));
                    somar('diminuendos', quantos(tipo.wedge, 'diminuendo'));
                    somar('segnos', quantos(tipo.segno));
                    somar('codas', quantos(tipo.coda));
                    for (const dinamica of lista(tipo.dynamics)) {
                        for (const sinal of Object.keys(dinamica)) {
                            if (!sinal.startsWith('@_') && sinal !== '#text' && sinal !== 'other-dynamics') {
                                dados.dinamicas[sinal] = (dados.dinamicas[sinal] ?? 0) + 1;
                            }
                        }
                    }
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
                if (nota.backup !== undefined) {
                    tempo -= duracao;
                    continue;
                }
                if (nota.forward !== undefined) {
                    tempo += duracao;
                    fimDoCompasso = Math.max(fimDoCompasso, tempo);
                    continue;
                }
                const acorde = nota.chord !== undefined;
                if (nota.lyric !== undefined) infoDaParte.letra = true;
                if (nota.unpitched !== undefined) infoDaParte.percussao = true;
                contarNotacoes(nota, somar);
                if (!acorde) {
                    somar('pontos', quantos(nota.dot));
                    const figura = texto(nota.type);
                    if (nota.rest !== undefined) dados.pausas += 1;
                    else if (figura) dados.figuras[figura] = (dados.figuras[figura] ?? 0) + 1;
                }
                if (nota.pitch) {
                    const midi = paraMidi(nota.pitch);
                    infoDaParte.grave = Math.min(infoDaParte.grave ?? midi, midi);
                    infoDaParte.agudo = Math.max(infoDaParte.agudo ?? midi, midi);
                    dados.notas.push({
                        midi,
                        grau: 7 * Number(nota.pitch.octave) + LETRAS.indexOf(nota.pitch.step),
                        duracao,
                        acorde,
                        quintas,
                        acidente: nota.accidental !== undefined,
                        pauta: `${indiceParte}-${nota.staff ?? 1}`,
                        voz: `${indiceParte}-${nota.voice ?? nota.staff ?? 1}`,
                        compasso: indiceCompasso,
                        inicio: acorde ? tempo - duracao : tempo,
                    });
                }
                if (!acorde) tempo += duracao;
                fimDoCompasso = Math.max(fimDoCompasso, tempo);
            }
            tempo = fimDoCompasso;
            if (indiceParte === 0) tamanhos.push(fimDoCompasso - inicioDoCompasso);
        });
    });

    if (dados.notas.length === 0) throw new Error('a partitura não tem nenhuma nota para analisar');
    const escrito = dados.compasso;
    dados.compasso = conferirCompasso(escrito, tamanhos);
    dados.compassoCorrigido = dados.compasso !== escrito;
    return dados;
}

function lerPartitura(arquivo) {
    const dados = extrairDados(textoDoArquivo(arquivo));
    dados.compasso ??= arquivo.compasso ?? null;
    return dados;
}

function lerPartituras(arquivos) {
    const trechos = [];
    let ultimoErro = null;
    for (const arquivo of arquivos) {
        try {
            trechos.push(lerPartitura(arquivo));
        } catch (erro) {
            ultimoErro = erro;
        }
    }
    if (trechos.length === 0) throw ultimoErro;
    return juntarPartes(trechos);
}

module.exports = { lerPartitura, lerPartituras };
