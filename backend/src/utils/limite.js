function criarLimite(maximo, janela) {
    const usos = new Map();

    function limparAntigos(agora) {
        for (const [chave, momentos] of usos) {
            if (agora - momentos.at(-1) >= janela) usos.delete(chave);
        }
    }

    return (chave) => {
        const agora = Date.now();
        if (usos.size > 5000) limparAntigos(agora);
        const recentes = (usos.get(chave) ?? []).filter((momento) => agora - momento < janela);
        if (recentes.length >= maximo) return false;
        usos.set(chave, [...recentes, agora]);
        return true;
    };
}

module.exports = { criarLimite };
