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
    const rotulos = entidade?.labels ?? {};
    return rotulos.pt?.value ?? rotulos['pt-br']?.value ?? rotulos.en?.value ?? Object.values(rotulos)[0]?.value ?? null;
}

async function entidades(ids) {
    if (ids.length === 0) return {};
    const resposta = await pedir(
        `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims|labels|sitelinks&languages=pt|pt-br|en|fr|de|it|es|ru|ja|zh|ko&ids=${ids.join('|')}`
    );
    return resposta.entities ?? {};
}

async function pesquisar(idioma, termo, limite = 5) {
    const resposta = await pedir(
        `https://${idioma}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&generator=search&gsrlimit=${limite}&gsrsearch=${encodeURIComponent(termo)}&prop=pageprops|extracts|info&inprop=url&ppprop=wikibase_item&exintro=1&explaintext=1&exlimit=${limite}`
    );
    return Object.values(resposta.query?.pages ?? {}).sort((a, b) => a.index - b.index);
}

async function resumoDaWikipedia(entidade) {
    for (const idioma of ['pt', 'en']) {
        const titulo = entidade?.sitelinks?.[`${idioma}wiki`]?.title;
        if (!titulo) continue;
        const resumo = await pedir(`https://${idioma}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, '_'))}`);
        if (resumo.extract) return { texto: resumo.extract, link: resumo.content_urls?.desktop?.page ?? null };
    }
    return { texto: null, link: null };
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
    const resumo = await resumoDaWikipedia(entidade).catch(() => ({ texto: null, link: null }));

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

const VAZIAS = new Set(['the', 'and', 'for', 'von', 'der', 'die', 'das', 'une', 'pour', 'les', 'des', 'del', 'por', 'com', 'para', 'from']);
const OFICIOS = new Set(['Q36834', 'Q639669', 'Q486748', 'Q1415090', 'Q753110', 'Q158852', 'Q855091', 'Q177220', 'Q488205', 'Q1259917']);
const SEM_ESPACOS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function palavras(texto) {
    return normalizar(texto)
        .split(/[^\p{L}\p{N}]+/u)
        .filter((p) => !VAZIAS.has(p) && (p.length >= 3 || /\d/.test(p) || (SEM_ESPACOS.test(p) && p.length >= 2)));
}

function nomesDe(entidade, extra) {
    return normalizar([extra, ...Object.values(entidade?.labels ?? {}).map((l) => l.value), ...valores(entidade, 'P1476').map((v) => v.text)].join(' '));
}

function combina(entidade, extra, titulo) {
    const buscadas = palavras(titulo);
    if (buscadas.length === 0) return false;
    const nomes = nomesDe(entidade, extra);
    const achadas = new Set(palavras(nomes));
    return buscadas.some((p) => achadas.has(p) || (SEM_ESPACOS.test(p) && nomes.includes(p)));
}

async function pesquisarWikidata(termo, limite = 7) {
    const resposta = await pedir(
        `https://www.wikidata.org/w/api.php?action=query&format=json&list=search&srnamespace=0&srlimit=${limite}&srsearch=${encodeURIComponent(termo)}`
    );
    const ids = (resposta.query?.search ?? []).map((r) => r.title);
    const achadas = await entidades(ids);
    return ids.map((id) => achadas[id]).filter(Boolean);
}

async function acharObra(termos, titulo) {
    for (const idioma of ['pt', 'en']) {
        const paginas = await pesquisar(idioma, termos[0]);
        const ids = paginas.map((p) => p.pageprops?.wikibase_item).filter(Boolean);
        const achadas = await entidades(ids);
        const pagina = paginas.find((p) => {
            const entidade = achadas[p.pageprops?.wikibase_item];
            return valores(entidade, 'P86').length > 0 && combina(entidade, p.title, titulo);
        });
        if (pagina) return { pagina, idioma, entidade: achadas[pagina.pageprops.wikibase_item] };
    }
    for (const termo of termos) {
        const entidade = (await pesquisarWikidata(termo)).find((e) => valores(e, 'P86').length > 0 && combina(e, null, titulo));
        if (entidade) return { pagina: { title: rotulo(entidade) }, idioma: null, entidade };
    }
    return null;
}

function ehPessoa(entidade) {
    return valores(entidade, 'P31').some((v) => v.id === 'Q5');
}

async function acharCompositor(nome) {
    const pessoas = (await pesquisarWikidata(nome)).filter((e) => ehPessoa(e) && combina(e, null, nome));
    const musico = pessoas.find((e) => valores(e, 'P106').some((v) => OFICIOS.has(v.id)));
    return (musico ?? pessoas[0])?.id ?? null;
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
    if (!/\p{L}/u.test(termo)) return null;

    const termos = [...new Set([termo, tituloBuscado].filter((t) => /\p{L}/u.test(t)))];
    const achada = await acharObra(termos, tituloBuscado);
    if (achada) {
        const { pagina, idioma, entidade } = achada;
        const autor = await fichaDoCompositor(valores(entidade, 'P86')[0].id);
        const resumo = idioma === 'pt' && pagina.extract ? { texto: pagina.extract, link: pagina.fullurl } : await resumoDaWikipedia(entidade).catch(() => ({}));
        return {
            titulo: titulo && /\p{L}/u.test(titulo) ? titulo.trim() : tituloOriginal(entidade, pagina),
            ano: ano(entidade, 'P571', 'P577', 'P1191'),
            historia: resumo.texto || null,
            link: resumo.link ?? null,
            compositor: autor,
        };
    }

    const idCompositor = nomeDoAutor ? await acharCompositor(nomeDoAutor) : null;
    return {
        titulo: /\p{L}/u.test(tituloBuscado) ? tituloBuscado : null,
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
