const MAIORES = {
    '-7': 'dó bemol maior', '-6': 'sol bemol maior', '-5': 'ré bemol maior', '-4': 'lá bemol maior',
    '-3': 'mi bemol maior', '-2': 'si bemol maior', '-1': 'fá maior', 0: 'dó maior', 1: 'sol maior',
    2: 'ré maior', 3: 'lá maior', 4: 'mi maior', 5: 'si maior', 6: 'fá sustenido maior', 7: 'dó sustenido maior',
};

const MENORES = {
    '-7': 'lá bemol menor', '-6': 'mi bemol menor', '-5': 'si bemol menor', '-4': 'fá menor',
    '-3': 'dó menor', '-2': 'sol menor', '-1': 'ré menor', 0: 'lá menor', 1: 'mi menor',
    2: 'si menor', 3: 'fá sustenido menor', 4: 'dó sustenido menor', 5: 'sol sustenido menor',
    6: 'ré sustenido menor', 7: 'lá sustenido menor',
};

function descreverArmadura(quintas) {
    if (quintas === 0) return 'sem sustenidos nem bemóis';
    const quantidade = Math.abs(quintas);
    if (quintas > 0) return `${quantidade} ${quantidade === 1 ? 'sustenido' : 'sustenidos'}`;
    return `${quantidade} ${quantidade === 1 ? 'bemol' : 'bemóis'}`;
}

const PERFIL_MAIOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const PERFIL_MENOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const PESO_DO_FINAL = 0.15;
const FOLGA_CONTRA_A_ARMADURA = 0.2;

function somarDuracoes(notas) {
    const somas = Array(12).fill(0);
    for (const nota of notas) somas[nota.midi % 12] += nota.duracao;
    return somas;
}

function correlacao(a, b) {
    const media = (lista) => lista.reduce((total, v) => total + v, 0) / lista.length;
    const ma = media(a);
    const mb = media(b);
    let cima = 0;
    let da = 0;
    let db = 0;
    for (let i = 0; i < a.length; i++) {
        cima += (a[i] - ma) * (b[i] - mb);
        da += (a[i] - ma) ** 2;
        db += (b[i] - mb) ** 2;
    }
    return da && db ? cima / Math.sqrt(da * db) : 0;
}

function semelhanca(somas, tonica, perfil) {
    return correlacao(somas, perfil.map((_, i) => perfil[(i - tonica + 12) % 12]));
}

function baixoFinal(notas) {
    const ultimo = Math.max(...notas.map((n) => n.compasso));
    return Math.min(...notas.filter((n) => n.compasso === ultimo).map((n) => n.midi)) % 12;
}

function compararTons(notas) {
    const somas = somarDuracoes(notas);
    const final = baixoFinal(notas);
    const avaliar = (tonica, perfil) => {
        const soNotas = semelhanca(somas, tonica, perfil);
        return { soNotas, pontos: soNotas + (final === tonica ? PESO_DO_FINAL : 0) };
    };
    const tons = [];
    for (let quintas = -5; quintas <= 6; quintas++) {
        const tonicaMaior = (((quintas * 7) % 12) + 12) % 12;
        tons.push({ quintas, modo: 'major', ...avaliar(tonicaMaior, PERFIL_MAIOR) });
        tons.push({ quintas, modo: 'minor', ...avaliar((tonicaMaior + 9) % 12, PERFIL_MENOR) });
    }
    return tons.sort((a, b) => b.pontos - a.pontos);
}

function mesmaArmadura(a, b) {
    return (a - b) % 12 === 0;
}

function identificarTonalidade(armadura, notas) {
    const quintas = armadura?.quintas ?? 0;
    const escrito = ['major', 'minor'].includes(armadura?.modo) ? armadura.modo : null;
    let tom = { quintas, modo: escrito };

    if (!escrito) {
        const doTomPrincipal = notas.filter((n) => (n.quintas ?? quintas) === quintas);
        const tons = compararTons(doTomPrincipal.length ? doTomPrincipal : notas);
        const daArmadura = tons.find((t) => mesmaArmadura(t.quintas, quintas));
        tom = tons[0].soNotas - daArmadura.soNotas > FOLGA_CONTRA_A_ARMADURA ? tons[0] : { ...daArmadura, quintas };
    }

    return {
        nome: tom.modo === 'minor' ? MENORES[tom.quintas] : MAIORES[tom.quintas],
        armadura: descreverArmadura(quintas),
        quintas,
        quintasDoTom: tom.quintas,
        modoDeduzido: !escrito,
        foraDaArmadura: tom.quintas !== quintas,
    };
}

module.exports = { identificarTonalidade };
