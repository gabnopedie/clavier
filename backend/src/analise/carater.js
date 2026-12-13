const SUGESTIVOS = /pavan|eleg|noct|notur|berceuse|lament|requiem|defunt|funeb|triste|adieu|saudade|gymnop|tombeau|reverie|clair de lune|lullaby|consolation|andante|adagio|largo/;
const LENTOS = /lent|doux|douce|adagio|largo|lento|grave|andante|calme|tranquil|dolce|espress|mesto/;

function normalizar(texto) {
    return (texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function descreverCarater({ tonalidade, andamento, titulo }) {
    const nome = tonalidade.nome;
    const lento = (andamento.bpm && andamento.bpm < 84) || LENTOS.test(normalizar(andamento.indicacao));
    const sugestivo = SUGESTIVOS.test(normalizar(titulo));

    if (nome.includes('menor')) {
        return {
            chave: 'introspectivo',
            texto: `em ${nome}, a peça tem um caráter introspectivo e cantado, que pede um som mais escuro, sem pesar.`,
        };
    }

    if (lento || sugestivo) {
        const motivo = lento && sugestivo ? 'o andamento lento e o próprio título' : lento ? 'o andamento lento' : 'o próprio título';
        return {
            chave: 'terno',
            texto: `estar em ${nome} não faz desta peça uma música alegre: ${motivo} ${lento && sugestivo ? 'lhe dão' : 'lhe dá'} um caráter terno e melancólico, de lembrança e saudade. aqui, o modo maior soa como luz suave, não como festa.`,
        };
    }

    if (andamento.bpm && andamento.bpm >= 112) {
        return { chave: 'luminoso', texto: `em ${nome} e num andamento vivo, a peça tem um caráter luminoso e cheio de energia.` };
    }

    return {
        chave: 'equilibrado',
        texto: `em ${nome}, a peça tem um caráter claro e equilibrado; o colorido vem mais da interpretação do que do modo em si.`,
    };
}

module.exports = { descreverCarater };
