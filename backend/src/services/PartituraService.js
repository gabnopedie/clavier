const PartituraRepository = require('../repositories/PartituraRepository');

const NIVEIS = ['iniciante', 'intermediario', 'avancado'];

// tira acentos e maiúsculas: "Invenção" e "invencao" passam a ser iguais
function normalizar(texto = '') {
    return texto
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .trim();
}

class PartituraService {
    // filtros: { busca, nivel } vindos da query string (?busca=bwv&nivel=iniciante)
    // busca: texto digitado pelo usuário (pode vir vazio ou undefined)
    // nivel: 'iniciante', 'intermediario', 'avancado' ou undefined (todos)
    listar(filtros) {
        const { busca, nivel } = filtros;

        if (nivel && !NIVEIS.includes(nivel)) {
            throw new Error(`Nível inválido. Use: ${NIVEIS.join(', ')}.`);
        }

        const partituras = PartituraRepository.findAll();

        // TODO: filtrar pela busca e pelo nível
        return partituras;
    }

    buscarPorId(id) {
        return PartituraRepository.findById(id);
    }
}

module.exports = new PartituraService();
