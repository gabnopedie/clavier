const GENERICAS = new Set(
    (
        'prelude preludio praeludium preludium allegro andante adagio moderato largo presto lento vivace minueto minuet menuet menuett ' +
        'estudo estudos etude study studies exercicio exercicios exercise exercises licao lesson peca piece sonata sonatina sonate valsa waltz valse walzer ' +
        'arabesque arabesco noturno nocturne marcha march marche polonaise polonesa mazurka mazurca rondo scherzo fuga fugue invencao invention inventio ' +
        'sinfonia sinfonie gavota gavotte bourree sarabanda sarabande giga gigue musette berceuse barcarola barcarolle bagatela bagatelle ' +
        'romance romanza melodia melody cancao song tema theme hino hymn ave maria tocata toccata impromptu improviso suite danca dance dansa ' +
        'major minor maior menor majeur mineur mayor dur moll flat sharp bemol sustenido sostenido diese piano solo score scan partitura musica music'
    ).split(' ')
);
const CATALOGO =
    /\b(Hob\.?\s*[IVXL]+\s*[:/]\s*\d+|BWV\.?\s*(?:Anh\.?\s*)?\d+|KV?\.?\s*\d{1,3}|WoO\.?\s*\d+|HWV\.?\s*\d+|RV\.?\s*\d+|D\.\s*\d{1,3}|[Oo][Pp]\.?\s*\d+(?:\s*,?\s*[Nn][ro.º°]*\s*\d+)?)\b/;

const DONO_DO_CATALOGO = {
    bwv: 'Johann Sebastian Bach',
    kv: 'Wolfgang Amadeus Mozart',
    hob: 'Joseph Haydn',
    hwv: 'Georg Friedrich Händel',
    rv: 'Antonio Vivaldi',
};

function donoDoCatalogo(texto) {
    const sigla = (texto ?? '').match(/\b(bwv|kv|hob|hwv|rv)\b[.\s-]*(?:[ivxl]+[a-z]?\s*[:/]\s*)?\d/i)?.[1];
    return sigla ? DONO_DO_CATALOGO[sigla.toLowerCase()] : null;
}

function palavraGenerica(palavra) {
    return GENERICAS.has(palavra);
}

function soGenerico(titulo) {
    const palavras = (titulo ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((p) => p.length >= 3 && !/^\d+$/.test(p));
    return palavras.length > 0 && palavras.every((p) => GENERICAS.has(p));
}

function semCaixaAlta(titulo) {
    if (!titulo || /\p{Ll}/u.test(titulo) || (titulo.match(/\p{Lu}/gu)?.length ?? 0) < 4) return titulo;
    return titulo
        .split(' ')
        .map((p, i) => {
            if (/^([IVXL]+|BWV|KV|RV|HWV)[.,:]?$/.test(p) || /^\p{Lu}\.$/u.test(p)) return p;
            const minuscula = p.toLocaleLowerCase('pt-BR');
            return i === 0 ? minuscula.replace(/\p{L}/u, (letra) => letra.toLocaleUpperCase('pt-BR')) : minuscula;
        })
        .join(' ');
}

function completarTitulo(titulo, texto) {
    const numero = (texto ?? '').match(CATALOGO)?.[0];
    if (!titulo || !numero || !soGenerico(titulo) || CATALOGO.test(titulo)) return semCaixaAlta(titulo);
    return `${semCaixaAlta(titulo)}, ${numero}`;
}

module.exports = { donoDoCatalogo, soGenerico, palavraGenerica, completarTitulo };
