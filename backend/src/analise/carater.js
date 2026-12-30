const { comFonte } = require('./fontes');

const LENTOS = /lent|doux|douce|adagio|largo|lento|grave|andante|calme|tranquil|dolce|espress|mesto/;

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function descreverCarater({ tonalidade, andamento }) {
    const nome = tonalidade.nome;
    const lento = (andamento.bpm && andamento.bpm < 84) || LENTOS.test(normalizar(andamento.indicacao));

    if (nome.includes('menor')) {
        return comFonte(`a peça está em ${nome}. ouvintes costumam associar o modo menor à tristeza, mas também à seriedade.`, 'horn', '§1.1');
    }
    if (lento) {
        return comFonte(`a peça está em ${nome}, mas o modo maior não basta para soar alegre: o andamento lento também muda o que se sente.`, 'dallabella');
    }
    return comFonte(`a peça está em ${nome}. ouvintes costumam associar o modo maior à alegria.`, 'horn', '§1.1');
}

module.exports = { descreverCarater };
