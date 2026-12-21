function somarContagens(listas) {
    const total = {};
    for (const contagem of listas) {
        for (const [chave, quantidade] of Object.entries(contagem)) total[chave] = (total[chave] ?? 0) + quantidade;
    }
    return total;
}

function juntarInstrumentos(trechos) {
    const partes = [];
    for (const trecho of trechos) {
        trecho.partes.forEach((parte, i) => {
            if (!partes[i]) {
                partes[i] = { ...parte };
                return;
            }
            const junta = partes[i];
            junta.pautas = Math.max(junta.pautas, parte.pautas);
            junta.claves = [...new Set([...junta.claves, ...parte.claves])];
            junta.letra = junta.letra || parte.letra;
            junta.percussao = junta.percussao || parte.percussao;
            if (parte.grave !== null) {
                junta.grave = Math.min(junta.grave ?? parte.grave, parte.grave);
                junta.agudo = Math.max(junta.agudo ?? parte.agudo, parte.agudo);
            }
        });
    }
    return partes;
}

function juntarPartes(trechos) {
    if (trechos.length === 1) return trechos[0];
    let compassos = 0;
    let tempo = 0;
    const notas = [];
    for (const trecho of trechos) {
        for (const nota of trecho.notas) notas.push({ ...nota, compasso: nota.compasso + compassos, inicio: nota.inicio + tempo });
        compassos += trecho.compassos;
        tempo = notas.reduce((maior, n) => Math.max(maior, n.inicio + n.duracao), tempo);
    }
    const primeiro = (campo) => trechos.find((t) => t[campo])?.[campo] ?? null;
    return {
        titulo: trechos[0].titulo,
        compositor: trechos[0].compositor,
        armadura: primeiro('armadura'),
        compasso: primeiro('compasso'),
        bpm: primeiro('bpm'),
        palavras: trechos.flatMap((t) => t.palavras),
        compassos,
        notas,
        partes: juntarInstrumentos(trechos),
        simbolos: somarContagens(trechos.map((t) => t.simbolos)),
        dinamicas: somarContagens(trechos.map((t) => t.dinamicas)),
        figuras: somarContagens(trechos.map((t) => t.figuras)),
        pausas: trechos.reduce((total, t) => total + t.pausas, 0),
    };
}

function unirPautasSoltas(dados) {
    const tocadas = dados.partes.map((parte, i) => ({ ...parte, i })).filter((p) => p.grave !== null);
    const duplas = tocadas.filter((p) => p.pautas === 2);
    const soltas = tocadas.filter((p) => p.pautas === 1);
    if (duplas.length !== 1 || soltas.length !== 2 || tocadas.length !== 3) return dados;

    const compassosDe = (i) => new Set(dados.notas.filter((n) => n.pauta.startsWith(`${i}-`)).map((n) => n.compasso));
    const daDupla = compassosDe(duplas[0].i);
    if (soltas.some((p) => [...compassosDe(p.i)].some((c) => daDupla.has(c)))) return dados;

    const destino = { [`${soltas[0].i}-1`]: `${duplas[0].i}-1`, [`${soltas[1].i}-1`]: `${duplas[0].i}-2` };
    const notas = dados.notas.map((n) => ({ ...n, pauta: destino[n.pauta] ?? n.pauta })).sort((a, b) => a.compasso - b.compasso || a.inicio - b.inicio);
    return { ...dados, notas, partes: [dados.partes[duplas[0].i]] };
}

module.exports = { juntarPartes, unirPautasSoltas };
