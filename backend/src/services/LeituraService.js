const crypto = require('crypto');
const AnaliseService = require('./AnaliseService');
const PreviaService = require('./PreviaService');
const { ErroApp } = require('../utils/ErroApp');

const VALIDADE = 60 * 60 * 1000;
const leituras = new Map();

function limparVencidas() {
    const agora = Date.now();
    for (const [chave, leitura] of leituras) {
        if (leitura.terminouEm && agora - leitura.terminouEm > VALIDADE) leituras.delete(chave);
    }
}

class LeituraService {
    iniciarAnalise(arquivo, usuario, peca) {
        return this.iniciar(arquivo, async (avisar) => ({ analiseId: (await AnaliseService.analisar(arquivo, usuario, avisar, peca)).id }));
    }

    iniciarPrevia(arquivo, peca) {
        return this.iniciar(arquivo, async (avisar) => ({ previa: await PreviaService.fazer(arquivo, avisar, peca) }));
    }

    iniciar(arquivo, ler) {
        if (!arquivo) throw new ErroApp('envie um arquivo pdf ou musicxml no campo "partitura".');
        limparVencidas();
        const chave = crypto.randomUUID();
        const leitura = { situacao: 'lendo', pagina: 0, paginas: null };
        leituras.set(chave, leitura);

        ler((progresso) => Object.assign(leitura, progresso))
            .then((resultado) => Object.assign(leitura, resultado, { situacao: 'pronta' }))
            .catch((erro) => {
                if (!(erro instanceof ErroApp)) console.error(erro);
                const mensagem = erro instanceof ErroApp ? erro.message : 'algo deu errado no servidor. tente de novo em instantes.';
                Object.assign(leitura, { situacao: 'erro', error: mensagem, codigo: erro.codigo ?? null });
            })
            .finally(() => {
                leitura.terminouEm = Date.now();
            });
        return { chave };
    }

    consultar(chave) {
        const leitura = leituras.get(chave);
        if (!leitura) throw new ErroApp('esta leitura não existe mais. envie a partitura de novo.', 404);
        const { terminouEm, ...dados } = leitura;
        return dados;
    }
}

module.exports = new LeituraService();
