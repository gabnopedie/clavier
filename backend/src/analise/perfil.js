const CENTROS = { preparatorio: 10, basico: 30, intermediario: 52, avancado: 80 };

const MOTIVACOES = {
    tranquila: [
        'peça leve é peça para tocar com alegria. aproveite para caprichar no som!',
        'ótima para ler à primeira vista e ganhar repertório sem medo.',
    ],
    adequada: [
        'você está pronto para esta peça. um pouquinho por dia vale mais do que horas num dia só.',
        'todo grande pianista já tocou a primeira página devagar. comece hoje.',
        'esta peça foi feita para o seu momento. confie no seu estudo.',
    ],
    desafiadora: [
        'desafios fazem a gente crescer. divida a peça em trechos de quatro compassos e conquiste um por vez.',
        'devagar e certo chega mais longe do que rápido e errado. paciência é técnica também.',
    ],
    acima: [
        'guarde esta peça como um objetivo. cada estudo de hoje te aproxima dela.',
        'sonhar alto faz parte. converse com seu professor sobre o caminho até aqui.',
    ],
};

const RELACOES = [
    { chave: 'tranquila', limite: -20, rotulo: 'tranquila para você', descricao: 'abaixo do seu nível: boa para leitura e para tocar por prazer.' },
    { chave: 'adequada', limite: 15, rotulo: 'no seu nível', descricao: 'no ponto certo para o que você já sabe.' },
    { chave: 'desafiadora', limite: 30, rotulo: 'um bom desafio', descricao: 'um degrau acima: dá para encarar com paciência e estudo por partes.' },
    { chave: 'acima', limite: Infinity, rotulo: 'acima do seu nível', descricao: 'bem acima por enquanto: vale conversar com seu professor antes de começar.' },
];

function relacionarComAluno(pontuacao, nivelAluno, semente = 0) {
    if (!CENTROS[nivelAluno]) return null;
    const diferenca = pontuacao - CENTROS[nivelAluno];
    const relacao = RELACOES.find((r) => diferenca <= r.limite);
    const frases = MOTIVACOES[relacao.chave];
    return { ...relacao, limite: undefined, motivacao: frases[semente % frases.length] };
}

module.exports = { relacionarComAluno };
