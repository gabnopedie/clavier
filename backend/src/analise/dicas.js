function gerarDicas({ metricas, tonalidade, compasso, andamento }) {
    const dicas = [];

    if (andamento.bpm && andamento.bpm > 110) {
        dicas.push(`comece com o metrônomo em ${Math.round(andamento.bpm * 0.6)} bpm e suba aos poucos até ${andamento.bpm}.`);
    } else {
        dicas.push('use o metrônomo desde o início para manter o pulso estável.');
    }

    if (metricas.maos > 1) {
        dicas.push('estude cada mão separada antes de juntar as duas.');
    }

    if (tonalidade.foraDaArmadura) {
        dicas.push(`aqueça com a escala de ${tonalidade.nome}: a armadura não mostra este tom, então os acidentes aparecem ao longo da peça.`);
    } else if (tonalidade.quintas !== 0) {
        dicas.push(`aqueça com a escala de ${tonalidade.nome} para acostumar os dedos com a armadura (${tonalidade.armadura}).`);
    }

    if (metricas.acidentes > 0.1) {
        dicas.push('marque na partitura os acidentes que fogem da armadura antes de começar.');
    }

    if (metricas.saltosGrandes > 0.05) {
        dicas.push(`o maior salto é de ${metricas.maiorSalto} semitons: treine o movimento olhando o teclado, devagar.`);
    }

    if (metricas.acordes > 0.15) {
        dicas.push('toque os acordes em bloco, sem ritmo, até a mão encontrar a posição sozinha.');
    }

    if (metricas.menorFigura <= 0.25) {
        dicas.push('as passagens em semicolcheias pedem dedilhado fixo: anote os dedos antes de acelerar.');
    }

    if (compasso.composto) {
        dicas.push('conte o compasso composto em grupos de três colcheias para sentir o pulso.');
    }

    return dicas;
}

module.exports = { gerarDicas };
