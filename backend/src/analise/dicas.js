const { comFonte } = require('./fontes');

const TECLAS = ['piano', 'orgao', 'cravo', 'teclado', 'acordeom'];
const ARCOS = ['violino', 'violoncelo'];
const VOZES = ['voz', 'coro'];

function descobrirFamilia(instrumento) {
    const chave = instrumento?.chave ?? 'piano';
    if (TECLAS.includes(chave)) return 'teclas';
    if (ARCOS.includes(chave) || instrumento.nome === 'contrabaixo') return 'arcos';
    if (VOZES.includes(chave)) return 'voz';
    return 'outros';
}

function dicasDeTeclado({ metricas, tonalidade, simbolos }) {
    const dicas = [];
    if (metricas.tresVozes > 0.15) {
        dicas.push(comFonte('há trechos com três ou mais vozes. toque uma voz de cada vez, depois junte duas, e só então acrescente a terceira.', 'hofmann', 'p. 80'));
    } else if (metricas.maos > 1) {
        dicas.push(comFonte('toque a peça uma vez para ter a ideia geral. depois estude cada mão sozinha e junte as duas assim que cada uma souber a sua parte.', 'hofmann', 'p. 51-52'));
    }
    if (metricas.saltosGrandes > 0.05) {
        dicas.push(comFonte(`o maior salto tem ${metricas.maiorSalto} semitons. quando souber o trecho de cor, toque no escuro: a mão aprende a achar as teclas sem os olhos.`, 'emanuel', 'introdução, §21'));
    }
    if (metricas.acordes > 0.15) {
        dicas.push(comFonte('nos acordes, deixe o braço solto: ele levanta a mão, os dedos se preparam ainda no ar e tudo cai junto sobre as teclas.', 'hofmann', 'p. 12'));
    }
    if (simbolos.trinados > 0) {
        dicas.push(comFonte('estude o trinado de oito a dez vezes por dia, com os músculos relaxados, ouvindo se as duas notas saem iguais.', 'leimer', 'p. 57'));
    } else if (simbolos.mordentes > 0 || simbolos.grupetos > 0) {
        dicas.push(comFonte('aprenda a peça primeiro sem os ornamentos. estude os ornamentos à parte e só depois coloque de volta.', 'emanuel', 'introdução, §19'));
    }
    if (tonalidade.quintas !== 0 || tonalidade.foraDaArmadura) {
        dicas.push(comFonte(`toque a escala de ${tonalidade.nome} com uma mão de cada vez: com as duas juntas, uma encobre a outra e você não ouve as falhas.`, 'leimer', 'p. 52'));
    }
    return dicas;
}

function dicasDeArco({ tonalidade }) {
    return [
        comFonte(`toque a escala de ${tonalidade.nome} em notas longas, o mais devagar que conseguir, cuidando do som de cada nota.`, 'auer', 'p. 57'),
        comFonte('estude a passagem devagar e depois no andamento pedido: só devagar, a mão esquerda perde leveza.', 'flesch', 'p. 154-155'),
    ];
}

function dicasDeVoz() {
    return [
        comFonte('antes de cantar, inspire devagar por uma abertura bem pequena dos lábios e solte o ar livremente. pare antes de cansar.', 'garcia', 'p. 5'),
        comFonte('marque as respirações na letra e não respire no meio de uma palavra.', 'tosi', 'cap. 4, §24'),
        comFonte('conte o ritmo em voz alta antes de cantar, já que não dá para contar cantando.', 'leimer', 'p. 98'),
    ];
}

const POR_FAMILIA = { teclas: dicasDeTeclado, arcos: dicasDeArco, voz: dicasDeVoz, outros: () => [] };

function gerarDicas({ metricas, tonalidade, andamento, instrumento, simbolos }) {
    const familia = descobrirFamilia(instrumento);
    const acao = familia === 'voz' ? 'cantar' : 'tocar';
    const dicas = [
        comFonte(`antes de ${acao}, leia a partitura em silêncio e tente ouvir a peça na cabeça, até conseguir lembrar dela de memória.`, 'leimer', 'p. 11'),
        ...POR_FAMILIA[familia]({ metricas, tonalidade, simbolos: simbolos ?? {} }),
    ];
    if (simbolos?.quialteras > 0) {
        dicas.push(comFonte('confira se as notas das tercinas saem iguais: elas quase nunca são tocadas no ritmo certo.', 'leimer', 'p. 35'));
    }
    if (andamento.bpm > 110) {
        dicas.push(comFonte(`para chegar a ${andamento.bpm} bpm, comece muito devagar em trechos bem curtos e só acelere, aos poucos, quando sair sem erro.`, 'leimer', 'p. 91'));
    } else {
        dicas.push(comFonte('comece muito devagar para não errar desde o início: o erro também fica gravado na memória.', 'leimer', 'p. 47'));
    }
    dicas.push(comFonte('domine um trecho pequeno antes de passar ao próximo e faça uma pausa depois de 20 a 30 minutos de atenção total.', 'leimer', 'p. 48'));
    return dicas;
}

module.exports = { gerarDicas, descobrirFamilia };
