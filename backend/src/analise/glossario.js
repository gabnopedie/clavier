const SIMBOLOS = {
    ligaduras: ['ligadura de expressão', 'a linha curva sobre notas diferentes: toque-as unidas, sem separar o som (legato).'],
    prolongamentos: ['ligadura de prolongamento', 'liga duas notas iguais: toque só a primeira e segure o som pela duração das duas.'],
    pontos: ['ponto de aumento', 'o ponto ao lado da nota aumenta metade do valor dela: uma semínima pontuada vale um tempo e meio.'],
    staccatos: ['staccato', 'o ponto em cima ou embaixo da nota: toque curto e destacado, soltando a tecla logo.'],
    tenutos: ['tenuto', 'o tracinho sobre a nota: segure a nota por todo o seu valor, com um leve peso.'],
    acentos: ['acento', 'o sinal > sobre a nota: toque essa nota mais forte que as vizinhas.'],
    fermatas: ['fermata', 'o "olho" sobre a nota: segure a nota (ou a pausa) além do valor, à vontade do intérprete.'],
    arpejos: ['arpejo', 'a linha ondulada ao lado do acorde: toque as notas do acorde uma após a outra, de baixo para cima.'],
    quialteras: ['quiálteras', 'grupos com um número em cima (como o 3 da tercina): cabem mais notas no mesmo tempo, divididas por igual.'],
    trinados: ['trinado', 'o sinal tr: alterne rapidamente a nota escrita com a nota de cima.'],
    mordentes: ['mordente', 'enfeite rápido: a nota escrita, a vizinha e a nota escrita de novo, bem depressa.'],
    grupetos: ['grupeto', 'enfeite em forma de s deitado: gira em volta da nota (a de cima, a nota, a de baixo, a nota).'],
    pedais: ['pedal', 'o sinal ped. (e o asterisco ou a linha que o fecha): pise o pedal direito para o som continuar soando.'],
    crescendos: ['crescendo', 'o sinal < (o "garfo" que abre): aumente o volume aos poucos.'],
    diminuendos: ['diminuendo', 'o sinal > comprido (o "garfo" que fecha): diminua o volume aos poucos.'],
    ritornelos: ['ritornelo', 'as barras com dois pontos: volte ao ritornelo anterior (ou ao começo) e repita o trecho.'],
    casas: ['casa 1 e casa 2', 'na primeira vez toque a casa 1; na repetição, pule para a casa 2.'],
    segnos: ['segno', 'o sinal 𝄋: marca o ponto para onde se volta no "dal segno".'],
    codas: ['coda', 'o sinal 𝄌: trecho final da peça, para onde se salta no "al coda".'],
};

const DINAMICAS = {
    ppp: ['pianississimo', 'o mais suave possível.'],
    pp: ['pianissimo', 'muito suave.'],
    p: ['piano', 'suave.'],
    mp: ['mezzo piano', 'meio suave.'],
    mf: ['mezzo forte', 'meio forte.'],
    f: ['forte', 'forte.'],
    ff: ['fortissimo', 'muito forte.'],
    fff: ['fortississimo', 'o mais forte possível.'],
    sf: ['sforzando', 'um ataque forte e súbito só naquela nota.'],
    sfz: ['sforzando', 'um ataque forte e súbito só naquela nota.'],
    fp: ['fortepiano', 'ataque forte e logo em seguida suave.'],
    rf: ['rinforzando', 'reforço súbito do som.'],
};

const TERMOS = [
    ['andamento', 'grave', /\bgrave\b/, 'muito lento e solene.'],
    ['andamento', 'largo', /\blargo\b/, 'lento e amplo.'],
    ['andamento', 'lento', /\blento\b/, 'devagar.'],
    ['andamento', 'adagio', /\badagio\b/, 'devagar, com calma.'],
    ['andamento', 'andante', /\bandante\b/, 'no passo de quem caminha, tranquilo.'],
    ['andamento', 'andantino', /\bandantino\b/, 'um pouco mais movido que o andante.'],
    ['andamento', 'moderato', /\bmoderato\b/, 'moderado, nem lento nem rápido.'],
    ['andamento', 'allegretto', /\ballegretto\b/, 'um pouco rápido, alegre e leve.'],
    ['andamento', 'allegro', /\ballegro\b/, 'rápido e alegre.'],
    ['andamento', 'vivace', /\bvivace\b/, 'vivo, rápido e com energia.'],
    ['andamento', 'presto', /\bpresto\b/, 'muito rápido.'],
    ['andamento', 'a tempo', /\ba tempo\b/, 'volte ao andamento de antes.'],
    ['andamento', 'tempo i', /\btempo i\b|\btempo primo\b/, 'volte ao andamento do começo.'],
    ['andamento', 'ritardando', /\brit(ard|\.|\b)/, 'vá ficando mais lento aos poucos.'],
    ['andamento', 'rallentando', /\brall/, 'vá ficando mais lento aos poucos.'],
    ['andamento', 'accelerando', /\baccel/, 'vá acelerando aos poucos.'],
    ['andamento', 'rubato', /\brubato\b/, 'liberdade no tempo: estica aqui, recupera ali, sem perder o pulso.'],
    ['caráter', 'dolce', /\bdolce\b/, 'doce, com suavidade.'],
    ['caráter', 'cantabile', /\bcantabile\b|\bcantando\b/, 'cantado: faça a melodia soar como uma voz.'],
    ['caráter', 'espressivo', /\bespress/, 'com expressão e sentimento.'],
    ['caráter', 'legato', /\blegato\b/, 'ligado, sem separar as notas.'],
    ['caráter', 'leggiero', /\bleggier/, 'leve.'],
    ['caráter', 'maestoso', /\bmaestoso\b/, 'majestoso, com grandeza.'],
    ['caráter', 'grazioso', /\bgrazioso\b/, 'gracioso, elegante.'],
    ['caráter', 'tranquillo', /\btranquill/, 'tranquilo.'],
    ['caráter', 'agitato', /\bagitato\b/, 'agitado, inquieto.'],
    ['caráter', 'animato', /\banimato\b/, 'animado.'],
    ['caráter', 'scherzando', /\bscherz/, 'brincalhão, com humor.'],
    ['caráter', 'sostenuto', /\bsostenuto\b/, 'sustentado, segurando bem o som.'],
    ['caráter', 'marcato', /\bmarcato\b/, 'marcado, cada nota bem clara.'],
    ['dinâmica', 'crescendo', /\bcresc/, 'aumente o volume aos poucos.'],
    ['dinâmica', 'diminuendo', /\bdim(\.|\b|inuendo)/, 'diminua o volume aos poucos.'],
    ['dinâmica', 'decrescendo', /\bdecresc/, 'diminua o volume aos poucos.'],
    ['dinâmica', 'morendo', /\bmorendo\b|\bsmorz/, 'morrendo: o som vai sumindo.'],
    ['dinâmica', 'subito', /\bsub(ito|\.)/, 'de repente.'],
    ['modificador', 'poco a poco', /\bpoco a poco\b/, 'pouco a pouco.'],
    ['modificador', 'molto', /\bmolto\b/, 'muito.'],
    ['modificador', 'più', /\bpi[uù]\b/, 'mais.'],
    ['modificador', 'meno', /\bmeno\b/, 'menos.'],
    ['modificador', 'sempre', /\bsempre\b/, 'sempre, o tempo todo.'],
    ['estrutura', 'da capo', /\bd\.\s?c\.|\bda capo\b/, 'volte ao começo da peça.'],
    ['estrutura', 'dal segno', /\bd\.\s?s\.|\bdal segno\b/, 'volte ao sinal 𝄋 (segno).'],
    ['estrutura', 'fine', /\bfine\b/, 'fim: onde a peça termina depois de um da capo ou dal segno.'],
    ['estrutura', 'coda', /\bcoda\b/, 'trecho final, para onde se salta no "al coda".'],
    ['estrutura', 'ritornello', /\britornell/, 'repetição de um trecho.'],
];

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function montarGlossario({ palavras, simbolos, dinamicas, andamento }) {
    const itens = [];

    for (const [chave, vezes] of Object.entries(simbolos ?? {}).sort((a, b) => b[1] - a[1])) {
        if (SIMBOLOS[chave]) itens.push({ tipo: 'símbolo', chave, termo: SIMBOLOS[chave][0], significado: SIMBOLOS[chave][1], vezes });
    }

    for (const sinal of Object.keys(DINAMICAS)) {
        const vezes = dinamicas?.[sinal];
        if (vezes) itens.push({ tipo: 'dinâmica', chave: 'dinamica', sinal, termo: `${sinal} · ${DINAMICAS[sinal][0]}`, significado: DINAMICAS[sinal][1], vezes });
    }

    const textos = [...(palavras ?? []), andamento?.indicacao].filter(Boolean).map(normalizar);
    for (const [tipo, termo, padrao, significado] of TERMOS) {
        const jaTem = itens.some((item) => item.termo === termo);
        if (!jaTem && textos.some((t) => padrao.test(t))) itens.push({ tipo, chave: 'palavra', termo, significado });
    }

    return itens;
}

module.exports = { montarGlossario };
