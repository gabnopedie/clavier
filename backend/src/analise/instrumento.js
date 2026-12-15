const INSTRUMENTOS = [
    { chave: 'bateria', nome: 'bateria', padrao: /bateria|drum|percuss|caixa|pandeiro|timbal/i },
    { chave: 'piano', nome: 'piano', padrao: /piano|klavier|pianoforte|teclado|keyboard|cravo|harpsichord/i },
    { chave: 'orgao', nome: 'órgão', padrao: /[óo]rg[ãa]o|organ/i },
    { chave: 'violao', nome: 'violão', padrao: /viol[ãa]o|guitar|guitarra|chitarra|cavaquinho|ukulele/i },
    { chave: 'violoncelo', nome: 'violoncelo', padrao: /violoncel|cello/i },
    { chave: 'baixo', nome: 'contrabaixo', padrao: /contrabaixo|double bass|bass guitar|electric bass|acoustic bass|fretless|baixo el[ée]trico|kontrabass/i },
    { chave: 'violino', nome: 'violino', padrao: /violin|violino|viola|rabeca/i },
    { chave: 'flauta', nome: 'flauta', padrao: /flaut|flute|piccolo|flauto|recorder|clarinet|ob[oó]/i },
    { chave: 'saxofone', nome: 'saxofone', padrao: /sax/i },
    { chave: 'trompete', nome: 'trompete', padrao: /trompete|trumpet|trombone|tuba|trompa|horn|cornet|flugel/i },
    { chave: 'voz', nome: 'voz', padrao: /\bvoz\b|vozes|voice|vocal|canto|soprano|contralto|\balto\b|tenor|bar[íi]tono|\bbass\b|\bbaixo\b|coro|choir|coral|satb/i },
    { chave: 'acordeom', nome: 'acordeom', padrao: /acorde[oã]|accordion|sanfona|gaita/i },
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
