const { ErroApp } = require('../utils/ErroApp');

class CodigoTurmaDTO {
    constructor({ codigo } = {}) {
        this.codigo = typeof codigo === 'string' ? codigo.trim().toLowerCase() : '';
    }

    static validar(dados) {
        const dto = new CodigoTurmaDTO(dados);
        if (!dto.codigo) throw new ErroApp('digite o código da turma.');
        return dto;
    }
}

module.exports = { CodigoTurmaDTO };
