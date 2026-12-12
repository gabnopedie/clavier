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

function notaFinalDoBaixo(notas) {
    const fim = Math.max(...notas.map((n) => n.inicio));
    const ultimas = notas.filter((n) => n.inicio === fim);
    return Math.min(...ultimas.map((n) => n.midi));
}

function identificarTonalidade(armadura, notas) {
    const quintas = armadura?.quintas ?? 0;
    const tonicaMaior = (((quintas * 7) % 12) + 12) % 12;
    const tonicaMenor = (tonicaMaior + 9) % 12;

    let modo = armadura?.modo;
    let deduzido = false;
    if (modo !== 'major' && modo !== 'minor') {
        modo = notaFinalDoBaixo(notas) % 12 === tonicaMenor ? 'minor' : 'major';
        deduzido = true;
    }

    return {
        nome: modo === 'minor' ? MENORES[quintas] : MAIORES[quintas],
        armadura: descreverArmadura(quintas),
        quintas,
        modoDeduzido: deduzido,
    };
}

module.exports = { identificarTonalidade };
