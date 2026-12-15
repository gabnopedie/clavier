const GENEROS = [
    ['minueto', /minuet|menuet|minueto|menuett/, 'Minueto', 'dança francesa em compasso ternário, elegante e de passos pequenos, que nasceu na corte de luís xiv no século xvii. virou parte fixa das suítes barrocas e, depois, das sinfonias e sonatas do período clássico. por ser curto e regular, é uma das primeiras danças que o estudante de piano aprende.'],
    ['valsa', /\bvals|\bwaltz|\bvalse|\bwalzer/, 'Valsa', 'dança em compasso ternário que surgiu nos campos da áustria e do sul da alemanha e conquistou os salões de viena no século xix. o primeiro tempo forte e os outros dois leves dão o giro característico. chopin levou a valsa para o piano de concerto, e no brasil ela foi muito cultivada nas serestas.'],
    ['noturno', /noturn|nocturn|notturno/, 'Noturno_(música)', 'peça lírica, de clima noturno e sonhador: uma melodia cantada sobre um acompanhamento ondulante. o irlandês john field criou o gênero no início do século xix, e chopin o levou ao auge com seus 21 noturnos.'],
    ['sonatina', /sonatin/, 'Sonatina', 'uma sonata em tamanho menor e mais simples, geralmente com dois ou três movimentos curtos. clementi, kuhlau e diabelli escreveram muitas para o ensino, e por isso ela é a porta de entrada para a forma sonata.'],
    ['sonata', /\bsonat[ae]\b/, 'Sonata', 'obra instrumental em vários movimentos, que contrasta andamentos e caracteres. no período clássico ganhou a forma sonata: apresentação de temas, desenvolvimento e reexposição. haydn, mozart e beethoven fizeram dela o grande gênero do piano.'],
    ['preludio', /prelud|prelude|praeludium|preambul/, 'Prelúdio', 'peça que, no começo, servia para "aquecer" ou introduzir outra (como uma fuga). com bach ganhou força própria, e com chopin e debussy virou peça independente, curta, que explora uma única ideia ou atmosfera.'],
    ['estudo', /\bestudo|\betude|\bétude|\bstudy|\bstudie/, 'Estudo_(música)', 'peça feita para treinar uma dificuldade técnica específica: escalas, arpejos, oitavas, notas repetidas. czerny e burgmüller escreveram milhares para o ensino; chopin e liszt mostraram que um estudo também pode ser obra de arte.'],
    ['invencao', /\binven[cç]|\binvention/, 'Invenção_(música)', 'peça curta em duas ou três vozes que se imitam, como numa conversa. as 15 invenções de bach foram escritas para ensinar os filhos e alunos a tocar com as duas mãos independentes e a "cantar" no teclado.'],
    ['fuga', /\bfuga\b|\bfugue|\bfughetta/, 'Fuga', 'forma em que um tema (o sujeito) entra numa voz e é imitado pelas outras, uma de cada vez, entrelaçando-se. é o ponto alto do contraponto barroco, com bach como mestre maior.'],
    ['marcha', /\bmarch|\bmarcha/, 'Marcha_(música)', 'música de ritmo regular e marcado, em compasso binário ou quaternário, feita para acompanhar o passo de quem marcha. vem das bandas militares, mas virou também peça de concerto e, no brasil, a marchinha de carnaval.'],
    ['polonesa', /polonai|polones|polonez/, 'Polonesa', 'dança nacional da polônia, em compasso ternário e de caráter nobre, com um ritmo característico no início do compasso. chopin, que vivia longe da terra natal, transformou a polonesa em símbolo do orgulho polonês.'],
    ['mazurca', /mazur/, 'Mazurca', 'dança popular polonesa em compasso ternário, com acentos deslocados para o segundo ou o terceiro tempo. chopin escreveu mais de 50, misturando o sabor folclórico com a delicadeza do salão.'],
    ['gavota', /gavot/, 'Gavota', 'dança francesa em compasso binário que começa no meio do compasso (com anacruse de dois tempos). fez parte das suítes barrocas e tem caráter alegre e moderado.'],
    ['bourree', /bourr/, 'Bourrée', 'dança francesa rápida e alegre, em compasso binário, que começa com uma anacruse curta. aparece nas suítes de bach e handel.'],
    ['sarabanda', /saraband/, 'Sarabanda', 'dança lenta e solene em compasso ternário, com peso no segundo tempo. nasceu nas américas e na espanha e virou o momento mais expressivo das suítes barrocas.'],
    ['giga', /\bgig(a|ue)\b|\bjig\b/, 'Giga', 'dança rápida de origem britânica, geralmente em compasso composto (6/8 ou 12/8), que fechava as suítes barrocas com energia.'],
    ['rondo', /\brond[oòó]|\brondeau/, 'Rondó', 'forma em que um tema principal volta várias vezes, intercalado com trechos diferentes (a-b-a-c-a). é comum no último movimento das sonatas clássicas, pelo caráter alegre.'],
    ['scherzo', /\bscherz/, 'Scherzo', 'em italiano, "brincadeira": peça rápida e cheia de humor, em compasso ternário, que substituiu o minueto nas sinfonias e sonatas a partir de beethoven.'],
    ['bagatela', /bagatel|fur elise|para elisa/, 'Bagatela', 'em francês, "coisa sem importância": peça curta e leve para piano. a mais famosa é "para elisa", de beethoven.'],
    ['cancao-de-ninar', /berceuse|lullaby|wiegenlied|ninar|acalanto|cradle/, 'Canção_de_ninar', 'canção para embalar o sono, com ritmo de balanço e melodia simples e repetida. chopin e brahms levaram o acalanto para o piano e a canção de concerto.'],
    ['barcarola', /barcarol/, 'Barcarola', 'inspirada no canto dos gondoleiros de veneza, tem compasso composto (6/8 ou 12/8) e um balanço que imita o movimento do barco na água.'],
    ['tocata', /toccat|tocata/, 'Toccata', 'do italiano "toccare" (tocar): peça virtuosística que mostra a agilidade dos dedos, com passagens rápidas e brilhantes.'],
    ['romanca', /\bromance\b|\bromanza\b|\bromança/, 'Romança', 'peça lírica e sentimental, de melodia cantada, que imita uma canção sem palavras.'],
    ['cancao-sem-palavras', /lieder ohne worte|songs? without words|can[cç][aã]o sem palavras/, 'Canções_sem_Palavras', 'gênero criado por mendelssohn: pequenas peças para piano em que a mão direita "canta" uma melodia como se fosse uma voz.'],
    ['gymnopedie', /gymnop/, 'Gymnopédies', 'título inventado por erik satie em 1888 para três peças lentas e hipnóticas, com melodia simples sobre acordes que balançam. anteciparam a música minimalista e ambiente.'],
    ['choro', /\bchoro\b|\bchorinho\b/, 'Choro', 'primeiro gênero urbano tipicamente brasileiro, nascido no rio de janeiro por volta de 1870, quando músicos tocavam polcas e valsas europeias com sotaque brasileiro. tem melodia virtuosística e sincopada. pixinguinha, chiquinha gonzaga e ernesto nazareth são os grandes nomes.'],
    ['tango-brasileiro', /tango/, 'Tango_brasileiro', 'no brasil do século xix, "tango" era o nome do maxixe tocado no piano, um ritmo sincopado e dançante. ernesto nazareth compôs dezenas, como "odeon" e "brejeiro", unindo o piano de salão ao ritmo das ruas.'],
    ['maxixe', /maxixe/, 'Maxixe', 'dança carioca do fim do século xix, mistura da polca e da habanera com a síncope afro-brasileira. foi considerada escandalosa na época e abriu caminho para o samba.'],
    ['polca', /\bpolk|\bpolca/, 'Polca', 'dança alegre em compasso binário, nascida na boêmia (atual república tcheca) por volta de 1830. chegou ao brasil em 1845 e, misturada aos ritmos locais, deu origem ao choro e ao maxixe.'],
    ['samba', /\bsamba/, 'Samba', 'gênero nascido das rodas afro-brasileiras da bahia e do rio de janeiro, em compasso binário e cheio de síncopes. em 1917, "pelo telefone" foi o primeiro samba gravado; depois virou símbolo da música brasileira.'],
    ['baiao', /bai[aã]o/, 'Baião', 'ritmo nordestino popularizado por luiz gonzaga nos anos 1940, com a sanfona, a zabumba e o triângulo. tem um baixo característico e escalas com sabor modal.'],
    ['frevo', /\bfrevo/, 'Frevo', 'ritmo do carnaval de pernambuco, muito rápido e vibrante, nascido no recife no fim do século xix a partir das marchas e polcas tocadas pelas bandas.'],
    ['bossa-nova', /bossa/, 'Bossa_nova', 'surgida no rio de janeiro no fim dos anos 1950, une o samba a harmonias do jazz, com um canto suave e acordes cheios. tom jobim e joão gilberto são os nomes centrais.'],
    ['hino', /\bhino\b|\bhymn|\bhinario|\bharpa crist|\bcantor crist/, 'Hino', 'canção de louvor, em geral religiosa, cantada em coro pela congregação. as melodias são simples e regulares, e a harmonia costuma ser escrita a quatro vozes (soprano, contralto, tenor e baixo), o que faz dos hinos um ótimo estudo de acordes no piano.'],
    ['ave-maria', /ave maria/, 'Ave-Maria', 'oração católica que inspirou muitas obras. as mais conhecidas são a de schubert (1825) e a de gounod (1859), que pôs uma melodia sobre o primeiro prelúdio de bach.'],
];

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function identificarGenero({ titulo, coletanea, palavras }) {
    const textos = [titulo, coletanea?.nome, ...(palavras ?? [])].map(normalizar).filter(Boolean);
    const achado = GENEROS.find(([, padrao]) => textos.some((t) => padrao.test(t)));
    if (!achado) return null;
    const [chave, , pagina, historia] = achado;
    return {
        chave,
        nome: pagina.split('_(')[0].replace(/_/g, ' ').toLowerCase(),
        historia,
        link: `https://pt.wikipedia.org/w/index.php?search=${encodeURIComponent(pagina.replace(/_/g, ' '))}`,
    };
}

module.exports = { identificarGenero };
