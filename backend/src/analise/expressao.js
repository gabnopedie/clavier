const POR_PERIODO = {
    barroco: [
        'articule com clareza: notas leves e destacadas, quase sem pedal, como se fosse num cravo.',
        'cada voz conta uma história: escute a mão esquerda com o mesmo carinho da direita.',
    ],
    classico: [
        'pense em elegância e equilíbrio: a melodia canta por cima de um acompanhamento discreto.',
        'use o pedal com economia; neste estilo, a clareza é a própria beleza.',
    ],
    romantico: [
        'deixe a melodia respirar: um rubato discreto, como quem conta uma história, dá vida à frase.',
        'o pedal ajuda a criar um som cheio e quente, mas troque a cada mudança de harmonia.',
    ],
    impressionista: [
        'pense em cores e atmosferas mais do que em contornos; o pedal é o seu pincel.',
    ],
    brasileiro: [
        'sinta a ginga: o ritmo sincopado pede leveza e um pouco de malandragem, sem correr.',
    ],
    moderno: [
        'valorize os contrastes e os acentos; aqui o ritmo é o motor da música.',
    ],
};

const POR_CARATER = {
    introspectivo: 'o modo menor convida à introspecção: procure um som mais escuro e cantado, sem pressa.',
    terno: 'maior não é sinônimo de alegria: procure um som macio e cantado, com rubato discreto, como quem se lembra de algo querido.',
    luminoso: 'o modo maior e o andamento vivo trazem luz: busque um som aberto e brilhante.',
    equilibrado: 'busque um som claro e cantado; deixe as nuances de dinâmica dizerem o que o modo sozinho não diz.',
};

function gerarExpressao({ andamento, compasso, periodo, carater }) {
    const dicas = [POR_CARATER[carater.chave], ...(POR_PERIODO[periodo] ?? [])];

    if (andamento.bpm && andamento.bpm >= 120) {
        dicas.push('mesmo no andamento rápido, mantenha a leveza: energia não é força.');
    } else if (andamento.bpm && andamento.bpm < 80) {
        dicas.push('no andamento lento, cada nota pesa: sustente o som até o fim e escute o silêncio entre as frases.');
    }

    if (compasso.formula === '3/4') {
        dicas.push('no ternário, valorize o primeiro tempo e deixe os outros dois mais leves, como numa dança.');
    } else if (compasso.composto) {
        dicas.push('o compasso composto tem balanço: sinta o pulso em grupos de três, como um embalo.');
    }

    return dicas.slice(0, 4);
}

module.exports = { gerarExpressao };
