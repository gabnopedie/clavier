const CABECALHOS = { 'user-agent': 'clavier/1.0 (https://clavier.com.br)' };

const COLETANEAS = [
    { padrao: /harpa\s+crist[ãa]/i, nome: 'Harpa Cristã', pagina: 'Harpa Cristã' },
    { padrao: /cantor\s+crist[ãa]o/i, nome: 'Cantor Cristão', resumo: 'O Cantor Cristão é o hinário tradicional das igrejas batistas no Brasil. Sua primeira edição saiu em 1891, organizada pelo missionário Salomão Ginsburg, e reúne hinos traduzidos e compostos em português.' },
    { padrao: /hinos\s+e\s+c[âa]nticos/i, nome: 'Hinos e Cânticos', pagina: 'Hinos e Cânticos' },
    { padrao: /hin[áa]rio\s*(n[º°o.]?\s*)?5\b|louvores\s+e\s+s[úu]plicas|congrega[çc][ãa]o\s+crist[ãa]/i, nome: 'Hinos de Louvores e Súplicas a Deus', pagina: 'Hinário 5' },
    { padrao: /salmos\s+e\s+hinos/i, nome: 'Salmos e Hinos', resumo: 'Salmos e Hinos foi o primeiro hinário protestante em português publicado no Brasil, em 1861, organizado pelo casal de missionários Robert e Sarah Kalley.' },
    { padrao: /novo\s+c[âa]ntico/i, nome: 'Novo Cântico', resumo: 'O Novo Cântico é o hinário oficial da Igreja Presbiteriana do Brasil, com hinos tradicionais e salmos cantados nas celebrações.' },
    { padrao: /hin[áa]rio\s+adventista/i, nome: 'Hinário Adventista do Sétimo Dia', resumo: 'O Hinário Adventista do Sétimo Dia reúne os hinos cantados nas igrejas adventistas de língua portuguesa, com melodias clássicas e cânticos brasileiros.' },
];

function acharColetanea(textos) {
    const texto = textos.filter(Boolean).join(' ');
    const coletanea = COLETANEAS.find((c) => c.padrao.test(texto));
    if (!coletanea) return null;
    const depois = texto.slice(texto.search(coletanea.padrao));
    const numero = depois.match(/(?:n[º°o.]?|hino|#|[-–—:])\s*(\d{1,4})\b/i)?.[1] ?? null;
    return { ...coletanea, numero: numero ? Number(numero) : null };
}

function ehColetanea(texto) {
    return COLETANEAS.some((c) => c.padrao.test(texto ?? ''));
}

async function fichaDaColetanea(coletanea) {
    const ficha = { nome: coletanea.nome, numero: coletanea.numero, historia: coletanea.resumo ?? null, link: null };
    if (!coletanea.pagina) return ficha;
    try {
        const endereco = `https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(coletanea.pagina.replace(/ /g, '_'))}`;
        const resposta = await fetch(endereco, { headers: CABECALHOS, signal: AbortSignal.timeout(6000) });
        const resumo = resposta.ok ? await resposta.json() : {};
        return { ...ficha, historia: resumo.extract ?? ficha.historia, link: resumo.content_urls?.desktop?.page ?? null };
    } catch {
        return ficha;
    }
}

module.exports = { acharColetanea, ehColetanea, fichaDaColetanea };
