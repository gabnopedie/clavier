const { comFonte } = require('./fontes');
const { descobrirFamilia } = require('./dicas');

const ACENTOS = {
    '4/4': 'no 4/4, o primeiro tempo é o mais forte e o terceiro recebe um apoio menor.',
    '6/8': 'no 6/8, sinta dois apoios: o mais forte na primeira colcheia e outro, menor, na quarta.',
    '9/8': 'no 9/8, sinta três apoios: na primeira colcheia, o mais forte, depois na quarta e na sétima.',
    '12/8': 'no 12/8, sinta quatro apoios: na primeira colcheia, o mais forte, depois na quarta, na sétima e na décima.',
};

function sentirPeriodo(periodo, familia) {
    const teclas = familia === 'teclas';
    if (periodo === 'barroco' && teclas) {
        return comFonte('use o pedal com muita cautela, para não borrar o desenho das vozes.', 'hofmann', 'p. 42');
    }
    if (periodo === 'romantico') {
        return comFonte('no rubato, o tempo que você toma de um trecho precisa ser devolvido em outro.', 'hofmann', 'p. 100');
    }
    if (periodo === 'impressionista' && teclas) {
        return comFonte('para as cores mais suaves, pressione a tecla sem tirar o dedo dela. é o toque que gieseking usava em debussy e ravel.', 'leimer', 'p. 22-23');
    }
    if (periodo === 'brasileiro') {
        return comFonte('ouça a síncopa tocada e cantada pelo povo: ela é mais rica na execução do que no papel.', 'mario', 'cap. ritmo');
    }
    return comFonte('procure causar a impressão que o compositor tinha em mente, sem exagerar.', 'schumann', 'p. 2');
}

function gerarExpressao({ andamento, compasso, periodo, instrumento, simbolos }) {
    const familia = descobrirFamilia(instrumento);
    const dicas = [
        comFonte('para emocionar quem ouve, sinta primeiro o que a música pede: alegria, calma ou tristeza.', 'emanuel', 'cap. 3, §13'),
        sentirPeriodo(periodo, familia),
    ];
    if (familia === 'voz') {
        dicas.push(comFonte('diga as palavras com clareza: é a letra que diferencia o canto de um instrumento.', 'tosi', 'cap. 4, §22'));
    } else {
        dicas.push(comFonte('cante a melodia antes de tocar: assim você descobre como a frase deve soar.', 'emanuel', 'cap. 3, §12'));
    }
    if (andamento.bpm >= 112 && ['barroco', 'classico'].includes(periodo)) {
        dicas.push(comFonte('em geral, a vivacidade do allegro aparece nas notas destacadas.', 'emanuel', 'cap. 3, §5'));
    } else if (andamento.bpm && andamento.bpm < 80 && ['barroco', 'classico'].includes(periodo)) {
        dicas.push(comFonte('em geral, a ternura do adagio aparece nas notas sustentadas e ligadas.', 'emanuel', 'cap. 3, §5'));
    }
    const acento = ACENTOS[compasso.formula];
    if (acento) dicas.push(comFonte(acento, 'leimer', 'p. 96'));
    else if (compasso.formula === '3/4' || compasso.formula === '2/4') dicas.push(comFonte('dê um leve apoio ao primeiro tempo: é ele que anuncia cada compasso.', 'leimer', 'p. 96'));
    if (simbolos?.crescendos > 0) {
        dicas.push(comFonte('no crescendo, comece com a força em que já estava e cresça aos poucos, sem dar um salto de volume.', 'leimer', 'p. 105'));
    }
    return dicas;
}

module.exports = { gerarExpressao };
