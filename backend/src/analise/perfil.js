const { comFonte } = require('./fontes');

const CENTROS = { preparatorio: 10, basico: 30, intermediario: 52, avancado: 80 };

const CONSTANCIA = comFonte('com dedicação e constância você vai chegar cada vez mais longe.', 'schumann', 'p. 4');

const MOTIVACOES = {
    tranquila: [
        comFonte('é melhor tocar peças fáceis com beleza do que peças difíceis mais ou menos.', 'schumann', 'p. 1'),
        comFonte('toque sempre como se um mestre estivesse ouvindo.', 'schumann', 'p. 1'),
    ],
    adequada: [
        CONSTANCIA,
        comFonte('os dedos devem fazer o que a cabeça quer, e não o contrário.', 'schumann', 'p. 4'),
        comFonte('sem entusiasmo, nada de verdadeiro se faz na arte.', 'schumann', 'p. 4'),
    ],
    desafiadora: [
        comFonte('dominar bem as partes pequenas é o que leva a frase inteira à perfeição.', 'leimer', 'p. 48'),
        CONSTANCIA,
    ],
    acima: [
        comFonte('na escolha das peças de estudo, pergunte a quem tem mais experiência: você poupa muito tempo.', 'schumann', 'p. 2'),
        comFonte('aprender não tem fim.', 'schumann', 'p. 4'),
    ],
};

const RELACOES = [
    { chave: 'tranquila', limite: -20, rotulo: 'tranquila para você', descricao: 'a peça está abaixo do nível do seu perfil.' },
    { chave: 'adequada', limite: 15, rotulo: 'no seu nível', descricao: 'a peça está no nível do seu perfil.' },
    { chave: 'desafiadora', limite: 30, rotulo: 'um bom desafio', descricao: 'a peça está um degrau acima do nível do seu perfil.' },
    { chave: 'acima', limite: Infinity, rotulo: 'acima do seu nível', descricao: 'a peça está bem acima do nível do seu perfil. converse com seu professor antes de começar.' },
];

function relacionarComAluno(pontuacao, nivelAluno, semente = 0) {
    if (!CENTROS[nivelAluno]) return null;
    const diferenca = pontuacao - CENTROS[nivelAluno];
    const relacao = RELACOES.find((r) => diferenca <= r.limite);
    const frases = MOTIVACOES[relacao.chave];
    return { ...relacao, limite: undefined, motivacao: frases[semente % frases.length] };
}

module.exports = { relacionarComAluno };
