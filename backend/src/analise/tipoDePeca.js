const EXERCICIO = /exercici|exercise|exercice|\bubung|\bhanon|\bescalas?\b|\bscales?\b|\barpejos?\b|\barpeggios?\b|cinco dedos|five.finger/;
const ESTUDO = /\bestudos?\b|\betudes?\b|\bstud(y|ies)\b|\bstudio\b/;

const NOMES = { repertorio: 'repertório', exercicio: 'exercício técnico', estudo: 'estudo' };

function semAcento(texto) {
    return (texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function fracao(parte, total) {
    return total ? Number((parte / total).toFixed(2)) : 0;
}

function agrupar(notas, campo) {
    const grupos = new Map();
    for (const nota of notas) {
        if (!grupos.has(nota[campo])) grupos.set(nota[campo], []);
        grupos.get(nota[campo]).push(nota);
    }
    return grupos;
}

function desenho(notas) {
    return notas.map((n) => `${n.grau - notas[0].grau}:${n.duracao}`).join(' ');
}

function medirPadroes(notas) {
    const melodia = notas.filter((n) => !n.acorde && n.duracao > 0);
    let comparados = 0;
    let repetidos = 0;
    let passos = 0;
    let vizinhos = 0;

    for (const pauta of agrupar(melodia, 'pauta').values()) {
        const compassos = [...agrupar(pauta, 'compasso').values()].filter((c) => c.length >= 4);
        for (let i = 1; i < compassos.length; i++) {
            comparados++;
            if (desenho(compassos[i]) === desenho(compassos[i - 1])) repetidos++;
        }
        for (let i = 1; i < pauta.length; i++) {
            passos++;
            if (Math.abs(pauta[i].grau - pauta[i - 1].grau) === 1) vizinhos++;
        }
    }

    const duracoes = [...agrupar(melodia, 'duracao').values()].map((g) => g.length);
    return {
        repeticao: fracao(repetidos, comparados),
        grausConjuntos: fracao(vizinhos, passos),
        figuraDominante: fracao(Math.max(0, ...duracoes), melodia.length),
    };
}

function identificarTipo({ titulo, padroes }) {
    const nome = semAcento(titulo);
    const montar = (chave, motivo) => ({ chave, nome: NOMES[chave], motivo });

    if (EXERCICIO.test(nome)) return montar('exercicio', 'o título indica um exercício');
    if (ESTUDO.test(nome)) return montar('estudo', 'treina uma técnica dentro de uma peça musical');
    if (!padroes) return null;
    if (padroes.figuraDominante >= 0.85 && padroes.repeticao >= 0.5) {
        return montar('exercicio', 'o mesmo desenho de notas se repete de um compasso para o outro');
    }
    if (padroes.figuraDominante >= 0.85 && padroes.grausConjuntos >= 0.9) {
        return montar('exercicio', 'a peça anda quase toda em escala, com uma figura só');
    }
    return montar('repertorio', 'o desenho das notas e do ritmo varia ao longo da peça');
}

module.exports = { medirPadroes, identificarTipo };
