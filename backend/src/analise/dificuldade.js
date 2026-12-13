const BPM_PADRAO = 80;

function normalizar(valor, minimo, maximo) {
    return Math.min(1, Math.max(0, (valor - minimo) / (maximo - minimo)));
}

function arredondar(valor, casas = 2) {
    return Number(valor.toFixed(casas));
}

function calcularSaltos(notas) {
    const porPauta = {};
    for (const nota of notas) {
        if (nota.acorde) continue;
        (porPauta[nota.pauta] ??= []).push(nota.midi);
    }
    const saltos = Object.values(porPauta).flatMap((alturas) =>
        alturas.slice(1).map((altura, i) => Math.abs(altura - alturas[i]))
    );
    return {
        maior: saltos.length ? Math.max(...saltos) : 0,
        grandes: saltos.length ? saltos.filter((s) => s > 7).length / saltos.length : 0,
    };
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
        saltosGrandes: arredondar(saltos.grandes),
    };
}

function classificarDificuldade(metricas, tonalidade) {
    const pontuacao = Math.round(100 * (
        0.30 * normalizar(metricas.notasPorSegundo, 1, 8) +
        0.15 * normalizar(metricas.extensao, 12, 48) +
        0.15 * normalizar(metricas.acordes, 0, 0.4) +
        0.10 * normalizar(metricas.acidentes, 0, 0.3) +
        0.15 * normalizar(metricas.saltosGrandes, 0, 0.25) +
        0.10 * normalizar(Math.abs(tonalidade.quintas), 0, 6) +
        0.05 * (metricas.maos > 1 ? 1 : 0)
    ));

    return classificarPontuacao(pontuacao);
}

function classificarPontuacao(pontuacao) {
    if (pontuacao < 20) return { nivel: 'preparatorio', rotulo: 'preparatório', valor: 1, pontuacao };
    if (pontuacao < 40) return { nivel: 'basico', rotulo: 'básico', valor: 2, pontuacao };
    if (pontuacao < 65) return { nivel: 'intermediario', rotulo: 'intermediário', valor: 3, pontuacao };
    return { nivel: 'avancado', rotulo: 'avançado', valor: 4, pontuacao };
}

module.exports = { calcularMetricas, classificarDificuldade, classificarPontuacao };
