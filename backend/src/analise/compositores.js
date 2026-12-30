const { acharNaLista } = require('./autores');

const COMPOSITORES = [
    ['bach', 'Johann Sebastian Bach', 'barroco'],
    ['handel', 'Georg Friedrich Händel', 'barroco'],
    ['händel', 'Georg Friedrich Händel', 'barroco'],
    ['scarlatti', 'Domenico Scarlatti', 'barroco'],
    ['petzold', 'Christian Petzold', 'barroco'],
    ['couperin', 'François Couperin', 'barroco'],
    ['haydn', 'Joseph Haydn', 'classico'],
    ['mozart', 'Wolfgang Amadeus Mozart', 'classico'],
    ['beethoven', 'Ludwig van Beethoven', 'classico'],
    ['clementi', 'Muzio Clementi', 'classico'],
    ['kuhlau', 'Friedrich Kuhlau', 'classico'],
    ['diabelli', 'Anton Diabelli', 'classico'],
    ['czerny', 'Carl Czerny', 'classico'],
    ['schubert', 'Franz Schubert', 'romantico'],
    ['schumann', 'Robert Schumann', 'romantico'],
    ['chopin', 'Frédéric Chopin', 'romantico'],
    ['mendelssohn', 'Felix Mendelssohn', 'romantico'],
    ['liszt', 'Franz Liszt', 'romantico'],
    ['brahms', 'Johannes Brahms', 'romantico'],
    ['tchaikovsky', 'Piotr Ilitch Tchaikovsky', 'romantico'],
    ['tchaikovski', 'Piotr Ilitch Tchaikovsky', 'romantico'],
    ['grieg', 'Edvard Grieg', 'romantico'],
    ['burgmüller', 'Friedrich Burgmüller', 'romantico'],
    ['burgmuller', 'Friedrich Burgmüller', 'romantico'],
    ['debussy', 'Claude Debussy', 'impressionista'],
    ['ravel', 'Maurice Ravel', 'impressionista'],
    ['satie', 'Erik Satie', 'impressionista'],
    ['nazareth', 'Ernesto Nazareth', 'brasileiro'],
    ['chiquinha', 'Chiquinha Gonzaga', 'brasileiro'],
    ['villa-lobos', 'Heitor Villa-Lobos', 'brasileiro'],
    ['villa lobos', 'Heitor Villa-Lobos', 'brasileiro'],
    ['mignone', 'Francisco Mignone', 'brasileiro'],
    ['bartók', 'Béla Bartók', 'moderno'],
    ['bartok', 'Béla Bartók', 'moderno'],
    ['kabalevsky', 'Dmitri Kabalevsky', 'moderno'],
];

const PERIODOS = {
    barroco: 'barroco (c. 1600–1750)',
    classico: 'clássico (c. 1750–1820)',
    romantico: 'romântico (c. 1820–1900)',
    impressionista: 'impressionista (fim do séc. xix e início do xx)',
    brasileiro: 'música brasileira',
    moderno: 'século xx',
    contemporaneo: 'contemporâneo (séc. xxi)',
};

const conhecidos = new Map(COMPOSITORES.map(([, nome, periodo]) => [acharNaLista(nome)?.id, { nome, periodo, periodoNome: PERIODOS[periodo] }]));

function identificarCompositor(nomeLivre) {
    if (!nomeLivre) return null;
    const achado = acharNaLista(nomeLivre);
    if (achado) return conhecidos.get(achado.id) ?? { nome: achado.nome, periodo: null, periodoNome: null };
    const sobrenome = COMPOSITORES.find(([chave]) => chave === nomeLivre.trim().toLowerCase());
    return sobrenome ? identificarCompositor(sobrenome[1]) : { nome: nomeLivre, periodo: null, periodoNome: null };
}

module.exports = { identificarCompositor, PERIODOS };
