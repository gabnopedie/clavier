const OBRAS = {
    leimer: 'leimer e gieseking, piano technique (1932 e 1938)',
    hofmann: 'josef hofmann, piano playing (1920)',
    emanuel: 'c. p. e. bach, ensaio sobre a verdadeira arte de tocar teclado (1753)',
    bach: 'j. s. bach, folha de rosto das invenções e sinfonias (1723)',
    schumann: 'robert schumann, conselhos aos jovens músicos (1850)',
    auer: 'leopold auer, violin playing as i teach it (1921)',
    flesch: 'carl flesch, the art of violin playing (1924)',
    garcia: 'manuel garcia, hints on singing (1894)',
    tosi: 'pier francesco tosi, observations on the florid song (1743)',
    mario: 'mário de andrade, ensaio sobre a música brasileira (1928)',
    sebastien: 'sébastien e outros, score analyzer (ismir, 2012)',
    horn: 'horn e huron, on the changing use of the major and minor modes (2015)',
    dallabella: 'dalla bella e outros, a developmental study of the affective value of tempo and mode (2001)',
};

function comFonte(texto, obra, local) {
    return { texto, fonte: [OBRAS[obra], local].filter(Boolean).join(', ') };
}

module.exports = { comFonte };
