const { identificarCompositor, PERIODOS } = require('./compositores');
const { donoDoCatalogo, soGenerico, palavraGenerica } = require('./catalogo');
const { acharNaLista, autorNoTexto, mesmoNome } = require('./autores');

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
        .replace(/\s/.test((nome ?? '').trim()) ? /_+|\s+-+\s+/g : /[-_]+/g, ' ')
        .replace(/\bop\.?\s*(\d+)/gi, 'op. $1')
        .replace(/\bno\.?\s*(\d+)/gi, 'no. $1')
        .replace(/\s+/g, ' ')
        .trim();
}

function semOCompositor(texto, nome) {
    if (!nome) return texto;
    const partes = nome.toLowerCase().split(/\s+/).filter((p) => p.length > 3);
    const limpo = texto
        .split(' ')
        .filter((palavra) => !partes.includes(palavra.toLowerCase()))
        .join(' ')
        .trim();
    return limpo || texto;
}

async function pedir(url, tentarDeNovo = true) {
    const resposta = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(6000) });
    if (resposta.status === 429 && tentarDeNovo) {
        const espera = Math.min(Number(resposta.headers.get('retry-after')) || 2, 5);
        await new Promise((resolve) => setTimeout(resolve, espera * 1000));
        return pedir(url, false);
    }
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
    return rotulos.pt?.value ?? rotulos['pt-br']?.value ?? rotulos.en?.value ?? rotulos.mul?.value ?? Object.values(rotulos)[0]?.value ?? null;
}

async function entidades(ids) {
    if (ids.length === 0) return {};
    const resposta = await pedir(
        `https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims|labels|aliases|sitelinks&languages=pt|pt-br|en|mul|fr|de|it|es|ru|ja|zh|ko&ids=${ids.join('|')}`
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
    if (nascimento < 1960) return 'moderno';
    return 'contemporaneo';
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

function numeros(texto) {
    return normalizar(texto).match(/\d+/g) ?? [];
}

const NUMERO_DE_CATALOGO = /\b(?:op|opus|bwv|anh|kv?|d|hob|woo|rv|hwv|n[ro]?)\b[.\sº°]*(?:[ivxl]+[:/])?\d+/g;

function numeroNaoImpresso(entidade, extra, impresso) {
    const lidos = numeros(impresso);
    const nomes = [extra, ...Object.values(entidade?.labels ?? {}).map((l) => l.value)].filter(Boolean);
    return nomes.every((nome) => (normalizar(nome).match(NUMERO_DE_CATALOGO) ?? []).some((trecho) => !numeros(trecho).every((n) => lidos.includes(n))));
}

function outraNumeracao(entidade, extra, titulo, texto) {
    const impresso = `${titulo} ${texto}`;
    if (numeroNaoImpresso(entidade, extra, impresso)) return true;
    const lidos = numeros(impresso);
    const nomes = [extra, ...['pt', 'en', 'fr', 'de', 'it', 'es'].map((i) => entidade?.labels?.[i]?.value)].filter(Boolean);
    return soGenerico(titulo) && nomes.every((nome) => !numeros(nome).every((n) => lidos.includes(n)));
}

function temNomeProprioAMais(entidade, extra, titulo) {
    const doTitulo = palavras(titulo);
    const nomes = [extra, ...Object.values(entidade?.labels ?? {}).map((l) => l.value)].filter(Boolean);
    return nomes.every((nome) => palavras(nome).some((p) => !/\d/.test(p) && !palavraGenerica(p) && !doTitulo.includes(p)));
}

function combina(entidade, extra, titulo) {
    const buscadas = palavras(titulo).filter((p) => !/\d/.test(p));
    if (buscadas.length === 0) return false;
    if (soGenerico(titulo) && !/\d/.test(titulo) && temNomeProprioAMais(entidade, extra, titulo)) return false;
    if (soGenerico(titulo) && !/\d|\b(in|em|en) \p{L}/iu.test(titulo)) return false;
    const nomes = nomesDe(entidade, extra);
    const achadas = new Set(palavras(nomes));
    const numerosDoNome = numeros(nomes);
    if (!numeros(titulo).every((n) => numerosDoNome.includes(n))) return false;
    const batem = buscadas.filter((p) => achadas.has(p) || (SEM_ESPACOS.test(p) && nomes.includes(p)));
    return batem.length / buscadas.length >= 0.6;
}

function mesmoTitulo(entidade, extra, titulo) {
    const buscadas = palavras(titulo);
    if (soGenerico(titulo)) return false;
    const nomes = [extra, ...Object.values(entidade?.labels ?? {}).map((l) => l.value), ...valores(entidade, 'P1476').map((v) => v.text)];
    return nomes.some((nome) => {
        const doNome = palavras(nome);
        return doNome.length === buscadas.length && buscadas.every((p) => doNome.includes(p));
    });
}

async function pesquisarWikidata(termo, limite = 7) {
    const resposta = await pedir(
        `https://www.wikidata.org/w/api.php?action=query&format=json&list=search&srnamespace=0&srlimit=${limite}&srsearch=${encodeURIComponent(termo)}`
    );
    const ids = (resposta.query?.search ?? []).map((r) => r.title);
    const achadas = await entidades(ids);
    return ids.map((id) => achadas[id]).filter(Boolean);
}

function autoresDa(entidade) {
    return valores(entidade, 'P86').map((v) => v.id);
}

function escolherObra(todas, { titulo, texto, idAutor }) {
    const opcoes = todas.filter((o) => o.entidade && !outraNumeracao(o.entidade, o.nome, titulo, texto));
    if (idAutor) return opcoes.find((o) => autoresDa(o.entidade).includes(idAutor) && combina(o.entidade, o.nome, titulo))?.entidade ?? null;
    const iguais = opcoes.filter((o) => autoresDa(o.entidade).length > 0 && mesmoTitulo(o.entidade, o.nome, titulo));
    const autores = new Set(iguais.map((o) => autoresDa(o.entidade)[0]));
    return autores.size === 1 ? iguais[0].entidade : null;
}

async function acharObra(termos, pistas) {
    for (const idioma of ['pt', 'en']) {
        const paginas = await pesquisar(idioma, termos[0]);
        const ids = paginas.map((p) => p.pageprops?.wikibase_item).filter(Boolean);
        const achadas = await entidades(ids);
        const opcoes = paginas.map((p) => ({ entidade: achadas[p.pageprops?.wikibase_item], nome: p.title }));
        const entidade = escolherObra(opcoes, pistas);
        if (entidade) return { pagina: paginas.find((p) => p.pageprops?.wikibase_item === entidade.id), idioma, entidade };
    }
    for (const termo of termos) {
        const opcoes = (await pesquisarWikidata(termo)).map((e) => ({ entidade: e, nome: null }));
        const entidade = escolherObra(opcoes, pistas);
        if (entidade) return { pagina: { title: rotulo(entidade) }, idioma: null, entidade };
    }
    return null;
}

async function acharObraDoAutor({ titulo, texto, idAutor }) {
    const nucleo = titulo.replace(/\(.*?\)/g, ' ').trim() || titulo;
    const obras = await pesquisarWikidata(`${nucleo} haswbstatement:P86=${idAutor}|P175=${idAutor}|P676=${idAutor}`, 10);
    return obras.find((e) => combina(e, null, titulo) && !outraNumeracao(e, null, titulo, texto)) ?? null;
}

function ehPessoa(entidade) {
    return valores(entidade, 'P31').some((v) => v.id === 'Q5');
}

function nomesDaPessoa(entidade) {
    const apelidos = Object.values(entidade.aliases ?? {}).flat();
    return [...Object.values(entidade.labels ?? {}), ...apelidos].map((n) => n.value);
}

async function acharCompositor(nome) {
    const daLista = acharNaLista(nome) ?? acharNaLista(identificarCompositor(nome).nome);
    if (daLista) return daLista;
    const pessoas = (await pesquisarWikidata(nome)).filter((e) => ehPessoa(e) && nomesDaPessoa(e).some((n) => mesmoNome(nome, n)));
    const musico = pessoas.find((e) => valores(e, 'P106').some((v) => OFICIOS.has(v.id)));
    return musico ? { id: musico.id, nome: rotulo(musico) } : null;
}

function tituloOriginal(entidade, pagina) {
    const proprio = valores(entidade, 'P1476')[0]?.text;
    if (proprio) return proprio;
    return entidade.labels?.fr?.value ?? entidade.labels?.de?.value ?? entidade.labels?.en?.value ?? pagina.title;
}

function melhorTitulo(impresso, daObra) {
    if (!impresso || !/\p{L}/u.test(impresso)) return daObra;
    const doImpresso = new Set(palavras(impresso));
    const completas = palavras(daObra);
    const cobre = [...doImpresso].every((p) => completas.includes(p));
    return cobre && new Set(completas).size > doImpresso.size ? daObra : impresso.trim();
}

function nomeDoAutor(lido, titulo, arquivo) {
    if (acharNaLista(lido)) return lido;
    const separado = (titulo ?? '').split(/\s+[-–—|]\s+|[()]/).find((parte) => acharNaLista(parte));
    const nomeDoArquivo = limparNomeDoArquivo(arquivo);
    return separado?.trim() ?? donoDoCatalogo(titulo) ?? autorNoTexto(nomeDoArquivo) ?? donoDoCatalogo(nomeDoArquivo) ?? lido;
}

async function fichaDoAutor(autor) {
    const ficha = await fichaDoCompositor(autor.id).catch(() => null);
    if (ficha) return ficha;
    const conhecido = identificarCompositor(autor.nome);
    return { nome: conhecido.nome, periodo: conhecido.periodo, periodoNome: conhecido.periodoNome, incompleta: true };
}

async function procurarObra(titulo, texto, autor) {
    const termos = [...new Set([[autor?.nome, titulo].filter(Boolean).join(' '), titulo])];
    const pistas = { titulo, texto, idAutor: autor?.id };
    const achada = await acharObra(termos, pistas);
    if (achada || !autor) return achada;
    const entidade = await acharObraDoAutor(pistas);
    return entidade ? { entidade, pagina: { title: rotulo(entidade) }, idioma: null } : null;
}

async function montarObra({ titulo, compositor, arquivo, texto = '' }) {
    const nomeLimpo = limparNomeDoArquivo(titulo ?? arquivo);
    const nome = nomeDoAutor(compositor, titulo, arquivo);
    const tituloBuscado = semOCompositor(nomeLimpo, nome);
    if (!/\p{L}/u.test(tituloBuscado)) return null;

    const autor = nome ? await acharCompositor(nome) : null;
    const semObra = {
        titulo: tituloBuscado,
        ano: null,
        historia: null,
        link: null,
        compositor: autor ? await fichaDoAutor(autor) : null,
    };
    if (nome && !autor) return semObra;

    const achada = await procurarObra(tituloBuscado, texto, autor).catch((erro) => {
        if (autor) return null;
        throw erro;
    });
    if (!achada) return semObra;

    const { entidade, pagina } = achada;
    const resumo = achada.idioma === 'pt' && pagina.extract ? { texto: pagina.extract, link: pagina.fullurl } : await resumoDaWikipedia(entidade).catch(() => ({}));
    return {
        titulo: melhorTitulo(titulo, tituloOriginal(entidade, pagina)),
        ano: ano(entidade, 'P571', 'P577', 'P1191'),
        historia: resumo.texto || null,
        link: resumo.link ?? null,
        compositor: semObra.compositor ?? (await fichaDoCompositor(autoresDa(entidade)[0])),
        aConfirmar: !autor,
    };
}

async function identificarObra(pistas) {
    const chave = JSON.stringify(pistas);
    if (!cache.has(chave)) {
        const obra = await montarObra(pistas);
        if (!obra) return null;
        if (!obra.compositor?.incompleta) cache.set(chave, obra);
    }
    return cache.get(chave);
}

module.exports = { identificarObra, consertarAcentos, limparNomeDoArquivo };
