const { identificarCompositor, PERIODOS } = require('./compositores');

const CABECALHOS = { 'user-agent': 'clavier/1.0 (https://clavier.com.br)' };
const cache = new Map();

function consertarAcentos(texto) {
    if (!texto || !/[ÃÂ][\u0080-¿]/.test(texto)) return texto;
    const consertado = Buffer.from(texto, 'latin1').toString('utf8');
    return consertado.includes('�') ? texto : consertado;
}

function limparNomeDoArquivo(nome) {
    return consertarAcentos(nome ?? '')
        .replace(/\.(musicxml|xml|mxl|pdf)$/i, '')
        .replace(/\b(imslp|pmlp)\d+\b/gi, ' ')
        .replace(/[-_]+/g, ' ')
        .replace(/\bop\.?\s*(\d+)/gi, 'op. $1')
        .replace(/\bno\.?\s*(\d+)/gi, 'no. $1')
        .replace(/\s+/g, ' ')
        .trim();
}

function semOCompositor(texto, nome) {
    if (!nome) return texto;
    const partes = nome.toLowerCase().split(/\s+/);
    const limpo = texto
        .split(' ')
        .filter((palavra) => !partes.includes(palavra.toLowerCase()))
        .join(' ')
        .trim();
    return limpo || texto;
}

async function pedir(url) {
    const resposta = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(6000) });
    if (!resposta.ok) throw new Error(`wikimedia respondeu ${resposta.status}`);
    return resposta.json();
}

function valores(entidade, propriedade) {
    return (entidade?.claims?.[propriedade] ?? []).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);
}

function ano(entidade, ...propriedades) {
    for (const propriedade of propriedades) {
        const tempo = valores(entidade, propriedade)[0]?.time;
        if (tempo) return Number(tempo.slice(1, 5));
    }
    return null;
}

function rotulo(entidade) {
    return entidade?.labels?.pt?.value ?? entidade?.labels?.['pt-br']?.value ?? entidade?.labels?.en?.value ?? null;
}

async function entidades(ids) {
    if (ids.length === 0) return {};
    const resposta = await pedir(
        `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims|labels|sitelinks&languages=pt|pt-br|en|fr|de&ids=${ids.join('|')}`
    );
    return resposta.entities ?? {};
}

async function pesquisar(idioma, termo, limite = 5) {
    const resposta = await pedir(
        `https://${idioma}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&generator=search&gsrlimit=${limite}&gsrsearch=${encodeURIComponent(termo)}&prop=pageprops|extracts|info&inprop=url&ppprop=wikibase_item&exintro=1&explaintext=1&exlimit=${limite}`
    );
    return Object.values(resposta.query?.pages ?? {}).sort((a, b) => a.index - b.index);
}

async function resumoEmPortugues(entidade) {
    const titulo = entidade?.sitelinks?.ptwiki?.title;
    if (!titulo) return { texto: null, link: null };
    const resumo = await pedir(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, '_'))}`);
    return { texto: resumo.extract ?? null, link: resumo.content_urls?.desktop?.page ?? null };
}

function periodoPorNascimento(nascimento) {
    if (!nascimento) return null;
    if (nascimento < 1690) return 'barroco';
    if (nascimento < 1765) return 'classico';
    if (nascimento < 1855) return 'romantico';
    return 'moderno';
}

async function fichaDoCompositor(id) {
    const entidade = (await entidades([id]))[id];
    if (!entidade) return null;
    const nome = rotulo(entidade);
    const nascimento = ano(entidade, 'P569');
    const conhecido = identificarCompositor(nome);
    const periodo = conhecido?.periodo ?? periodoPorNascimento(nascimento);
    const foto = valores(entidade, 'P18')[0];
    const resumo = await resumoEmPortugues(entidade).catch(() => ({ texto: null, link: null }));

    return {
        nome: conhecido?.periodo ? conhecido.nome : nome,
        nascimento,
        falecimento: ano(entidade, 'P570'),
        foto: foto ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(foto)}?width=480` : null,
        periodo,
        periodoNome: PERIODOS[periodo] ?? null,
        resumo: resumo.texto,
        link: resumo.link,
    };
}

function palavras(texto) {
    return new Set(
        (texto ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((p) => p.length >= 3 || /\d/.test(p))
    );
}

function combina(entidade, pagina, titulo) {
    const buscadas = palavras(titulo);
    if (buscadas.size === 0) return false;
    const nomes = [pagina.title, ...Object.values(entidade.labels ?? {}).map((l) => l.value), ...valores(entidade, 'P1476').map((v) => v.text)];
    const achadas = palavras(nomes.join(' '));
    return [...buscadas].some((p) => achadas.has(p));
}

async function acharObra(termo, titulo) {
    for (const idioma of ['pt', 'en']) {
        const paginas = await pesquisar(idioma, termo);
        const ids = paginas.map((p) => p.pageprops?.wikibase_item).filter(Boolean);
        const achadas = await entidades(ids);
        const pagina = paginas.find((p) => {
            const entidade = achadas[p.pageprops?.wikibase_item];
            return valores(entidade, 'P86').length > 0 && combina(entidade, p, titulo);
        });
        if (pagina) return { pagina, idioma, entidade: achadas[pagina.pageprops.wikibase_item] };
    }
    return null;
}

async function acharCompositor(nome) {
    const paginas = await pesquisar('pt', `${nome} compositor`, 3);
    const ids = paginas.map((p) => p.pageprops?.wikibase_item).filter(Boolean);
    const achadas = await entidades(ids);
    return ids.find((id) => valores(achadas[id], 'P569').length > 0) ?? null;
}

function tituloOriginal(entidade, pagina) {
    const proprio = valores(entidade, 'P1476')[0]?.text;
    if (proprio) return proprio;
    return entidade.labels?.fr?.value ?? entidade.labels?.de?.value ?? entidade.labels?.en?.value ?? pagina.title;
}

async function montarObra({ titulo, compositor, arquivo }) {
    const nomeLimpo = limparNomeDoArquivo(titulo ?? arquivo);
    const conhecido = identificarCompositor(compositor ?? nomeLimpo);
    const conhecidoDeVerdade = conhecido?.periodo ? conhecido : null;
    const nomeDoAutor = compositor ?? conhecidoDeVerdade?.nome;
    const tituloBuscado = semOCompositor(nomeLimpo, nomeDoAutor);
    const termo = [nomeDoAutor, tituloBuscado].filter(Boolean).join(' ').trim();
    if (!termo) return null;

    const achada = await acharObra(termo, tituloBuscado);
    if (achada) {
        const { pagina, idioma, entidade } = achada;
        const autor = await fichaDoCompositor(valores(entidade, 'P86')[0].id);
        const resumo = idioma === 'pt' ? { texto: pagina.extract, link: pagina.fullurl } : await resumoEmPortugues(entidade).catch(() => ({}));
        return {
            titulo: tituloOriginal(entidade, pagina),
            ano: ano(entidade, 'P571', 'P577', 'P1191'),
            historia: resumo.texto || null,
            link: resumo.link ?? null,
            compositor: autor,
        };
    }

    const idCompositor = nomeDoAutor ? await acharCompositor(nomeDoAutor) : null;
    return {
        titulo: tituloBuscado,
        ano: null,
        historia: null,
        link: null,
        compositor: idCompositor ? await fichaDoCompositor(idCompositor) : null,
    };
}

async function identificarObra(pistas) {
    const chave = JSON.stringify(pistas);
    if (!cache.has(chave)) {
        const obra = await montarObra(pistas);
        if (!obra) return null;
        cache.set(chave, obra);
    }
    return cache.get(chave);
}

module.exports = { identificarObra, consertarAcentos, limparNomeDoArquivo };
