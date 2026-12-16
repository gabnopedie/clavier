const INSTRUMENTOS = [
    { chave: 'bateria', nome: 'bateria', padrao: /bateria|drum ?kit|drum ?set|\bdrums\b|percuss|snare|caixa clara/i },
    { chave: 'tambor', nome: 'tímpanos', padrao: /t[íi]mpan|timpani|kettle ?drum|pauken/i },
    { chave: 'tambor', nome: 'tambor', padrao: /tambor|bumbo|bombo|bass drum|\bdrum\b|surdo|atabaque|djemb|bong[ôo]|conga/i },
    { chave: 'pandeiro', nome: 'pandeiro', padrao: /pandeiro|tamborim|tambourine|tamburin/i },
    { chave: 'maracas', nome: 'maracas', padrao: /maraca|chocalho|shaker|ganz[áa]|cabasa/i },
    { chave: 'xilofone', nome: 'xilofone', padrao: /xilofone|xylophon|metalofone/i },
    { chave: 'xilofone', nome: 'marimba', padrao: /marimba/i },
    { chave: 'xilofone', nome: 'vibrafone', padrao: /vibraf|vibraphon/i },
    { chave: 'xilofone', nome: 'glockenspiel', padrao: /glockenspiel|celesta/i },
    { chave: 'sinos', nome: 'sinos', padrao: /\bsinos?\b|\bbells?\b|carrilh|carillon|chimes|campana|glocken\b/i },
    { chave: 'gongo', nome: 'gongo', padrao: /gongo|\bgong\b|tam-?tam/i },
    { chave: 'orgao', nome: 'órgão de tubos', padrao: /[óo]rg[ãa]o|organ|harm[óo]nio|harmonium/i },
    { chave: 'cravo', nome: 'cravo', padrao: /cravo|harpsichord|cembalo|clavecin|clavicembal|espineta|spinet/i },
    { chave: 'teclado', nome: 'teclado', padrao: /sintetizador|synth|teclado|keyboard/i },
    { chave: 'piano', nome: 'piano', padrao: /piano|klavier|pianoforte/i },
    { chave: 'harpa', nome: 'harpa', padrao: /harpa|\bharp\b|\barpa\b|harfe/i },
    { chave: 'lira', nome: 'alaúde', padrao: /ala[úu]de|\blute\b|liuto|laute|teorba|theorbo/i },
    { chave: 'lira', nome: 'lira', padrao: /\blira\b|\blyre\b/i },
    { chave: 'banjo', nome: 'banjo', padrao: /banjo/i },
    { chave: 'violao', nome: 'bandolim', padrao: /bandolim|mandolin/i },
    { chave: 'violao', nome: 'cavaquinho', padrao: /cavaquinho|cavaco/i },
    { chave: 'violao', nome: 'ukulele', padrao: /ukulele/i },
    { chave: 'violao', nome: 'viola caipira', padrao: /viola caipira|viola de dez|viola sertaneja/i },
    { chave: 'baixo-eletrico', nome: 'baixo elétrico', padrao: /bass guitar|electric bass|baixo el[ée]trico|fretless/i },
    { chave: 'violao', nome: 'violão', padrao: /viol[ãa]o|guitar|guitarra|chitarra/i },
    { chave: 'violoncelo', nome: 'violoncelo', padrao: /violoncel|cello/i },
    { chave: 'baixo', nome: 'contrabaixo', padrao: /contrabaixo|double bass|acoustic bass|kontrabass|contrabass/i },
    { chave: 'violino', nome: 'viola', padrao: /\bviola\b|\bbratsche\b/i },
    { chave: 'violino', nome: 'violino', padrao: /violin|violino|rabeca|fiddle|geige/i },
    { chave: 'gaita-de-foles', nome: 'gaita de foles', padrao: /bagpipe|gaita de fole|cornamusa|dudelsack|musette/i },
    { chave: 'flauta-de-pa', nome: 'flauta de pã', padrao: /pan ?flute|panpipe|flauta de p[ãa]|zampo|syrinx/i },
    { chave: 'ocarina', nome: 'ocarina', padrao: /ocarina/i },
    { chave: 'apito', nome: 'pífano', padrao: /p[íi]fano|\bfife\b|tin whistle|apito|whistle/i },
    { chave: 'clarinete', nome: 'clarinete', padrao: /clarinet|clarone|klarinette/i },
    { chave: 'clarinete', nome: 'oboé', padrao: /ob[oó]e?\b|oboe|english horn|corne ingl[êe]s|cor anglais|oboé/i },
    { chave: 'fagote', nome: 'fagote', padrao: /fagot|bassoon|fagott/i },
    { chave: 'flauta', nome: 'flauta', padrao: /flaut|flute|piccolo|flauto|recorder|fl[öo]te/i },
    { chave: 'saxofone', nome: 'saxofone', padrao: /sax/i },
    { chave: 'trompa', nome: 'trompa', padrao: /french horn|trompa|\bhorn\b|corno\b|waldhorn/i },
    { chave: 'trombone', nome: 'trombone', padrao: /trombon|posaune/i },
    { chave: 'tuba', nome: 'tuba', padrao: /\btuba\b|bombardino|euphon|sousaf|sousaphon|helicon/i },
    { chave: 'trompete', nome: 'trompete', padrao: /trompete|trumpet|cornet|flugel|tromba|trompet/i },
    { chave: 'voz', nome: 'voz', padrao: /\bvoz\b|vozes|voice|vocal|canto|soprano|contralto|\balto\b|tenor|bar[íi]tono|\bbass\b|\bbaixo\b|coro|choir|coral|satb|mezzo/i },
    { chave: 'acordeom', nome: 'acordeom', padrao: /acorde[oã]|accordion|sanfona|gaita|bandone[óo]n|concertina|akkordeon/i },
];

function pelaEstrutura(parte, ehPdf) {
    if (parte.percussao || parte.claves.includes('percussion')) return { chave: 'bateria', nome: 'bateria', motivo: 'notas de percussão' };
    if (parte.claves.includes('TAB')) return { chave: 'violao', nome: 'violão', motivo: 'tablatura' };
    if (parte.pautas >= 2 || (parte.claves.includes('G') && parte.claves.includes('F'))) {
        return { chave: 'piano', nome: 'piano', motivo: 'duas pautas ligadas, com clave de sol e de fá' };
    }
    if (!ehPdf && parte.letra) return { chave: 'voz', nome: 'voz', motivo: 'melodia com letra' };
    if (parte.claves.includes('C')) return { chave: 'violino', nome: 'viola', motivo: 'clave de dó' };
    if (parte.claves.includes('F')) return { chave: 'baixo', nome: 'instrumento grave', motivo: 'uma pauta em clave de fá', exemplos: 'violoncelo, contrabaixo, fagote ou trombone' };
    return { chave: 'melodico', nome: 'instrumento melódico', motivo: 'uma pauta em clave de sol', exemplos: 'voz, flauta, violino, saxofone ou trompete' };
}

function instrumentoDaParte(parte, ehPdf) {
    if (!ehPdf) {
        const nomeEscrito = [parte.nome, parte.instrumento].filter(Boolean).join(' ');
        const achado = INSTRUMENTOS.find((i) => i.padrao.test(nomeEscrito));
        if (achado) return { chave: achado.chave, nome: achado.nome, motivo: `a parte se chama "${parte.nome ?? parte.instrumento}"` };
    }
    return pelaEstrutura(parte, ehPdf);
}

function identificarInstrumento(partes, ehPdf) {
    const tocadas = (partes ?? []).filter((p) => p.percussao || p.grave !== null);
    if (tocadas.length === 0) return null;

    const pautasDeVoz = tocadas.filter((p) => p.pautas === 1 && p.grave >= 40 && p.agudo <= 84);
    const pareceCoral = ehPdf && pautasDeVoz.length >= 3;
    const encontrados = tocadas.map((p) =>
        pareceCoral && pautasDeVoz.includes(p) ? { chave: 'voz', nome: 'voz', motivo: 'pautas na extensão da voz humana' } : instrumentoDaParte(p, ehPdf)
    );
    const principal = encontrados[0];
    const nomes = [...new Set(encontrados.map((i) => i.nome))];

    const vozes = encontrados.filter((i) => i.chave === 'voz').length;
    if (vozes >= 2) {
        const outros = nomes.filter((n) => n !== 'voz');
        return {
            chave: 'voz',
            nome: outros.length ? `coral e ${outros.join(' e ')}` : 'coral',
            motivo: outros.length ? `${vozes} vozes com ${outros.join(', ')}` : `${vozes} vozes`,
            partes: nomes,
        };
    }
    if (nomes.length > 1) {
        const nome = nomes.length <= 3 ? nomes.join(' e ') : `${principal.nome} e outros`;
        return { ...principal, nome, motivo: `${encontrados.length} partes na partitura`, partes: nomes };
    }
    return { ...principal, partes: nomes };
}

module.exports = { identificarInstrumento };
