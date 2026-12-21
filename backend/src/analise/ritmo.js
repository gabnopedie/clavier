const SIMPLES = { 2: 'binário simples', 3: 'ternário simples', 4: 'quaternário simples' };
const COMPOSTOS = { 6: 'binário composto', 9: 'ternário composto', 12: 'quaternário composto' };

const INDICACOES = [
    ['grave', 40], ['largo', 50], ['lento', 55], ['devagar', 55], ['adagio', 70], ['andante', 92], ['moderato', 112], ['moderado', 112],
    ['allegretto', 116], ['allegro', 132], ['vivace', 160], ['presto', 180],
];

function descreverCompasso(compasso) {
    if (!compasso) return { formula: 'não indicado', tipo: null, composto: false };
    const { tempos, unidade } = compasso;
    const composto = unidade === 8 && Boolean(COMPOSTOS[tempos]);
    return {
        formula: `${tempos}/${unidade}`,
        tipo: composto ? COMPOSTOS[tempos] : (SIMPLES[tempos] ?? 'irregular'),
        composto,
    };
}

function descreverVelocidade(bpm) {
    if (bpm < 60) return 'muito devagar';
    if (bpm < 80) return 'devagar';
    if (bpm < 110) return 'moderado';
    if (bpm < 150) return 'rápido';
    return 'muito rápido';
}

function acharIndicacao(texto) {
    const primeira = texto.toLowerCase().split(/[^\p{L}]+/u).find((p) => INDICACOES.some(([nome]) => nome === p));
    return INDICACOES.find(([nome]) => nome === primeira);
}

function identificarAndamento(bpm, palavras) {
    const indicacao = acharIndicacao(palavras.join(' '));
    const valor = bpm ?? indicacao?.[1] ?? null;
    if (!valor) {
        return { bpm: null, indicacao: null, descricao: 'não indicado na partitura', estimado: true };
    }
    return {
        bpm: Math.round(valor),
        indicacao: indicacao?.[0] ?? null,
        descricao: descreverVelocidade(valor),
        estimado: !bpm,
    };
}

module.exports = { descreverCompasso, identificarAndamento };
