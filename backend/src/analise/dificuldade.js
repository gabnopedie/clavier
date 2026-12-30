const BPM_PADRAO = 80;
const OITAVA = 12;
const TEMPOS_ENTRE_SALTOS = 2;

function normalizar(valor, minimo, maximo) {
    return Math.min(1, Math.max(0, (valor - minimo) / (maximo - minimo)));
}

function arredondar(valor, casas = 2) {
    return Number(valor.toFixed(casas));
}

function agruparPor(notas, chave) {
    const grupos = {};
    for (const nota of notas) (grupos[chave(nota)] ??= []).push(nota);
    return Object.values(grupos);
}

function calcularSaltos(notas) {
    const saltos = [];
    for (const voz of agruparPor(notas.filter((n) => !n.acorde), (n) => `${n.pauta} ${n.voz}`)) {
        voz.sort((a, b) => a.inicio - b.inicio);
        for (let i = 1; i < voz.length; i++) {
            if (voz[i].inicio - voz[i - 1].inicio < TEMPOS_ENTRE_SALTOS) saltos.push(Math.abs(voz[i].midi - voz[i - 1].midi));
        }
    }
    return {
        maior: saltos.reduce((maior, s) => Math.max(maior, s), 0),
        grandes: saltos.length ? saltos.filter((s) => s > OITAVA).length / saltos.length : 0,
    };
}

function calcularVozes(notas) {
    const partes = agruparPor(notas, (n) => n.pauta.split('-')[0]);
    const medidas = partes.map((parte) => {
        const inicios = [...new Set(parte.map((n) => n.inicio))];
        const soando = inicios.map((inicio) => {
            const notasDoMomento = parte.filter((n) => n.inicio <= inicio && n.inicio + n.duracao > inicio);
            return new Set(notasDoMomento.map((n) => n.voz)).size;
        });
        return {
            media: soando.reduce((total, v) => total + v, 0) / soando.length,
            tresOuMais: soando.filter((v) => v >= 3).length / soando.length,
        };
    });
    return medidas.reduce((maior, m) => (m.media > maior.media ? m : maior));
}

function calcularExtensao(notas) {
    const porPauta = {};
    for (const nota of notas) {
        (porPauta[nota.pauta] ??= []).push(nota.midi);
    }
    return Math.max(...Object.values(porPauta).map((alturas) => Math.max(...alturas) - Math.min(...alturas)));
}

function calcularMetricas(dados, andamento) {
    const { notas, compassos, compasso } = dados;
    const seminimasPorCompasso = compasso ? compasso.tempos * (4 / compasso.unidade) : 4;
    const bpm = andamento.bpm ?? BPM_PADRAO;
    const segundos = (compassos * seminimasPorCompasso * 60) / bpm;
    const duracoes = notas.map((n) => n.duracao).filter((d) => d > 0);
    const saltos = calcularSaltos(notas);
    const vozes = calcularVozes(notas);

    return {
        totalNotas: notas.length,
        compassos,
        maos: new Set(notas.map((n) => n.pauta)).size,
        extensao: calcularExtensao(notas),
        notasPorCompasso: arredondar(notas.length / compassos, 1),
        notasPorSegundo: arredondar(notas.length / segundos, 1),
        menorFigura: duracoes.length ? Math.min(...duracoes) : 1,
        acordes: arredondar(notas.filter((n) => n.acorde).length / notas.length),
        acidentes: arredondar(notas.filter((n) => n.acidente).length / notas.length),
        maiorSalto: saltos.maior,
        saltosGrandes: arredondar(saltos.grandes, 3),
        vozes: arredondar(vozes.media, 1),
        tresVozes: arredondar(vozes.tresOuMais),
        bpmSuposto: andamento.bpm ? null : BPM_PADRAO,
    };
}

function medirFatores(metricas, tonalidade) {
    return {
        velocidade: [25, normalizar(metricas.notasPorSegundo, 1, 8)],
        vozes: [15, normalizar(metricas.vozes, 2, 3.5)],
        saltos: [15, normalizar(metricas.saltosGrandes, 0, 0.1)],
        extensao: [10, normalizar(metricas.extensao, 12, 48)],
        acordes: [10, normalizar(metricas.acordes, 0, 0.4)],
        acidentes: [10, normalizar(metricas.acidentes, 0, 0.3)],
        armadura: [10, normalizar(Math.abs(tonalidade.quintas), 0, 6)],
        maos: [5, metricas.maos > 1 ? 1 : 0],
    };
}

function classificarDificuldade(metricas, tonalidade) {
    const fatores = Object.entries(medirFatores(metricas, tonalidade)).map(([chave, [maximo, medida]]) => ({
        chave,
        maximo,
        pontos: arredondar(maximo * medida, 1),
    }));
    const pontuacao = Math.round(fatores.reduce((total, f) => total + f.pontos, 0));
    return { ...classificarPontuacao(pontuacao), fatores };
}

function classificarPontuacao(pontuacao) {
    if (pontuacao < 20) return { nivel: 'preparatorio', rotulo: 'preparatório', valor: 1, pontuacao };
    if (pontuacao < 40) return { nivel: 'basico', rotulo: 'básico', valor: 2, pontuacao };
    if (pontuacao < 65) return { nivel: 'intermediario', rotulo: 'intermediário', valor: 3, pontuacao };
    return { nivel: 'avancado', rotulo: 'avançado', valor: 4, pontuacao };
}

module.exports = { calcularMetricas, classificarDificuldade, classificarPontuacao };
