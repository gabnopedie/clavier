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

function identificarCompositor(nomeLivre) {
    if (!nomeLivre) return null;
    const texto = nomeLivre.toLowerCase();
    const achado = COMPOSITORES.find(([chave]) => texto.includes(chave));
    if (!achado) return { nome: nomeLivre, periodo: null, periodoNome: null };
    return { nome: achado[1], periodo: achado[2], periodoNome: PERIODOS[achado[2]] };
}

module.exports = { identificarCompositor, PERIODOS };
