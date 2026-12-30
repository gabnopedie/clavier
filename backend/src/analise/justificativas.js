const { comFonte } = require('./fontes');

const FATORES = {
    velocidade: {
        nome: 'velocidade',
        medida: (m) => `são cerca de ${escrever(m.notasPorSegundo)} notas por segundo.`,
        motivo: comFonte('andamento rápido e notas curtas pedem mais agilidade dos dedos.', 'sebastien', 'p. 573'),
    },
    vozes: {
        nome: 'vozes ao mesmo tempo',
        medida: (m) => `soam em média ${escrever(m.vozes)} vozes juntas.`,
        motivo: comFonte('bach pedia que o aluno tocasse limpo a duas vozes antes de avançar para três.', 'bach'),
    },
    saltos: {
        nome: 'saltos',
        medida: (m) => `${porcento(m.saltosGrandes)} dos movimentos são saltos grandes, e o maior tem ${m.maiorSalto} semitons.`,
        motivo: comFonte('o salto maior que uma oitava pesa mais quando há pouco tempo para mover a mão.', 'sebastien', 'p. 573'),
    },
    extensao: {
        nome: 'extensão',
        medida: (m) => `${m.maos > 1 ? 'uma das mãos' : 'a melodia'} percorre ${m.extensao} semitons, do mais grave ao mais agudo.`,
        motivo: comFonte('os cinco dedos só tocam cinco teclas seguidas. para ir mais longe, é preciso passar o polegar ou cruzar os dedos.', 'emanuel', 'cap. 1, §25'),
    },
    acordes: {
        nome: 'acordes',
        medida: (m) => `${porcento(m.acordes)} das notas fazem parte de acordes.`,
        motivo: comFonte('a dificuldade pode crescer com o número de notas tocadas ao mesmo tempo.', 'sebastien', 'p. 573'),
    },
    acidentes: {
        nome: 'acidentes',
        medida: (m) => `${porcento(m.acidentes)} das notas têm sustenido, bemol ou bequadro escrito.`,
        motivo: comFonte('os acidentes mostram o quanto a peça se afasta do tom principal, o que também conta na dificuldade.', 'sebastien', 'p. 573'),
    },
    armadura: {
        nome: 'armadura',
        medida: (m, tonalidade) => `a armadura tem ${tonalidade.armadura}.`,
        motivo: comFonte('cada tom tem uma escala com dedilhado próprio, que precisa ser aprendido.', 'emanuel', 'cap. 1, §24'),
    },
    maos: {
        nome: 'duas mãos',
        medida: (m) => (m.maos > 1 ? 'a peça usa duas pautas, uma para cada mão.' : 'a peça usa uma pauta só.'),
        motivo: comFonte('ler e tocar duas partes ao mesmo tempo pede que cada mão já saiba a sua.', 'hofmann', 'p. 52'),
    },
};

function escrever(numero) {
    return String(numero).replace('.', ',');
}

function porcento(parte) {
    return `${escrever(Math.round(parte * 1000) / 10)}%`;
}

function justificarNivel({ dificuldade, metricas, tonalidade }) {
    if (!dificuldade.fatores) return null;
    return dificuldade.fatores
        .filter((fator) => fator.pontos > 0)
        .sort((a, b) => b.pontos - a.pontos)
        .map(({ chave, maximo, pontos }) => {
            const { nome, medida, motivo } = FATORES[chave];
            return { chave, nome, maximo, pontos, medida: medida(metricas, tonalidade), ...motivo };
        });
}

module.exports = { justificarNivel };
